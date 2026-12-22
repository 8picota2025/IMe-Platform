/**
 * Efectos de un pago aprobado por la pasarela. Punto único para
 * webhook-wompi, webhook-stripe, consultar-pedido y el reintento desde el enlace.
 *
 * Orden: 1) liquidar la cotización, 2) reclamar el pedido, 3) efectos. Si algo
 * falla en 1 o 2 se devuelve error, la pasarela reenvía y ambos pasos se pueden
 * repetir. Los efectos solo los ejecuta quien gana el paso 2.
 */
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { claimPaidTransition, type PaymentStateClient } from '../../../src/lib/payment-state.ts';
import {
  decidirLiquidacion,
  type EstadoCotizacionPago,
} from '../../../src/lib/cotizacion-intento-pago.ts';
import { ESTADOS_ABIERTOS } from '../../../src/lib/verificacion-pago.ts';
import { DESTINATARIOS_INTERNOS, enviarEmailPlantilla, escapeHtml } from './email.ts';
import type { ErrorPedidoCotizacion } from './cotizacion-pedido.ts';
import { errorResponse } from './errors.ts';
import {
  notificarFulfillmentDropship,
  registrarPedidoPagado,
  type ProveedorPagoConfirmado,
} from './post-pago.ts';

interface PedidoPagado {
  id: string;
  estado: string;
  solicitud_cotizacion_id: string | null;
  items: Array<{ producto_id: string }> | null;
  total: number | string | null;
  moneda: string | null;
}

type Liquidacion = { ok: true; conflictoCon: string | null } | { ok: false; error: string };

/**
 * Marca la cotización como convertida con este pedido y cierra los demás
 * intentos abiertos. La actualización condicional decide si dos intentos se
 * aprueban a la vez: el segundo queda en conflicto.
 */
async function liquidarCotizacion(
  supabase: SupabaseClient,
  pedido: PedidoPagado
): Promise<Liquidacion> {
  const cotizacionId = pedido.solicitud_cotizacion_id;
  if (!cotizacionId) return { ok: true, conflictoCon: null };

  for (let intento = 0; intento < 3; intento += 1) {
    const { data, error } = await supabase
      .from('solicitudes_cotizacion')
      .select('estado, pedido_id')
      .eq('id', cotizacionId)
      .maybeSingle();
    if (error) return { ok: false, error: error.message };
    if (!data) return { ok: true, conflictoCon: null };
    const actual = data as EstadoCotizacionPago;

    const decision = decidirLiquidacion(actual, pedido.id);
    if (decision === 'conflicto') {
      return { ok: true, conflictoCon: String(actual.pedido_id) };
    }
    if (decision === 'reclamar') {
      const consulta = supabase
        .from('solicitudes_cotizacion')
        .update({ estado: 'convertida', pedido_id: pedido.id, leida: true })
        .eq('id', cotizacionId)
        .eq('estado', String(actual.estado));
      const { data: ganada, error: claimError } = await (
        actual.pedido_id
          ? consulta.eq('pedido_id', actual.pedido_id)
          : consulta.is('pedido_id', null)
      )
        .select('id')
        .maybeSingle();
      if (claimError) return { ok: false, error: claimError.message };
      if (!ganada) continue;
    }

    // Antes de marcar este pedido pagado: el CRM toma la etapa del último
    // pedido que cambia, y debe quedar "ganado", no "perdido".
    const { error: cierreError } = await supabase
      .from('pedidos')
      .update({ estado: 'cancelado' })
      .eq('solicitud_cotizacion_id', cotizacionId)
      .neq('id', pedido.id)
      .in('proveedor_pago', ['wompi', 'stripe'])
      .in('estado', ESTADOS_ABIERTOS);
    if (cierreError) return { ok: false, error: cierreError.message };
    return { ok: true, conflictoCon: null };
  }
  return { ok: false, error: 'la cotizacion cambio durante la liquidacion' };
}

async function avisarPosibleDoblePago(
  supabase: SupabaseClient,
  pedido: PedidoPagado,
  otroPedidoId: string,
  provider: ProveedorPagoConfirmado,
  eventId: string
): Promise<void> {
  await supabase.from('pedido_eventos').insert({
    pedido_id: pedido.id,
    tipo: 'pago_duplicado_por_revisar',
    de_estado: pedido.estado,
    a_estado: 'pagado',
    metadata: { provider, event_id: eventId, pedido_vigente: otroPedidoId },
  });
  const envio = await enviarEmailPlantilla(
    supabase,
    'pago_duplicado_interna',
    DESTINATARIOS_INTERNOS,
    {
      referencia: escapeHtml(pedido.id.slice(0, 8).toUpperCase()),
      pedido_id: escapeHtml(pedido.id),
      otro_pedido_id: escapeHtml(otroPedidoId),
      total: escapeHtml(String(pedido.total ?? '')),
      moneda: escapeHtml(String(pedido.moneda ?? 'COP')),
      proveedor: escapeHtml(provider),
    },
    pedido.id
  );
  if (!envio.ok) console.error('pago-confirmado: aviso de doble pago', envio.detalle);
}

export type ResultadoPagoConfirmado =
  | { ok: true; reclamado: boolean; conflicto: boolean }
  | { ok: false; error: string };

export async function confirmarPagoPedido(
  supabase: SupabaseClient,
  pedidoId: string,
  provider: ProveedorPagoConfirmado,
  eventId: string,
  /** Se ejecuta con el pago ya guardado y antes de los avisos (p. ej. cerrar el evento). */
  alGuardar?: () => Promise<void>
): Promise<ResultadoPagoConfirmado> {
  const { data, error } = await supabase
    .from('pedidos')
    .select('id, estado, solicitud_cotizacion_id, items, total, moneda')
    .eq('id', pedidoId)
    .maybeSingle();
  if (error) return { ok: false, error: error.message };
  if (!data) return { ok: false, error: 'pedido no encontrado' };
  const pedido = data as PedidoPagado;

  const liquidacion = await liquidarCotizacion(supabase, pedido);
  if (!liquidacion.ok) return { ok: false, error: liquidacion.error };

  const claim = await claimPaidTransition(supabase as unknown as PaymentStateClient, pedido.id);
  if (claim.error) return { ok: false, error: claim.error };
  await alGuardar?.();

  const conflicto = liquidacion.conflictoCon;
  if (!claim.claimed) return { ok: true, reclamado: false, conflicto: conflicto !== null };

  if (conflicto) {
    // El dinero entró, así que el pedido queda pagado; pero no se despacha,
    // factura ni confirma al cliente hasta que alguien lo revise.
    await avisarPosibleDoblePago(supabase, pedido, conflicto, provider, eventId);
    return { ok: true, reclamado: true, conflicto: true };
  }
  await registrarPedidoPagado(supabase, pedido.id, provider, eventId, {
    deEstado: pedido.estado,
  });
  await notificarFulfillmentDropship(supabase, pedido.id, pedido.items ?? []);
  return { ok: true, reclamado: true, conflicto: false };
}

/**
 * Respuesta a un cobro rechazado. Si el motivo es que el intento anterior ya se
 * pago y su webhook no llego, aqui se deja confirmado.
 */
export async function responderPagoRechazado(
  supabase: SupabaseClient,
  rechazo: ErrorPedidoCotizacion,
  origin: string | null
): Promise<Response> {
  if (rechazo.pedidoPagadoId) {
    const { data } = await supabase
      .from('pedidos')
      .select('proveedor_pago')
      .eq('id', rechazo.pedidoPagadoId)
      .maybeSingle();
    const provider =
      (data as { proveedor_pago?: string } | null)?.proveedor_pago === 'stripe'
        ? 'stripe'
        : 'wompi';
    const pago = await confirmarPagoPedido(
      supabase,
      rechazo.pedidoPagadoId,
      provider,
      `reintento:${rechazo.pedidoPagadoId}:${Date.now()}`
    );
    if (!pago.ok) console.error('pago-confirmado: confirmar en reintento', pago.error);
  }
  const { code, message, status } = rechazo;
  return errorResponse({ code, message }, status, origin);
}
