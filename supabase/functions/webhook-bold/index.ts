/**
 * Edge Function: webhook-bold — OBSOLETO
 *
 * Bold.co fue reemplazado por Wompi como pasarela de pagos para Colombia.
 * Esta función ya no recibe eventos activos. El webhook activo para el
 * mercado CO es webhook-wompi.
 *
 * Se mantiene por compatibilidad histórica. No desplegar ni registrar en producción.
 * @deprecated usar webhook-wompi
 */

import { handleCors, getCorsHeaders } from '../_shared/cors.ts';
import { badRequest, internalError, serviceUnavailable, unauthorized } from '../_shared/errors.ts';
import { getServerSupabase } from '../_shared/supabase-server.ts';
import { getGatewayByProvider } from '../_shared/payment-gateway.ts';
import {
  notificarEstadoPedido,
  notificarFulfillmentDropship,
  registrarPedidoPagado,
} from '../_shared/post-pago.ts';
import { withTelemetry, trackEvent } from '../_shared/telemetry.ts';

const FN_NAME = 'webhook-bold';

interface PedidoRow {
  id: string;
  estado: string;
  items: Array<{ producto_id: string }>;
  metadata: Record<string, unknown> | null;
}

Deno.serve(
  withTelemetry(FN_NAME, async req => {
    const origin = req.headers.get('origin');
    const corsRes = handleCors(req);
    if (corsRes) return corsRes;
    if (req.method !== 'POST') return badRequest('Metodo no soportado', origin);

    const rawBody = await req.text();

    const gateway = getGatewayByProvider('wompi');
    const evento = await gateway.validarWebhook(rawBody, req);
    if (!evento) {
      void trackEvent(
        FN_NAME,
        'webhook_rechazado',
        { motivo: 'firma_invalida' },
        { nivel: 'warn' }
      );
      return unauthorized(origin);
    }

    const supabase = getServerSupabase();

    // ── Idempotencia: registrar evento (unique proveedor_pago+event_id) ──
    const { error: insertEventoError } = await supabase.from('eventos_pago').insert({
      proveedor_pago: 'wompi',
      event_id: evento.event_id,
      referencia_pasarela: evento.referencia_pasarela,
      payload: evento.payload,
      procesado: false,
    });

    if (insertEventoError) {
      if (insertEventoError.code === '23505') {
        // Evento duplicado ya procesado anteriormente
        return new Response(JSON.stringify({ ok: true, duplicate: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
        });
      }
      return internalError(`error registrando evento: ${insertEventoError.message}`, origin);
    }

    // ── Buscar pedido ──────────────────────────────────────────
    const { data: pedido, error: pedidoError } = await supabase
      .from('pedidos')
      .select('id, estado, items, metadata')
      .eq('referencia_pasarela', evento.referencia_pasarela)
      .maybeSingle();

    if (pedidoError)
      return internalError(`error consultando pedido: ${pedidoError.message}`, origin);

    if (!pedido) {
      await supabase
        .from('eventos_pago')
        .update({ procesado: true })
        .eq('proveedor_pago', 'wompi')
        .eq('event_id', evento.event_id);

      return new Response(JSON.stringify({ ok: true, pedido: 'no encontrado' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
      });
    }

    const pedidoRow = pedido as unknown as PedidoRow;

    // ── Verificación server-side del estado real (nunca confiar solo en el payload) ──
    const verificacion = await gateway.verificarPago(evento.referencia_pasarela);
    if (!verificacion.ok) {
      // El evento se borra porque esta función descarta cualquier duplicado:
      // sin borrarlo, el reenvío de la pasarela no volvería a evaluarse.
      await supabase
        .from('eventos_pago')
        .delete()
        .eq('proveedor_pago', 'wompi')
        .eq('event_id', evento.event_id)
        .eq('procesado', false);
      return serviceUnavailable(
        'VERIFICACION_NO_DISPONIBLE',
        'No se pudo verificar la transaccion; reintentar',
        origin
      );
    }
    const nuevoEstado = verificacion.estado;
    const eraPagado = pedidoRow.estado === 'pagado';

    // Nunca degradar un pedido ya marcado como pagado
    if (!eraPagado && nuevoEstado !== pedidoRow.estado) {
      await supabase
        .from('pedidos')
        .update({
          estado: nuevoEstado,
          metadata: { ...(pedidoRow.metadata ?? {}), ultimo_evento_wompi: evento.event_id },
        })
        .eq('id', pedidoRow.id);
    }

    await supabase
      .from('eventos_pago')
      .update({ procesado: true })
      .eq('proveedor_pago', 'wompi')
      .eq('event_id', evento.event_id);

    if (!eraPagado && nuevoEstado === 'pagado') {
      await registrarPedidoPagado(supabase, pedidoRow.id, 'wompi', evento.event_id);
      await notificarFulfillmentDropship(supabase, pedidoRow.id, pedidoRow.items ?? []);
      void trackEvent(FN_NAME, 'pago_confirmado', {
        pedido_id: pedidoRow.id,
        proveedor_pago: 'wompi',
      });
    } else if (!eraPagado && nuevoEstado !== pedidoRow.estado) {
      await notificarEstadoPedido(pedidoRow.id, nuevoEstado, pedidoRow.estado);
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
    });
  })
);
