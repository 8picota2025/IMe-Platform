/**
 * Valida comprobante de transferencia bancaria:
 * - marca pedido como pagado (solo desde pendiente_validacion)
 * - si ya se validó y quedó algún efecto a medias, volver a validar lo completa
 * - actualiza totales de cliente, emails, dropship y factura DIAN si aplica
 *
 * Auth: JWT admin (ventas|operaciones+) o service_role.
 */

import { handleCors, getCorsHeaders } from '../_shared/cors.ts';
import {
  badRequest,
  unauthorized,
  notFound,
  errorResponse,
  internalError,
} from '../_shared/errors.ts';
import { getServerSupabase } from '../_shared/supabase-server.ts';
import { requireAdmin } from '../_shared/admin-auth.ts';
import { registrarPedidoPagado } from '../_shared/post-pago.ts';
import type { ResultadoEfectos } from '../_shared/efectos-pago.ts';
import { ESTADOS_PAGADOS } from '../../../src/lib/verificacion-pago.ts';

const ROLES = new Set(['owner', 'admin', 'ventas', 'operaciones']);

interface Body {
  pedido_id?: string;
}

/**
 * Se guarda en `pedidos.metadata` en la misma escritura que marca el pago. Los
 * pedidos validados antes de existir no la tienen y no repiten efectos.
 */
interface TransferenciaValidada {
  event_id: string;
  de_estado: string;
}

interface PedidoRow {
  id: string;
  estado: string;
  proveedor_pago: string | null;
  facturacion_electronica_solicitada: boolean | null;
  metadata: Record<string, unknown> | null;
  updated_at: string | null;
}

const MENSAJES: Record<ResultadoEfectos, string> = {
  completo: 'La transferencia ya estaba validada. Se completaron los pasos que faltaban.',
  en_curso: 'La transferencia ya esta validada y sus pasos se estan ejecutando ahora.',
  pendiente:
    'La transferencia esta validada, pero quedan pasos sin completar (stock, avisos o factura). Vuelve a validarla en unos minutos.',
};

Deno.serve(async req => {
  const origin = req.headers.get('origin');
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;
  if (req.method !== 'POST') return badRequest('Metodo no soportado', origin);

  const supabase = getServerSupabase();
  const auth = await requireAdmin(supabase, req.headers.get('authorization'), ROLES);
  if (!auth.ok) return unauthorized(origin);

  const body = (await req.json().catch(() => ({}))) as Body;
  const pedidoId = (body.pedido_id ?? '').trim();
  if (!pedidoId) return badRequest('pedido_id requerido', origin);

  const responder = (pedido: PedidoRow, extra: Record<string, unknown>) =>
    new Response(
      JSON.stringify({
        ok: true,
        pedido_id: pedidoId,
        estado: pedido.estado,
        facturacion_solicitada: Boolean(pedido.facturacion_electronica_solicitada),
        ...extra,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
      }
    );

  // Repite si el pedido cambia entre la lectura y la escritura: `metadata` se
  // guarda entera y no debe pisar, p. ej., unos datos de factura recién guardados.
  for (let intento = 0; intento < 3; intento += 1) {
    const { data, error: pedidoError } = await supabase
      .from('pedidos')
      .select(
        'id, estado, proveedor_pago, facturacion_electronica_solicitada, metadata, updated_at'
      )
      .eq('id', pedidoId)
      .maybeSingle();
    if (pedidoError) return internalError(pedidoError.message, origin);
    if (!data) return notFound(origin);
    const pedido = data as PedidoRow;

    if (pedido.proveedor_pago !== 'transferencia') {
      return errorResponse(
        {
          code: 'NO_ES_TRANSFERENCIA',
          message: 'Solo se pueden validar pedidos de transferencia bancaria',
        },
        409,
        origin
      );
    }

    const validada = pedido.metadata?.transferencia_validada as TransferenciaValidada | undefined;
    if (validada && (ESTADOS_PAGADOS as readonly string[]).includes(pedido.estado)) {
      const { data: previos, error: previosError } = await supabase
        .from('pedido_eventos')
        .select('id')
        .eq('pedido_id', pedidoId)
        .eq('tipo', 'pago_efectos')
        .eq('metadata->>estado', 'completo')
        .limit(1)
        .maybeSingle();
      if (previosError) return internalError(previosError.message, origin);
      if (previos) {
        return responder(pedido, {
          ya_validada: true,
          efectos: 'completo',
          mensaje: 'La transferencia ya estaba validada y no queda nada pendiente.',
        });
      }
      const efectos = await registrarPedidoPagado(
        supabase,
        pedidoId,
        'transferencia',
        validada.event_id,
        { deEstado: validada.de_estado }
      );
      return responder(pedido, { ya_validada: true, efectos, mensaje: MENSAJES[efectos] });
    }

    if (pedido.estado !== 'pendiente_validacion') {
      return errorResponse(
        {
          code: 'ESTADO_INVALIDO',
          message: `Solo se valida desde pendiente_validacion (actual: ${pedido.estado})`,
        },
        409,
        origin
      );
    }

    const nueva: TransferenciaValidada = {
      event_id: `transferencia-validada:${pedidoId}:${Date.now()}`,
      de_estado: pedido.estado,
    };
    const consulta = supabase
      .from('pedidos')
      .update({
        estado: 'pagado',
        pago_validado_at: new Date().toISOString(),
        pago_validado_por: auth.email ?? auth.userId ?? 'admin',
        leida: true,
        metadata: { ...(pedido.metadata ?? {}), transferencia_validada: nueva },
      })
      .eq('id', pedidoId)
      .eq('estado', 'pendiente_validacion');
    const { data: updated, error: updateError } = await (
      pedido.updated_at ? consulta.eq('updated_at', pedido.updated_at) : consulta
    )
      .select('id')
      .maybeSingle();
    if (updateError) return internalError(updateError.message, origin);
    if (!updated) continue;

    const efectos = await registrarPedidoPagado(
      supabase,
      pedidoId,
      'transferencia',
      nueva.event_id,
      { deEstado: nueva.de_estado }
    );
    if (efectos !== 'completo') {
      console.error('validar-transferencia: efectos sin completar', { pedidoId, efectos });
    }
    return responder(
      { ...pedido, estado: 'pagado' },
      { efectos, ...(efectos === 'completo' ? {} : { mensaje: MENSAJES[efectos] }) }
    );
  }

  return errorResponse(
    {
      code: 'RACE_CONDITION',
      message: 'El pedido cambio mientras se validaba. Recarga y vuelve a intentarlo.',
    },
    409,
    origin
  );
});
