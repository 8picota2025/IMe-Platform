/**
 * Lectura de la respuesta de la pasarela y decisión sobre el pedido.
 *
 * REGLA: "no pude preguntar" no es un estado del pedido. Un fallo de red, de
 * credenciales o una respuesta ilegible devuelve `ok: false`; quien llama deja
 * el pedido como estaba y pide un reintento.
 */

export type EstadoVerificado = 'pendiente' | 'pagado' | 'rechazado' | 'expirado' | 'cancelado';

export type VerificacionPago =
  | {
      ok: true;
      estado: EstadoVerificado;
      /** Hay un cobro sin resolver (PSE, tarjeta en revisión): puede aprobarse solo. */
      enCurso: boolean;
      raw?: unknown;
    }
  | { ok: false; motivo: string };

/**
 * Estados desde los que una aprobación de la pasarela es un pago nuevo.
 * Incluye los cerrados sin cobro: el enlace firmado sigue vivo y puede pagarse
 * tarde. Excluye cumplimiento y reembolso: ahí el pago ya se contó.
 */
export const ESTADOS_PREPAGO = [
  'pendiente',
  'error_verificacion',
  'rechazado',
  'expirado',
  'cancelado',
] as const;

/** El dinero esta recibido y no devuelto. */
export const ESTADOS_PAGADOS = [
  'pagado',
  'procesando',
  'preparando',
  'enviado',
  'entregado',
  'retrasado',
] as const;

/** Estados que un resultado negativo de la pasarela sí puede cerrar. */
export const ESTADOS_ABIERTOS = ['pendiente', 'error_verificacion'] as const;

export function esEstadoPrepago(estado: string): boolean {
  return (ESTADOS_PREPAGO as readonly string[]).includes(estado);
}

function esEstadoAbierto(estado: string): boolean {
  return (ESTADOS_ABIERTOS as readonly string[]).includes(estado);
}

interface TransaccionWompi {
  status: string;
  created_at?: unknown;
}

function comoTransaccion(value: unknown): TransaccionWompi | null {
  if (!value || typeof value !== 'object') return null;
  const status = (value as { status?: unknown }).status;
  if (typeof status !== 'string' || !status) return null;
  return value as TransaccionWompi;
}

function fechaDe(t: TransaccionWompi): number {
  const n = Date.parse(String(t.created_at ?? ''));
  return Number.isFinite(n) ? n : 0;
}

/** GET /transactions?reference=… Puede traer varios intentos de la misma referencia. */
export function interpretarTransaccionesWompi(
  httpStatus: number,
  cuerpo: unknown
): VerificacionPago {
  if (httpStatus < 200 || httpStatus > 299) return { ok: false, motivo: `http_${httpStatus}` };
  const data =
    cuerpo && typeof cuerpo === 'object' ? (cuerpo as { data?: unknown }).data : undefined;
  if (!data || typeof data !== 'object') return { ok: false, motivo: 'respuesta_ilegible' };

  const transacciones: TransaccionWompi[] = [];
  for (const item of Array.isArray(data) ? data : [data]) {
    const t = comoTransaccion(item);
    if (!t) return { ok: false, motivo: 'respuesta_ilegible' };
    transacciones.push(t);
  }
  if (transacciones.length === 0) return { ok: true, estado: 'pendiente', enCurso: false };

  const conEstado = (estado: string) => transacciones.find(t => t.status.toUpperCase() === estado);
  const aprobada = conEstado('APPROVED');
  if (aprobada) return { ok: true, estado: 'pagado', enCurso: false, raw: aprobada };
  const pendiente = conEstado('PENDING');
  if (pendiente) return { ok: true, estado: 'pendiente', enCurso: true, raw: pendiente };

  const ultima = transacciones.reduce((a, b) => (fechaDe(b) >= fechaDe(a) ? b : a));
  switch (ultima.status.toUpperCase()) {
    case 'DECLINED':
    case 'ERROR':
      return { ok: true, estado: 'rechazado', enCurso: false, raw: ultima };
    case 'VOIDED':
      return { ok: true, estado: 'cancelado', enCurso: false, raw: ultima };
    default:
      return { ok: false, motivo: 'estado_desconocido' };
  }
}

/** GET /checkout/sessions/{id} */
export function interpretarSesionStripe(httpStatus: number, cuerpo: unknown): VerificacionPago {
  if (httpStatus < 200 || httpStatus > 299) return { ok: false, motivo: `http_${httpStatus}` };
  if (!cuerpo || typeof cuerpo !== 'object' || !(cuerpo as { id?: unknown }).id) {
    return { ok: false, motivo: 'respuesta_ilegible' };
  }
  const sesion = cuerpo as { status?: string; payment_status?: string };
  if (sesion.payment_status === 'paid' || sesion.payment_status === 'no_payment_required') {
    return { ok: true, estado: 'pagado', enCurso: false, raw: cuerpo };
  }
  if (sesion.status === 'expired') {
    return { ok: true, estado: 'expirado', enCurso: false, raw: cuerpo };
  }
  // Sesión completada sin cobro confirmado: medio de pago diferido en proceso.
  return { ok: true, estado: 'pendiente', enCurso: sesion.status === 'complete', raw: cuerpo };
}

/** Id de sesión de Stripe a partir de la URL guardada en `pedidos.checkout_url`. */
export function idSesionStripe(checkoutUrl: string | null | undefined): string | null {
  return /\b(cs_(?:live|test)_[A-Za-z0-9]+)/.exec(String(checkoutUrl ?? ''))?.[1] ?? null;
}

export type DecisionEventoPago =
  | { accion: 'confirmar_pago' }
  | { accion: 'guardar_estado'; estado: EstadoVerificado }
  /** El pago ya se confirmó: no se vuelve a cobrar, solo se completa lo que falte. */
  | { accion: 'reanudar' }
  /** La pasarela anuló un cobro ya confirmado: lo revisa una persona. */
  | { accion: 'avisar_anulacion' }
  /** Nada que hacer: el evento queda procesado. */
  | { accion: 'sin_cambios' }
  /** Aún sin resultado: 2xx, pero el evento queda abierto para el siguiente aviso. */
  | { accion: 'esperar' }
  /** No se pudo comprobar: no-2xx para que la pasarela reenvíe. */
  | { accion: 'reintentar'; motivo: string };

/**
 * Qué hacer con un aviso de la pasarela según el estado guardado y la
 * verificación server-side. `estadoEvento` es el status que dice el payload: no
 * decide nada por sí solo, solo revela que la API todavía no refleja un pago.
 */
export function decidirEventoPago(
  estadoPedido: string,
  verificacion: VerificacionPago,
  estadoEvento?: string | null,
  /** `pedidos.metadata.pago_confirmacion` presente. */
  yaConfirmado = false
): DecisionEventoPago {
  if (
    String(estadoEvento ?? '').toUpperCase() === 'VOIDED' &&
    (ESTADOS_PAGADOS as readonly string[]).includes(estadoPedido)
  ) {
    if (!verificacion.ok) return { accion: 'reintentar', motivo: verificacion.motivo };
    // Con otro cobro aprobado o en curso de la misma referencia, el pago sigue en pie.
    if (verificacion.estado !== 'pagado' && !verificacion.enCurso) {
      return { accion: 'avisar_anulacion' };
    }
  }
  if (yaConfirmado) return { accion: 'reanudar' };
  if (!esEstadoPrepago(estadoPedido)) return { accion: 'sin_cambios' };
  if (!verificacion.ok) return { accion: 'reintentar', motivo: verificacion.motivo };
  if (verificacion.estado === 'pagado') return { accion: 'confirmar_pago' };
  if (verificacion.estado === 'pendiente') {
    return String(estadoEvento ?? '').toUpperCase() === 'APPROVED'
      ? { accion: 'reintentar', motivo: 'aprobacion_sin_confirmar' }
      : { accion: 'esperar' };
  }
  if (!esEstadoAbierto(estadoPedido)) return { accion: 'sin_cambios' };
  return { accion: 'guardar_estado', estado: verificacion.estado };
}
