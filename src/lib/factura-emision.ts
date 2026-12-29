/**
 * Cuándo se puede emitir la factura electrónica de un pedido.
 * Solo con el dinero recibido, y una sola factura por pedido.
 */
import { ESTADOS_PAGADOS } from './verificacion-pago.ts';

export interface FacturaPrevia {
  estado: string;
  updated_at: string | null;
  respuesta: unknown;
}

export type DecisionEmision =
  | { accion: 'emitir' }
  /** Ya existe: se responde con ella, sin llamar a Siigo ni reenviar correos. */
  | { accion: 'devolver' }
  | { accion: 'rechazar'; code: string; message: string };

/** Pasado este tiempo la función que tomó el turno ya no puede seguir viva. */
const EMISION_COLGADA_MS = 10 * 60 * 1000;

function pudoCrearseEnSiigo(respuesta: unknown): boolean {
  if (!respuesta || typeof respuesta !== 'object') return false;
  const r = respuesta as { id?: unknown; resultado_incierto?: unknown };
  return Boolean(r.id) || r.resultado_incierto === true;
}

export function decidirEmision(args: {
  estadoPedido: string;
  factura: FacturaPrevia | null;
  /** Una persona revisó Siigo y confirma que la factura no existe. */
  confirmar: boolean;
  ahora: number;
}): DecisionEmision {
  const { estadoPedido, factura, confirmar, ahora } = args;
  if (factura?.estado === 'emitida') return { accion: 'devolver' };

  if (!(ESTADOS_PAGADOS as readonly string[]).includes(estadoPedido)) {
    return {
      accion: 'rechazar',
      code: 'PEDIDO_NO_PAGADO',
      message: `El pedido no esta pagado (estado: ${estadoPedido}). No se emite factura.`,
    };
  }
  if (!factura) return { accion: 'emitir' };

  if (factura.estado === 'anulada') {
    return {
      accion: 'rechazar',
      code: 'FACTURA_ANULADA',
      message: 'La factura de este pedido fue anulada. Una nueva se gestiona en Siigo.',
    };
  }

  const enCurso = factura.estado === 'pendiente_envio';
  if (enCurso) {
    const desde = Date.parse(factura.updated_at ?? '');
    if (!Number.isFinite(desde) || ahora - desde < EMISION_COLGADA_MS) {
      return {
        accion: 'rechazar',
        code: 'EMISION_EN_CURSO',
        message: 'La factura de este pedido se esta emitiendo. Espera unos minutos.',
      };
    }
  }
  // Rechazada por la DIAN también cuenta: la factura ya existe en Siigo.
  const existeONoSeSabe =
    enCurso ||
    ((factura.estado === 'error' || factura.estado === 'rechazada') &&
      pudoCrearseEnSiigo(factura.respuesta));
  if (existeONoSeSabe && !confirmar) {
    return {
      accion: 'rechazar',
      code: 'REEMISION_REQUIERE_CONFIRMACION',
      message:
        factura.estado === 'rechazada'
          ? 'La DIAN rechazo la factura, pero ya existe en Siigo. Corrigela alli; emitir otra puede duplicarla.'
          : 'El intento anterior pudo crear la factura en Siigo. Revisa Siigo antes de reemitir para no duplicarla.',
    };
  }
  return { accion: 'emitir' };
}
