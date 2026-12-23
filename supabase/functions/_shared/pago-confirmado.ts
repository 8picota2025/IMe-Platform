/**
 * Confirmación de un pago aprobado por la pasarela. Punto único para
 * webhook-wompi, webhook-stripe, consultar-pedido y el reintento desde el enlace.
 *
 * Orden: 1) contrastar el cobro, 2) liquidar la cotización, 3) reclamar el
 * pedido dejando en él la marca `pago_confirmacion`, 4) efectos. Todo se puede
 * repetir: con la marca puesta, un reenvío solo completa los efectos que falten.
 */
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { claimPaidTransition, type PaymentStateClient } from '../../../src/lib/payment-state.ts';
import {
  decidirLiquidacion,
  type EstadoCotizacionPago,
} from '../../../src/lib/cotizacion-intento-pago.ts';
import { diferenciaDeCobro } from '../../../src/lib/cobro-pasarela.ts';
import {
  ESTADOS_ABIERTOS,
  ESTADOS_PAGADOS,
  esEstadoPrepago,
} from '../../../src/lib/verificacion-pago.ts';
import {
  avisarPagoPorRevisar,
  ejecutarEfectos,
  registrarEventoUnico,
  type ResultadoEfectos,
} from './efectos-pago.ts';
import type { ErrorPedidoCotizacion } from './cotizacion-pedido.ts';
import { errorResponse } from './errors.ts';
import { registrarPedidoPagado, type ProveedorPagoConfirmado } from './post-pago.ts';

interface PedidoPagado {
  id: string;
  estado: string;
  solicitud_cotizacion_id: string | null;
  items: Array<{ producto_id: string }> | null;
  total: number | string | null;
  moneda: string | null;
  proveedor_pago: string | null;
  metadata: Record<string, unknown> | null;
  updated_at: string | null;
}

const COLUMNAS_PEDIDO =
  'id, estado, solicitud_cotizacion_id, items, total, moneda, proveedor_pago, metadata, updated_at';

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

type MotivoRevision = 'duplicado' | 'pedido_cancelado';

/** Se guarda en `pedidos.metadata` en la misma escritura que marca el pago. */
interface PagoConfirmacion {
  provider: ProveedorPagoConfirmado;
  event_id: string;
  de_estado: string;
  revision: MotivoRevision | null;
  pedido_vigente: string | null;
}

type PedidosPagados = { ok: true; pagados: PedidoPagado[] } | { ok: false; error: string };

async function pedidosPagados(
  supabase: SupabaseClient,
  cotizacionId: string
): Promise<PedidosPagados> {
  const { data, error } = await supabase
    .from('pedidos')
    .select(COLUMNAS_PEDIDO)
    .eq('solicitud_cotizacion_id', cotizacionId)
    .in('estado', ESTADOS_PAGADOS)
    .order('created_at', { ascending: true });
  if (error) return { ok: false, error: error.message };
  return { ok: true, pagados: (data ?? []) as PedidoPagado[] };
}

const marcaDe = (pedido: PedidoPagado) =>
  pedido.metadata?.pago_confirmacion as PagoConfirmacion | undefined;

/**
 * Si algún pedido de la cotización ya está pagado, la deja liquidada y devuelve
 * ese pedido. Corrige los pagos confirmados por versiones que no la liquidaban y
 * avisa si hay más de uno sin revisar.
 */
export async function liquidarSiYaSePago(
  supabase: SupabaseClient,
  cotizacionId: string
): Promise<{ ok: true; pedidoId: string | null } | { ok: false; error: string }> {
  const lectura = await pedidosPagados(supabase, cotizacionId);
  if (!lectura.ok) return lectura;
  const sinRevisar = lectura.pagados.filter(p => !marcaDe(p)?.revision);
  const vigente = sinRevisar[0] ?? lectura.pagados[0];
  if (!vigente) return { ok: true, pedidoId: null };

  const liquidacion = await liquidarCotizacion(supabase, vigente);
  if (!liquidacion.ok) return liquidacion;
  for (const repetido of sinRevisar.slice(1)) {
    await avisarUnaVez(
      supabase,
      {
        pedido_id: repetido.id,
        tipo: 'pago_duplicado_por_revisar',
        metadata: { pedido_vigente: vigente.id },
      },
      {
        motivo: 'Posible doble pago',
        referencia: repetido.id,
        detalle: `La cotizacion tiene dos pedidos pagados: ${vigente.id} y ${repetido.id}.`,
        accion: 'Comprueba si ambos se despacharon o facturaron y decide cual se devuelve.',
        clave: repetido.id,
      }
    );
  }
  return { ok: true, pedidoId: vigente.id };
}

/** Eventos que prueban que el pago del pedido ya se confirmó alguna vez. */
const EVENTOS_CONFIRMADO = [
  'pago_confirmado',
  'transferencia_validada',
  'pago_por_revisar',
  'pago_duplicado_por_revisar',
];

/** El dinero entró, pero no se despacha, factura ni confirma sin que alguien decida. */
async function dejarPorRevisar(
  supabase: SupabaseClient,
  pedido: PedidoPagado,
  marca: PagoConfirmacion
): Promise<ResultadoEfectos> {
  const importe = `${pedido.total ?? ''} ${pedido.moneda ?? 'COP'}`;
  const duplicado = marca.revision === 'duplicado';
  return await ejecutarEfectos(supabase, pedido.id, [
    [
      'registro',
      async () =>
        (
          await registrarEventoUnico(supabase, {
            pedido_id: pedido.id,
            tipo: duplicado ? 'pago_duplicado_por_revisar' : 'pago_por_revisar',
            de_estado: marca.de_estado,
            a_estado: 'pagado',
            metadata: { ...marca },
          })
        ).ok,
    ],
    [
      'aviso',
      () =>
        avisarPagoPorRevisar(supabase, {
          motivo: duplicado ? 'Posible doble pago' : 'Pago de un pedido cancelado',
          referencia: pedido.id,
          detalle: duplicado
            ? `Se aprobo un pago de ${importe} (${marca.provider}), pero su cotizacion ya estaba formalizada con el pedido ${marca.pedido_vigente}.`
            : `Se aprobo un pago de ${importe} (${marca.provider}) cuando el pedido ya estaba cancelado.`,
          accion:
            'El pedido quedo como pagado, sin despachar, facturar ni confirmar al cliente. Revisalo en el CMS y decide si se atiende o se devuelve el dinero.',
          clave: pedido.id,
        }),
    ],
  ]);
}

/** Evento único más correo al equipo. Si el correo falla, se repite en el siguiente aviso. */
async function avisarUnaVez(
  supabase: SupabaseClient,
  evento: Parameters<typeof registrarEventoUnico>[1],
  aviso: Parameters<typeof avisarPagoPorRevisar>[1]
): Promise<boolean> {
  const registro = await registrarEventoUnico(supabase, evento);
  if (!registro.ok) return false;
  if (!registro.nuevo) return true;
  const avisado = await avisarPagoPorRevisar(supabase, aviso);
  if (!avisado) await supabase.from('pedido_eventos').delete().eq('id', registro.id);
  return avisado;
}

/**
 * Cobro que no corresponde al pedido: no se da por pagado. Queda en
 * error_verificacion, que ni factura ni despacha ni permite cobrar otra vez.
 */
async function retenerCobro(
  supabase: SupabaseClient,
  pedido: PedidoPagado,
  diferencia: string,
  provider: ProveedorPagoConfirmado,
  eventId: string
): Promise<boolean> {
  const { error } = await supabase
    .from('pedidos')
    .update({ estado: 'error_verificacion' })
    .eq('id', pedido.id)
    .eq('estado', 'pendiente');
  if (error) return false;
  return await avisarUnaVez(
    supabase,
    {
      pedido_id: pedido.id,
      tipo: 'pago_importe_por_revisar',
      de_estado: pedido.estado,
      metadata: { provider, event_id: eventId, diferencia },
    },
    {
      motivo: 'El cobro no coincide con el pedido',
      referencia: pedido.id,
      detalle: `${diferencia} Pasarela: ${provider}.`,
      accion:
        'El pedido no se marco como pagado. Compara el cobro en la pasarela y, si es correcto, cambia el estado en el CMS; si no, gestiona la devolucion.',
      clave: `importe:${pedido.id}`,
    }
  );
}

export type ResultadoPagoConfirmado =
  | { ok: true; resultado: 'confirmado' | 'ya_confirmado' | 'por_revisar' | 'retenido' }
  /** `pagado`: el pago quedó guardado y solo faltan efectos. */
  | { ok: false; error: string; pagado: boolean };

export async function confirmarPagoPedido(
  supabase: SupabaseClient,
  args: {
    pedidoId: string;
    provider: 'wompi' | 'stripe';
    eventId: string;
    /** Referencia consultada y respuesta de la pasarela, para contrastar el cobro. */
    referencia: string;
    cobro: unknown;
  }
): Promise<ResultadoPagoConfirmado> {
  const { pedidoId, provider, eventId } = args;
  const fallo = (error: string) => ({ ok: false as const, error, pagado: false });

  for (let intento = 0; intento < 3; intento += 1) {
    const { data, error } = await supabase
      .from('pedidos')
      .select(COLUMNAS_PEDIDO)
      .eq('id', pedidoId)
      .maybeSingle();
    if (error) return fallo(error.message);
    if (!data) return fallo('pedido no encontrado');
    const pedido = data as PedidoPagado;

    const marca = marcaDe(pedido);
    if (marca) return await completar(supabase, pedido, marca, 'ya_confirmado');
    if (!esEstadoPrepago(pedido.estado)) return { ok: true, resultado: 'ya_confirmado' };

    // Confirmado antes de existir la marca y cancelado después: no se revive.
    const { data: previo, error: previoError } = await supabase
      .from('pedido_eventos')
      .select('id')
      .eq('pedido_id', pedidoId)
      .in('tipo', EVENTOS_CONFIRMADO)
      .limit(1)
      .maybeSingle();
    if (previoError) return fallo(previoError.message);
    if (previo) return { ok: true, resultado: 'ya_confirmado' };

    const diferencia = diferenciaDeCobro(pedido, args.cobro, args.referencia);
    if (diferencia) {
      return (await retenerCobro(supabase, pedido, diferencia, provider, eventId))
        ? { ok: true, resultado: 'retenido' }
        : fallo('no se pudo registrar el cobro por revisar');
    }

    // Otro pedido pagado manda sobre el estado de la cotización, que pudo no
    // haberse liquidado.
    const otro = pedido.solicitud_cotizacion_id
      ? await liquidarSiYaSePago(supabase, pedido.solicitud_cotizacion_id)
      : { ok: true as const, pedidoId: null };
    if (!otro.ok) return fallo(otro.error);
    const liquidacion = otro.pedidoId
      ? { ok: true as const, conflictoCon: otro.pedidoId }
      : await liquidarCotizacion(supabase, pedido);
    if (!liquidacion.ok) return fallo(liquidacion.error);
    const nueva: PagoConfirmacion = {
      provider,
      event_id: eventId,
      de_estado: pedido.estado,
      revision: liquidacion.conflictoCon
        ? 'duplicado'
        : pedido.estado === 'cancelado'
          ? 'pedido_cancelado'
          : null,
      pedido_vigente: liquidacion.conflictoCon,
    };
    const claim = await claimPaidTransition(supabase as unknown as PaymentStateClient, pedidoId, {
      desde: pedido.estado,
      metadata: { ...(pedido.metadata ?? {}), pago_confirmacion: nueva },
      version: pedido.updated_at,
    });
    if (claim.error) return fallo(claim.error);
    if (claim.claimed) {
      return await completar(supabase, { ...pedido, estado: 'pagado' }, nueva, 'confirmado');
    }
    // Cambió entre la lectura y el reclamo (otro aviso, una cancelación,
    // los datos de la factura): releer.
  }
  return fallo('el pedido cambio durante la confirmacion');
}

/** Cambia la marca sin pisar lo que otro guarde a la vez en `metadata`. */
async function guardarMarca(
  supabase: SupabaseClient,
  pedidoId: string,
  marca: PagoConfirmacion
): Promise<{ ok: true } | { ok: false; error: string }> {
  for (let intento = 0; intento < 3; intento += 1) {
    const { data, error } = await supabase
      .from('pedidos')
      .select('metadata, updated_at')
      .eq('id', pedidoId)
      .maybeSingle();
    if (error || !data) return { ok: false, error: error?.message ?? 'pedido no encontrado' };
    const leido = data as Pick<PedidoPagado, 'metadata' | 'updated_at'>;
    const consulta = supabase
      .from('pedidos')
      .update({ metadata: { ...(leido.metadata ?? {}), pago_confirmacion: marca } })
      .eq('id', pedidoId);
    const { data: guardada, error: guardarError } = await (
      leido.updated_at ? consulta.eq('updated_at', leido.updated_at) : consulta
    )
      .select('id')
      .maybeSingle();
    if (guardarError) return { ok: false, error: guardarError.message };
    if (guardada) return { ok: true };
  }
  return { ok: false, error: 'el pedido cambio al marcar el doble pago' };
}

/**
 * Segunda comprobación, ya con el pedido pagado: si dos pagos se confirman a la
 * vez, al menos el último ve al otro. No aplica cuando los efectos ya empezaron.
 */
async function detectarDobleTrasReclamar(
  supabase: SupabaseClient,
  pedido: PedidoPagado,
  marca: PagoConfirmacion
): Promise<{ ok: true; marca: PagoConfirmacion } | { ok: false; error: string }> {
  if (marca.revision || !pedido.solicitud_cotizacion_id) return { ok: true, marca };
  const { data: iniciados, error } = await supabase
    .from('pedido_eventos')
    .select('id')
    .eq('pedido_id', pedido.id)
    .eq('tipo', 'pago_efectos')
    .limit(1)
    .maybeSingle();
  if (error) return { ok: false, error: error.message };
  if (iniciados) return { ok: true, marca };

  const lectura = await pedidosPagados(supabase, pedido.solicitud_cotizacion_id);
  if (!lectura.ok) return lectura;
  const otro = lectura.pagados.find(p => p.id !== pedido.id && !marcaDe(p)?.revision);
  if (!otro) return { ok: true, marca };
  const revisada: PagoConfirmacion = {
    ...marca,
    revision: 'duplicado',
    pedido_vigente: otro.id,
  };
  const guardada = await guardarMarca(supabase, pedido.id, revisada);
  return guardada.ok ? { ok: true, marca: revisada } : guardada;
}

async function completar(
  supabase: SupabaseClient,
  pedido: PedidoPagado,
  guardada: PagoConfirmacion,
  resultado: 'confirmado' | 'ya_confirmado'
): Promise<ResultadoPagoConfirmado> {
  const comprobado = await detectarDobleTrasReclamar(supabase, pedido, guardada);
  if (!comprobado.ok) return { ok: false, error: comprobado.error, pagado: true };
  const { marca } = comprobado;
  const efectos = marca.revision
    ? await dejarPorRevisar(supabase, pedido, marca)
    : await registrarPedidoPagado(supabase, pedido.id, marca.provider, marca.event_id, {
        deEstado: marca.de_estado,
      });
  if (efectos !== 'completo') {
    return { ok: false, error: `efectos del pago: ${efectos}`, pagado: true };
  }
  return { ok: true, resultado: marca.revision ? 'por_revisar' : resultado };
}

/** Cobro anulado en la pasarela después de confirmado. No devuelve ni acredita nada. */
export async function avisarPagoAnulado(
  supabase: SupabaseClient,
  pedidoId: string,
  provider: ProveedorPagoConfirmado,
  eventId: string
): Promise<boolean> {
  const evento = await registrarEventoUnico(
    supabase,
    {
      pedido_id: pedidoId,
      tipo: 'pago_anulado_por_revisar',
      metadata: { provider, event_id: eventId },
    },
    eventId
  );
  if (!evento.ok) return false;
  return await avisarPagoPorRevisar(supabase, {
    motivo: 'La pasarela anulo un pago confirmado',
    referencia: pedidoId,
    detalle: `${provider} anulo el cobro de este pedido despues de aprobarlo.`,
    accion:
      'El pedido no se modifico. Deten el despacho si procede y revisa la factura y la devolucion.',
    clave: `anulado:${eventId}`,
  });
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
  const { pagoPrevio, code, message, status } = rechazo;
  if (pagoPrevio) {
    const pago = await confirmarPagoPedido(supabase, {
      pedidoId: pagoPrevio.pedidoId,
      provider: pagoPrevio.proveedor,
      eventId: `reintento:${pagoPrevio.pedidoId}:${Date.now()}`,
      referencia: pagoPrevio.referencia,
      cobro: pagoPrevio.cobro,
    });
    if (!pago.ok) console.error('pago-confirmado: confirmar en reintento', pago.error);
  }
  return errorResponse({ code, message }, status, origin);
}
