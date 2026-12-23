/**
 * Reintentos de pago de una cotización desde el mismo enlace.
 *
 * `solicitudes_cotizacion.pedido_id` apunta al intento vigente y
 * `estado = 'convertida'` significa liquidada: pago aprobado o transferencia
 * registrada. Iniciar un pago en línea ya no convierte la cotización, así que
 * si el cliente abandona o le rechazan la tarjeta puede volver a pagar.
 *
 * Para que no haya dos cobros sin detectar: antes de abrir otro intento se
 * verifica el anterior en la pasarela, y al aprobarse un pago la cotización se
 * reclama con una actualización condicional que solo gana uno.
 */
import type { VerificacionPago } from './verificacion-pago.ts';

export interface EstadoCotizacionPago {
  estado?: string | null;
  pedido_id?: string | null;
}

export interface IntentoPrevio {
  id: string;
  estado: string;
  proveedor_pago: string | null;
  total: number | string | null;
  moneda: string | null;
}

export interface RechazoIntento {
  code: string;
  message: string;
  status: number;
}

const ESTADOS_ENVIADA = new Set(['enviada', 'respondida']);
/**
 * Sin 'cancelado': lo pone un asesor o una anulación en la pasarela, y volver a
 * cobrar eso debe decidirlo una persona.
 */
const ESTADOS_REINTENTABLES = new Set(['pendiente', 'rechazado', 'expirado', 'error_verificacion']);
const PROVEEDORES_EN_LINEA = new Set(['wompi', 'stripe']);

const YA_CONVERTIDA: RechazoIntento = {
  code: 'COTIZACION_YA_CONVERTIDA',
  message: 'Esta cotizacion ya fue formalizada',
  status: 409,
};

/** Mismo código, pero nada quedó formalizado: decide una persona. */
const PEDIDO_CANCELADO: RechazoIntento = {
  ...YA_CONVERTIDA,
  message:
    'El pedido de esta cotizacion fue cancelado. Contacta a tu asesor comercial para continuar.',
};

/** ¿Sigue sirviendo el enlace? No consulta a la pasarela: vale para la vista previa. */
export function cotizacionAdmitePago(
  cotizacion: EstadoCotizacionPago,
  previo: IntentoPrevio | null
): { ok: true } | ({ ok: false } & RechazoIntento) {
  const estado = String(cotizacion.estado ?? '');
  if (!cotizacion.pedido_id) {
    if (ESTADOS_ENVIADA.has(estado)) return { ok: true };
    if (estado === 'convertida') return { ok: false, ...YA_CONVERTIDA };
    return {
      ok: false,
      code: 'COTIZACION_NO_ENVIADA',
      message: 'La cotizacion no esta disponible para formalizar',
      status: 409,
    };
  }
  if (previo?.estado === 'cancelado') return { ok: false, ...PEDIDO_CANCELADO };
  const reintentable =
    previo !== null &&
    PROVEEDORES_EN_LINEA.has(String(previo.proveedor_pago)) &&
    ESTADOS_REINTENTABLES.has(previo.estado) &&
    (ESTADOS_ENVIADA.has(estado) || estado === 'convertida');
  return reintentable ? { ok: true } : { ok: false, ...YA_CONVERTIDA };
}

export type DecisionIntento =
  | { accion: 'reusar' }
  /** `cerrarPrevio`: estado con el que se cierra el intento sustituido, si sigue abierto. */
  | { accion: 'crear'; cerrarPrevio: 'rechazado' | 'cancelado' | null }
  | ({ accion: 'rechazar' } & RechazoIntento);

const centavos = (v: number | string | null) => Math.round(Number(v) * 100);

export function decidirIntentoPago(
  previo: IntentoPrevio | null,
  verificacion: VerificacionPago | null,
  nuevo: { proveedor: 'wompi' | 'stripe' | 'transferencia'; total: number; moneda: string }
): DecisionIntento {
  if (!previo) return { accion: 'crear', cerrarPrevio: null };
  if (!verificacion?.ok) {
    return {
      accion: 'rechazar',
      code: 'VERIFICACION_NO_DISPONIBLE',
      message:
        'No pudimos comprobar tu intento de pago anterior. Intenta de nuevo en unos minutos.',
      status: 503,
    };
  }
  if (verificacion.estado === 'pagado') {
    return {
      accion: 'rechazar',
      code: 'PAGO_YA_RECIBIDO',
      message: 'Ya recibimos el pago de esta cotizacion. No vuelvas a pagar.',
      status: 409,
    };
  }
  if (verificacion.enCurso) {
    return {
      accion: 'rechazar',
      code: 'PAGO_EN_PROCESO',
      message: 'Tu pago anterior sigue en proceso. Espera la confirmacion antes de volver a pagar.',
      status: 409,
    };
  }
  const abierto = previo.estado === 'pendiente' || previo.estado === 'error_verificacion';
  if (
    previo.estado === 'pendiente' &&
    verificacion.estado === 'pendiente' &&
    previo.proveedor_pago === nuevo.proveedor &&
    centavos(previo.total) === centavos(nuevo.total) &&
    String(previo.moneda).toUpperCase() === nuevo.moneda.toUpperCase()
  ) {
    return { accion: 'reusar' };
  }
  return {
    accion: 'crear',
    cerrarPrevio: abierto
      ? verificacion.estado === 'rechazado'
        ? 'rechazado'
        : 'cancelado'
      : null,
  };
}

/**
 * Qué hacer con la cotización cuando se aprueba el pago de `pedidoId`.
 * `conflicto`: ya se liquidó con otro pedido; hay que revisar un posible doble
 * pago y no despachar ni facturar dos veces.
 */
export function decidirLiquidacion(
  cotizacion: EstadoCotizacionPago,
  pedidoId: string
): 'reclamar' | 'liquidada' | 'conflicto' {
  if (cotizacion.estado !== 'convertida' || !cotizacion.pedido_id) return 'reclamar';
  return cotizacion.pedido_id === pedidoId ? 'liquidada' : 'conflicto';
}
