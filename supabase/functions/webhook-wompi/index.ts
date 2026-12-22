/**
 * Edge Function: webhook-wompi
 *
 * Recibe eventos de Wompi (Web Checkout / Events API), valida la firma con
 * WOMPI_EVENTS_SECRET, verifica el estado real contra la API de Wompi
 * (server-side, nunca confía en el payload del webhook por sí solo),
 * actualiza el pedido y registra el evento en eventos_pago (idempotente).
 *
 * Tras confirmar 'pagado', dispara notificar-proveedor para los items
 * con fulfillment_mode='dropship'.
 *
 * Variables requeridas: WOMPI_EVENTS_SECRET, WOMPI_PRIVATE_KEY, SUPABASE_SERVICE_ROLE_KEY.
 */

import { handleCors, getCorsHeaders } from '../_shared/cors.ts';
import { badRequest, internalError, serviceUnavailable, unauthorized } from '../_shared/errors.ts';
import { getServerSupabase } from '../_shared/supabase-server.ts';
import { getGatewayByProvider } from '../_shared/payment-gateway.ts';
import { notificarEstadoPedido } from '../_shared/post-pago.ts';
import { avisarPagoAnulado, confirmarPagoPedido } from '../_shared/pago-confirmado.ts';
import { withTelemetry, trackEvent } from '../_shared/telemetry.ts';
import { avisarPagoPorRevisar } from '../_shared/efectos-pago.ts';
import { decidirEventoPago, ESTADOS_ABIERTOS } from '../../../src/lib/verificacion-pago.ts';
import { pareceNumeroCotizacion } from '../../../src/lib/pedido-referencia.ts';
import {
  buscarCotizacionPorNumero,
  recuperarPedidoDeCotizacion,
} from '../_shared/cotizacion-pedido.ts';

const FN_NAME = 'webhook-wompi';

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
        // Un proceso puede haber caído después del INSERT. Solo descartamos
        // replay si fila ya está procesada; si quedó pendiente, reintentamos.
        const { data: existente, error: existenteError } = await supabase
          .from('eventos_pago')
          .select('procesado')
          .eq('proveedor_pago', 'wompi')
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

    // ── Buscar pedido ──────────────────────────────────────────
    const { data: encontrado, error: pedidoError } = await supabase
      .from('pedidos')
      .select('id, estado, items, metadata')
      .eq('referencia_pasarela', evento.referencia_pasarela)
      .maybeSingle();

    if (pedidoError)
      return internalError(`error consultando pedido: ${pedidoError.message}`, origin);

    let pedido = encontrado;

    // Recuperación: PR #203 firmó checkout con el número de cotización (IME-Q-…)
    // en lugar de pedidos.id. Si el cobro llegó sin pedido, materializamos uno
    // con esa misma referencia_pasarela para no dejar el pago huérfano.
    // Solo con un cobro aprobado: un rechazo sin pedido no necesita uno.
    if (
      !pedido &&
      estadoEvento === 'APPROVED' &&
      pareceNumeroCotizacion(evento.referencia_pasarela)
    ) {
      const referencia = evento.referencia_pasarela;
      const reintentar = () =>
        serviceUnavailable('PEDIDO_SIN_RECUPERAR', 'Pago sin pedido; reintentar', origin);
      const cotizacion = await buscarCotizacionPorNumero(supabase, referencia);
      if (cotizacion.error) return reintentar();
      const creado = cotizacion.row
        ? await recuperarPedidoDeCotizacion(supabase, cotizacion.row, referencia)
        : { ok: false as const, code: 'COTIZACION_NO_ENCONTRADA', temporal: false };
      if (creado.ok) {
        const reloaded = await supabase
          .from('pedidos')
          .select('id, estado, items, metadata')
          .eq('id', creado.pedidoId)
          .maybeSingle();
        if (reloaded.error || !reloaded.data) return reintentar();
        pedido = reloaded.data;
      } else {
        void trackEvent(
          FN_NAME,
          'webhook_cotizacion_sin_pedido',
          { referencia, code: creado.code },
          { nivel: 'warn' }
        );
        if (creado.temporal) return reintentar();
        const avisado = await avisarPagoPorRevisar(supabase, {
          motivo: 'Pago aprobado sin pedido',
          referencia,
          detalle: `Wompi aprobo un cobro con la referencia ${referencia}, pero no se pudo crear su pedido (${creado.code}).`,
          accion: 'Busca el cobro en Wompi y registra el pedido o gestiona la devolucion.',
          clave: evento.event_id,
        });
        if (!avisado) return reintentar();
      }
    }

    if (!pedido) {
      // No marcar procesado: permite reintento tras crear el pedido (ops / fix).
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

    if (decision.accion === 'reintentar') {
      // Ni estado ni evento cambian: Wompi reenvía ante un no-2xx y el evento,
      // al seguir sin procesar, se vuelve a evaluar completo.
      void trackEvent(
        FN_NAME,
        'verificacion_no_concluyente',
        { pedido_id: pedidoRow.id, motivo: decision.motivo },
        { nivel: 'warn' }
      );
      return serviceUnavailable(
        'VERIFICACION_NO_DISPONIBLE',
        'No se pudo verificar la transaccion; reintentar',
        origin
      );
    }

    if (decision.accion === 'esperar') {
      // Wompi reutiliza el mismo event_id cuando la transacción cierra: si se
      // marcara procesado aquí, la aprobación posterior se descartaría.
      return new Response(JSON.stringify({ ok: true, estado: 'pendiente' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
      });
    }

    const cerrarEvento = async () => {
      await supabase
        .from('eventos_pago')
        .update({ procesado: true })
        .eq('proveedor_pago', 'wompi')
        .eq('event_id', evento.event_id);
    };

    if (decision.accion === 'confirmar_pago' || decision.accion === 'reanudar') {
      const pago = await confirmarPagoPedido(supabase, {
        pedidoId: pedidoRow.id,
        provider: 'wompi',
        eventId: evento.event_id,
        referencia: evento.referencia_pasarela,
        cobro: verificacion.ok ? verificacion.raw : null,
      });
      // El evento sigue abierto: el reenvio completa lo que falte.
      if (!pago.ok) {
        console.error('webhook-wompi: pago sin completar', pago.error);
        return serviceUnavailable('PAGO_SIN_COMPLETAR', 'Pago sin completar; reintentar', origin);
      }
      await cerrarEvento();
      if (pago.resultado !== 'ya_confirmado') {
        void trackEvent(
          FN_NAME,
          pago.resultado === 'confirmado' ? 'pago_confirmado' : 'pago_por_revisar',
          { pedido_id: pedidoRow.id, proveedor_pago: 'wompi', resultado: pago.resultado }
        );
      }
    } else if (decision.accion === 'avisar_anulacion') {
      if (!(await avisarPagoAnulado(supabase, pedidoRow.id, 'wompi', evento.event_id))) {
        return serviceUnavailable('AVISO_PENDIENTE', 'No se registro la anulacion', origin);
      }
      await cerrarEvento();
    } else {
      let estadoActualizado = false;
      if (decision.accion === 'guardar_estado') {
        // El predicado evita que una verificacion obsoleta degrade un pago
        // confirmado en paralelo por el webhook o la reconciliacion.
        const { data: actualizado, error: actualizarError } = await supabase
          .from('pedidos')
          .update({
            estado: decision.estado,
            metadata: { ...(pedidoRow.metadata ?? {}), ultimo_evento_wompi: evento.event_id },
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
      await cerrarEvento();
      if (estadoActualizado && decision.accion === 'guardar_estado') {
        await notificarEstadoPedido(pedidoRow.id, decision.estado, pedidoRow.estado);
      }
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
    });
  })
);
