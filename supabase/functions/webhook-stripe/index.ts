/**
 * Edge Function: webhook-stripe
 *
 * Recibe eventos de Stripe (Checkout Session), valida la firma HMAC-SHA256
 * con STRIPE_WEBHOOK_SECRET (header stripe-signature), verifica el estado
 * real contra la API de Stripe (server-side), actualiza el pedido y
 * registra el evento en eventos_pago (idempotente).
 *
 * Tras confirmar 'pagado', dispara notificar-proveedor para los items
 * con fulfillment_mode='dropship'.
 *
 * Variables requeridas: STRIPE_WEBHOOK_SECRET, STRIPE_SECRET_KEY, SUPABASE_SERVICE_ROLE_KEY.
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
import { claimPaidTransition, type PaymentStateClient } from '../../../src/lib/payment-state.ts';
import { decidirEventoPago, ESTADOS_ABIERTOS } from '../../../src/lib/verificacion-pago.ts';
import { withTelemetry, trackEvent } from '../_shared/telemetry.ts';

const FN_NAME = 'webhook-stripe';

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

    const gateway = getGatewayByProvider('stripe');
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
      proveedor_pago: 'stripe',
      event_id: evento.event_id,
      referencia_pasarela: evento.referencia_pasarela,
      payload: evento.payload,
      procesado: false,
    });

    if (insertEventoError) {
      if (insertEventoError.code === '23505') {
        // Un proceso puede haber caído después del INSERT. Solo descartamos
        // replay si fila ya está procesada; si quedó pendiente, reintentamos.
        const { data: existente, error: existenteError } = await supabase
          .from('eventos_pago')
          .select('procesado')
          .eq('proveedor_pago', 'stripe')
          .eq('event_id', evento.event_id)
          .maybeSingle();
        if (existenteError)
          return internalError(`error consultando evento: ${existenteError.message}`, origin);
        if (existente?.procesado === true) {
          return new Response(JSON.stringify({ ok: true, duplicate: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
          });
        }
      }
      if (insertEventoError.code !== '23505') {
        return internalError(`error registrando evento: ${insertEventoError.message}`, origin);
      }
    }

    // ── Buscar pedido (referencia_pasarela = pedidos.id, ver crear-pago) ──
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
        .eq('proveedor_pago', 'stripe')
        .eq('event_id', evento.event_id);

      return new Response(JSON.stringify({ ok: true, pedido: 'no encontrado' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
      });
    }

    const pedidoRow = pedido as unknown as PedidoRow;

    // ── Verificación server-side del estado real (recupera la Checkout Session) ──
    // Stripe usa el id de la sesión de checkout para consultar /checkout/sessions/{id},
    // pero validarWebhook ya resuelve referencia_pasarela = client_reference_id (= pedido.id)
    // cuando está presente. Para verificar contra Stripe usamos el id de sesión del payload.
    const dataObject = (evento.payload['data'] as { object?: { id?: string } } | undefined)?.object;
    const sessionId = dataObject?.id ?? evento.referencia_pasarela;

    const verificacion = await gateway.verificarPago(sessionId);
    const decision = decidirEventoPago(pedidoRow.estado, verificacion);

    if (decision.accion === 'reintentar') {
      // Ni estado ni evento cambian: Stripe reenvía ante un no-2xx.
      void trackEvent(
        FN_NAME,
        'verificacion_no_concluyente',
        { pedido_id: pedidoRow.id, motivo: decision.motivo },
        { nivel: 'warn' }
      );
      return serviceUnavailable(
        'VERIFICACION_NO_DISPONIBLE',
        'No se pudo verificar la sesion; reintentar',
        origin
      );
    }

    let pagoReclamado = false;
    let estadoActualizado = false;

    if (decision.accion === 'confirmar_pago') {
      const claim = await claimPaidTransition(
        supabase as unknown as PaymentStateClient,
        pedidoRow.id
      );
      if (claim.error) {
        return internalError(`error reclamando pago confirmado: ${claim.error}`, origin);
      }
      pagoReclamado = claim.claimed;
    } else if (decision.accion === 'guardar_estado') {
      const { data: actualizado, error: actualizarError } = await supabase
        .from('pedidos')
        .update({
          estado: decision.estado,
          metadata: { ...(pedidoRow.metadata ?? {}), ultimo_evento_stripe: evento.event_id },
        })
        .eq('id', pedidoRow.id)
        .in('estado', ESTADOS_ABIERTOS)
        .select('id')
        .maybeSingle();
      if (actualizarError) {
        return internalError(`error actualizando pedido: ${actualizarError.message}`, origin);
      }
      estadoActualizado = actualizado !== null;
    }

    await supabase
      .from('eventos_pago')
      .update({ procesado: true })
      .eq('proveedor_pago', 'stripe')
      .eq('event_id', evento.event_id);

    if (pagoReclamado) {
      await registrarPedidoPagado(supabase, pedidoRow.id, 'stripe', evento.event_id);
      await notificarFulfillmentDropship(supabase, pedidoRow.id, pedidoRow.items ?? []);
      void trackEvent(FN_NAME, 'pago_confirmado', {
        pedido_id: pedidoRow.id,
        proveedor_pago: 'stripe',
      });
    } else if (estadoActualizado && decision.accion === 'guardar_estado') {
      await notificarEstadoPedido(pedidoRow.id, decision.estado, pedidoRow.estado);
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
    });
  })
);
