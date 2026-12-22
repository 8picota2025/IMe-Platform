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
import { avisarPagoAnulado, confirmarPagoPedido } from '../_shared/pago-confirmado.ts';
import { notificarEstadoPedido } from '../_shared/post-pago.ts';
import { withTelemetry, trackEvent } from '../_shared/telemetry.ts';
import { decidirEventoPago, ESTADOS_ABIERTOS } from '../../../src/lib/verificacion-pago.ts';

const FN_NAME = 'webhook-bold';

interface PedidoRow {
  id: string;
  estado: string;
  items: Array<{ producto_id: string }>;
  metadata: Record<string, unknown> | null;
}

function estadoTransaccion(payload: Record<string, unknown>): string | null {
  const data = payload['data'] as { transaction?: { status?: unknown } } | undefined;
  return typeof data?.transaction?.status === 'string' ? data.transaction.status : null;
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
    const estadoEvento = estadoTransaccion(evento.payload);

    // Eventos guardados antes de que el id llevara el estado de la transacción.
    const { data: anterior, error: anteriorError } = await supabase
      .from('eventos_pago')
      .select('procesado, payload')
      .eq('proveedor_pago', 'wompi')
      .eq('event_id', evento.event_id_anterior ?? evento.event_id)
      .maybeSingle();
    if (anteriorError) {
      return internalError(`error consultando evento: ${anteriorError.message}`, origin);
    }
    const guardado = anterior as { procesado: boolean; payload: Record<string, unknown> } | null;
    if (guardado?.procesado && estadoTransaccion(guardado.payload ?? {}) === estadoEvento) {
      return new Response(JSON.stringify({ ok: true, duplicate: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
      });
    }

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
    const decision = decidirEventoPago(
      pedidoRow.estado,
      verificacion,
      estadoEvento,
      Boolean(pedidoRow.metadata?.pago_confirmacion)
    );

    // El evento se borra porque esta función descarta cualquier duplicado: sin
    // borrarlo, el reenvío de la pasarela no volvería a evaluarse.
    const soltarEvento = async () => {
      await supabase
        .from('eventos_pago')
        .delete()
        .eq('proveedor_pago', 'wompi')
        .eq('event_id', evento.event_id)
        .eq('procesado', false);
    };
    const reintentar = async (code: string, message: string) => {
      await soltarEvento();
      return serviceUnavailable(code, message, origin);
    };

    if (decision.accion === 'reintentar') {
      return await reintentar(
        'VERIFICACION_NO_DISPONIBLE',
        'No se pudo verificar la transaccion; reintentar'
      );
    }

    if (decision.accion === 'esperar') {
      await soltarEvento();
    } else if (decision.accion === 'confirmar_pago' || decision.accion === 'reanudar') {
      const pago = await confirmarPagoPedido(supabase, {
        pedidoId: pedidoRow.id,
        provider: 'wompi',
        eventId: evento.event_id,
        referencia: evento.referencia_pasarela,
        cobro: verificacion.ok ? verificacion.raw : null,
      });
      if (!pago.ok) {
        console.error('webhook-bold: pago sin completar', pago.error);
        return await reintentar('PAGO_SIN_COMPLETAR', 'Pago sin completar; reintentar');
      }
      if (pago.resultado === 'confirmado') {
        void trackEvent(FN_NAME, 'pago_confirmado', {
          pedido_id: pedidoRow.id,
          proveedor_pago: 'wompi',
        });
      }
    } else if (decision.accion === 'avisar_anulacion') {
      if (!(await avisarPagoAnulado(supabase, pedidoRow.id, 'wompi', evento.event_id))) {
        return await reintentar('AVISO_PENDIENTE', 'No se registro la anulacion');
      }
    } else if (decision.accion === 'guardar_estado') {
      // Solo desde un estado abierto: nunca devuelve atrás un pedido ya pagado.
      const { data: actualizado, error: actualizarError } = await supabase
        .from('pedidos')
        .update({ estado: decision.estado })
        .eq('id', pedidoRow.id)
        .in('estado', ESTADOS_ABIERTOS)
        .select('id')
        .maybeSingle();
      if (actualizarError) {
        return await reintentar('PEDIDO_SIN_ACTUALIZAR', 'Pedido sin actualizar; reintentar');
      }
      if (actualizado) {
        await notificarEstadoPedido(pedidoRow.id, decision.estado, pedidoRow.estado);
      }
    }

    if (decision.accion !== 'esperar') {
      await supabase
        .from('eventos_pago')
        .update({ procesado: true })
        .eq('proveedor_pago', 'wompi')
        .eq('event_id', evento.event_id);
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
    });
  })
);
