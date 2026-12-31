/**
 * Pedido de pago en línea de una cotización: crearlo, reutilizarlo o sustituirlo.
 * Lo usan formalizar-cotizacion, crear-pago y la recuperación de webhook-wompi.
 *
 * La referencia de pasarela es siempre el UUID del pedido — nunca el número
 * IME-Q-… (salvo la recuperación de cobros firmados con ese número).
 * Las reglas viven en src/lib/cotizacion-cobro.ts y cotizacion-intento-pago.ts.
 */
import {
  calcularCobroCotizacion,
  type CobroCotizacion,
  registroNoIncluidas,
  separarLineasPendientes,
} from '../../../src/lib/cotizacion-cobro.ts';
import {
  cotizacionAdmitePago,
  decidirIntentoPago,
  type IntentoPrevio,
} from '../../../src/lib/cotizacion-intento-pago.ts';
import { lineasNoDisponibles } from '../../../src/lib/cotizacion-disponibilidad.ts';
import {
  calcularTotalOfertado,
  parseLineasOferta,
  splitNombreApellido,
  type CotizacionOfertaRow,
} from '../../../src/lib/cotizacion-oferta.ts';
import { roundMoney, type DesgloseCotizacion } from '../../../src/lib/cotizacion-iva.ts';
import {
  ESTADOS_ABIERTOS,
  ESTADOS_PAGADOS,
  idSesionStripe,
  type VerificacionPago,
} from '../../../src/lib/verificacion-pago.ts';
import { desgloseDeLineas } from './cotizacion-pago.ts';
import { getGatewayByProvider } from './payment-gateway.ts';

type QueryResult = PromiseLike<{
  data: unknown;
  error: { message?: string; code?: string } | null;
}>;

type FilterBuilder = QueryResult & {
  eq: (column: string, value: unknown) => FilterBuilder;
  neq: (column: string, value: unknown) => FilterBuilder;
  in: (column: string, values: readonly unknown[]) => FilterBuilder;
  is: (column: string, value: unknown) => FilterBuilder;
  limit: (count: number) => FilterBuilder;
  select: (columns?: string) => FilterBuilder;
  maybeSingle: () => QueryResult;
  single: () => QueryResult;
};

export type SupabaseLike = {
  from: (table: string) => {
    select: (columns: string) => FilterBuilder;
    insert: (values: unknown) => QueryResult;
    update: (values: unknown) => FilterBuilder;
    upsert: (values: unknown, options?: { onConflict: string }) => FilterBuilder;
    delete: () => FilterBuilder;
  };
};

export interface IntentoPrevioRow extends IntentoPrevio {
  referencia_pasarela: string | null;
  checkout_url: string | null;
}

export interface ErrorPedidoCotizacion {
  ok: false;
  code: string;
  message: string;
  status: number;
  /** Pago ya aprobado en la pasarela que falta confirmar (code PAGO_YA_RECIBIDO). */
  pagoPrevio?: PagoPrevio;
}

export interface PagoPrevio {
  pedidoId: string;
  proveedor: 'wompi' | 'stripe';
  referencia: string;
  cobro: unknown;
}

export function pagoPrevioDe(
  previo: IntentoPrevioRow | null,
  verificacion: VerificacionPago | null
): { pagoPrevio?: PagoPrevio } {
  if (!previo || !verificacion?.ok || verificacion.estado !== 'pagado') return {};
  return {
    pagoPrevio: {
      pedidoId: previo.id,
      proveedor: previo.proveedor_pago === 'stripe' ? 'stripe' : 'wompi',
      referencia: previo.referencia_pasarela ?? previo.id,
      cobro: verificacion.raw,
    },
  };
}

export interface PedidoCotizacion {
  ok: true;
  pedidoId: string;
  total: number;
  moneda: string;
  created: boolean;
  /** Checkout ya abierto que conviene reutilizar (sesión de Stripe vigente). */
  checkoutUrl: string | null;
  cobro: CobroCotizacion;
}

/** Ficha de catálogo que hace falta para cobrar y facturar una línea. */
export interface FichaCobro {
  id: string;
  slug: string;
  nombre_es: string | null;
  familia_id: string | null;
  disponible: boolean | null;
  tarifa_iva_pct: number | string | null;
  excluido_iva: boolean | null;
  dian_codigo: string | null;
}

export interface ClienteCobro {
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  telefono_raw?: string | null;
  institucion: string | null;
}

/** Parte fiscal del pedido. Solo crear-pago recoge datos de factura. */
export interface FiscalPedido {
  solicitada: boolean;
  metadata: Record<string, unknown>;
}

const SIN_FACTURA: FiscalPedido = { solicitada: false, metadata: {} };

function fallo(code: string, message: string, status: number): ErrorPedidoCotizacion {
  return { ok: false, code, message, status };
}

function errorInterno(contexto: string, error: { message?: string }): ErrorPedidoCotizacion {
  console.error(`cotizacion-pedido: ${contexto}`, error.message);
  const { code, message, status } = RECLAMO_SIN_COMPROBAR;
  return fallo(code, message, status);
}

export async function cargarIntentoPrevio(
  supabase: SupabaseLike,
  pedidoId: string | null | undefined
): Promise<{ previo: IntentoPrevioRow | null; error: { message?: string } | null }> {
  if (!pedidoId) return { previo: null, error: null };
  const { data, error } = await supabase
    .from('pedidos')
    .select('id, estado, total, moneda, proveedor_pago, referencia_pasarela, checkout_url')
    .eq('id', pedidoId)
    .maybeSingle();
  return { previo: (data as IntentoPrevioRow | null) ?? null, error };
}

/** Estado real del intento anterior en su pasarela. */
export async function verificarIntentoPrevio(previo: IntentoPrevioRow): Promise<VerificacionPago> {
  if (previo.proveedor_pago === 'stripe') {
    const sesion = idSesionStripe(previo.checkout_url);
    // Sin sesión creada nadie pudo pagar.
    if (!sesion) return { ok: true, estado: 'pendiente', enCurso: false };
    return await getGatewayByProvider('stripe').verificarPago(sesion);
  }
  return await getGatewayByProvider('wompi').verificarPago(previo.referencia_pasarela ?? previo.id);
}

export async function fichasDeLineas(
  supabase: SupabaseLike,
  row: CotizacionOfertaRow
): Promise<{ fichas: Map<string, FichaCobro>; error: { message?: string } | null }> {
  const slugs = [
    ...new Set(
      parseLineasOferta(row.productos)
        .map(l => l.slug)
        .filter(Boolean)
    ),
  ];
  if (slugs.length === 0) return { fichas: new Map(), error: null };
  const { data, error } = await supabase
    .from('productos')
    .select(
      'id, slug, nombre_es, familia_id, disponible, tarifa_iva_pct, excluido_iva, dian_codigo'
    )
    .in('slug', slugs);
  return {
    fichas: new Map(((data ?? []) as FichaCobro[]).map(p => [p.slug, p])),
    error,
  };
}

export function errorNoDisponible(nombres: string[]): ErrorPedidoCotizacion {
  return fallo(
    'PRODUCTO_NO_DISPONIBLE_TEMPORAL',
    `Ya no esta disponible: ${nombres.join(', ')}. No realices el pago y contacta a tu asesor comercial; si ya transferiste, enviale el comprobante.`,
    422
  );
}

function clienteDeCotizacion(row: CotizacionOfertaRow): ClienteCobro {
  const { nombre, apellido } = splitNombreApellido(String(row.nombre ?? 'Cliente'));
  return {
    nombre,
    apellido,
    email: String(row.email ?? '')
      .trim()
      .toLowerCase(),
    telefono: String(row.telefono ?? '').trim() || '0000000000',
    institucion: row.empresa ?? null,
  };
}

async function upsertClienteCotizacion(
  supabase: SupabaseLike,
  cliente: ClienteCobro
): Promise<string | null> {
  const { data } = await supabase
    .from('clientes')
    .upsert(
      {
        email: cliente.email,
        nombre: cliente.nombre,
        apellido: cliente.apellido,
        telefono: cliente.telefono,
        institucion: cliente.institucion,
        tipo_cliente: cliente.institucion ? 'b2b' : 'b2c',
        consentimiento_datos: true,
        consentimiento_timestamp: new Date().toISOString(),
      },
      { onConflict: 'email' }
    )
    .select('id')
    .single();
  return (data as { id?: string } | null)?.id ?? null;
}

type CobroPedido = Pick<
  CobroCotizacion,
  'lineas' | 'noIncluidas' | 'desglose' | 'total' | 'moneda' | 'mercado' | 'proveedor'
>;

function construirPedido(args: {
  pedidoId: string;
  referencia: string;
  row: CotizacionOfertaRow;
  cobro: CobroPedido;
  fichas: Map<string, FichaCobro>;
  cliente: ClienteCobro;
  clienteId: string | null;
  fiscal: FiscalPedido;
}): Record<string, unknown> {
  const { pedidoId, referencia, row, cobro, fichas, cliente, clienteId, fiscal } = args;
  const { base, iva, impuestosIncluidos } = cobro.desglose;
  return {
    id: pedidoId,
    cliente_id: clienteId,
    solicitud_cotizacion_id: row.id,
    lead_comercial_id: row.lead_comercial_id ?? null,
    cliente,
    items: cobro.lineas.map((linea, i) => {
      const ficha = fichas.get(linea.slug);
      return {
        producto_id: ficha?.id ?? null,
        slug: linea.slug,
        familia_id: ficha?.familia_id ?? null,
        nombre: linea.nombre || String(ficha?.nombre_es ?? linea.slug),
        cantidad: linea.cantidad,
        precio_unitario: linea.precio_unitario,
        moneda: cobro.moneda,
        tarifa_iva_pct: cobro.desglose.lineas[i]?.tasaPct ?? null,
        precio_locked_cotizacion: true,
      };
    }),
    subtotal: cobro.total,
    envio_total: 0,
    total: cobro.total,
    moneda: cobro.moneda,
    mercado: cobro.mercado,
    proveedor_pago: cobro.proveedor,
    estado: 'pendiente',
    referencia_pasarela: referencia,
    facturacion_electronica_solicitada: fiscal.solicitada,
    facturacion_electronica_estado: fiscal.solicitada ? 'pendiente_pago' : 'no_solicitada',
    consentimiento_datos: true,
    consentimiento_timestamp: new Date().toISOString(),
    metadata: {
      solicitud_cotizacion_id: row.id,
      lead_comercial_id: row.lead_comercial_id ?? null,
      origen: 'cotizacion',
      locale: row.locale === 'en' ? 'en' : 'es',
      precios_locked: true,
      metodo_pago: cobro.proveedor,
      total_ofertado: cobro.total,
      iva_ofertado: { base, iva, impuestos_incluidos: impuestosIncluidos },
      numero_cotizacion: String(row.numero ?? '').trim() || null,
      condiciones: row.condiciones,
      ...registroNoIncluidas(cobro.noIncluidas),
      attribution: {
        campaign: row.campaign ?? null,
        landing_path: row.landing_path ?? null,
        referrer: row.referrer ?? null,
        analytics_session_id: row.analytics_session_id ?? null,
        utm_source: row.utm_source ?? null,
        utm_medium: row.utm_medium ?? null,
        utm_campaign: row.utm_campaign ?? null,
        utm_content: row.utm_content ?? null,
        utm_term: row.utm_term ?? null,
      },
      ...fiscal.metadata,
    },
  };
}

/** Otro pedido ya pagado de la misma cotización. */
async function otroPedidoPagado(
  supabase: SupabaseLike,
  cotizacionId: string,
  pedidoId: string
): Promise<{
  id: string | null;
  estado: string;
  error: { message?: string } | null;
}> {
  const { data, error } = await supabase
    .from('pedidos')
    .select('id, estado')
    .eq('solicitud_cotizacion_id', cotizacionId)
    .neq('id', pedidoId)
    .in('estado', ESTADOS_PAGADOS)
    .limit(1)
    .maybeSingle();
  const pagado = data as { id: string; estado: string } | null;
  return { id: pagado?.id ?? null, estado: pagado?.estado ?? '', error };
}

export const COTIZACION_YA_PAGADA = {
  code: 'PAGO_YA_RECIBIDO',
  message: 'Ya recibimos el pago de esta cotizacion. No vuelvas a pagar.',
  status: 409,
};

export interface ReclamoCotizacion {
  reclamada: boolean;
  yaPagada: boolean;
  /** No se pudo comprobar: quien llama pide reintentar. */
  error: { message?: string } | null;
  /** Qué hacer con el pedido nuevo si no se reclamó; `null`: dejarlo como está. */
  retirar: 'borrar' | 'cancelar' | null;
  /** Pedido pagado que se queda con la cotización. */
  vigente?: { id: string; estado: string };
}

/** Fallo temporal al reservar la cotización: mismo texto en todos los caminos. */
export const RECLAMO_SIN_COMPROBAR = {
  code: 'ERROR_TEMPORAL',
  message: 'No pudimos preparar el pago. Intenta de nuevo.',
  status: 503,
};

/**
 * Enlaza la cotización con `pedidoId` solo si sigue como se leyó, incluido el
 * enlace enviado: editar la oferta lo anula. Es el árbitro entre intentos
 * simultáneos: gana uno y el resto recibe `false`.
 *
 * Tras ganar comprueba que ningún otro pedido se pagó entre tanto; si es así
 * devuelve la cotización a ese pedido (`yaPagada`). Quien llama retira el suyo
 * con `retirarPedido`.
 */
export async function reclamarCotizacion(
  supabase: SupabaseLike,
  row: CotizacionOfertaRow,
  pedidoId: string,
  cambios: Record<string, unknown>,
  nota: string
): Promise<ReclamoCotizacion> {
  const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 16);
  const previas = String((row as { notas_internas?: string | null }).notas_internas ?? '').trim();
  const linea = `[${timestamp}] ${nota}`;
  let consulta = supabase
    .from('solicitudes_cotizacion')
    .update({
      ...cambios,
      pedido_id: pedidoId,
      leida: true,
      notas_internas: previas ? `${previas}\n${linea}` : linea,
    })
    .eq('id', row.id)
    .eq('estado', row.estado);
  consulta = row.pedido_id
    ? consulta.eq('pedido_id', row.pedido_id)
    : consulta.is('pedido_id', null);
  consulta = row.formalizacion_token_hash
    ? consulta.eq('formalizacion_token_hash', row.formalizacion_token_hash)
    : consulta.is('formalizacion_token_hash', null);
  const { data, error } = await consulta.select('id').maybeSingle();
  if (!error && data === null) {
    return { reclamada: false, yaPagada: false, error: null, retirar: 'borrar' };
  }

  // Con un error no se sabe si la escritura llegó: se trata como publicada.
  const pagado = error
    ? { id: null, estado: '', error }
    : await otroPedidoPagado(supabase, row.id, pedidoId);
  if (!pagado.error && !pagado.id) {
    return { reclamada: true, yaPagada: false, error: null, retirar: null };
  }
  const { error: devolverError } = await supabase
    .from('solicitudes_cotizacion')
    .update(
      pagado.id
        ? { estado: 'convertida', pedido_id: pagado.id }
        : { estado: row.estado, pedido_id: row.pedido_id ?? null }
    )
    .eq('id', row.id)
    .eq('pedido_id', pedidoId);
  if (devolverError) console.error('cotizacion-pedido: devolver reclamo', devolverError.message);
  return {
    reclamada: false,
    yaPagada: pagado.id !== null,
    error: pagado.error,
    // Si la cotización sigue apuntando a este pedido, cancelarlo dejaría el enlace
    // inservible: queda abierto y el siguiente intento lo reutiliza. Con otro
    // pagado da igual: al abrir el enlace se liquida con ese.
    retirar: devolverError && !pagado.id ? null : 'cancelar',
    ...(pagado.id ? { vigente: { id: pagado.id, estado: pagado.estado } } : {}),
  };
}

/**
 * Retira el pedido de un reclamo que no prosperó. Solo se borra si nunca llegó a
 * la cotización: si llegó, otra pestaña puede tener ya su checkout, y un pago
 * tardío debe encontrar un pedido cancelado que avise al equipo.
 */
export async function retirarPedido(
  supabase: SupabaseLike,
  pedidoId: string,
  reclamo: ReclamoCotizacion
): Promise<void> {
  if (reclamo.retirar === 'borrar') {
    await supabase.from('pedidos').delete().eq('id', pedidoId);
  } else if (reclamo.retirar === 'cancelar') {
    await cerrarIntentoSustituido(supabase, pedidoId, 'cancelado', reclamo.vigente ?? null);
  }
}

/** Cierra un intento sustituido. Su enlace firmado sigue vivo: ver pago-confirmado.ts. */
export async function cerrarIntentoSustituido(
  supabase: SupabaseLike,
  previoId: string,
  estado: 'rechazado' | 'cancelado',
  vigente: { id: string; estado: string } | null
): Promise<void> {
  const { error } = await supabase
    .from('pedidos')
    .update({ estado })
    .eq('id', previoId)
    .in('estado', [...ESTADOS_ABIERTOS, 'pendiente_validacion']);
  if (error) {
    console.error('cotizacion-pedido: cerrar intento sustituido', error.message);
    return;
  }
  if (!vigente) return;
  // El CRM toma la etapa del ultimo pedido cuyo `estado` se escribe: sin esto la
  // oportunidad quedaria "perdida" con un pago nuevo en marcha.
  await supabase
    .from('pedidos')
    .update({ estado: vigente.estado })
    .eq('id', vigente.id)
    .eq('estado', vigente.estado);
}

/**
 * Guarda la URL del checkout y devuelve la que debe usar el cliente. Si dos
 * peticiones abrieron una sesion de Stripe para el mismo pedido, solo se entrega
 * la primera: con dos sesiones vivas se podria pagar dos veces.
 */
export async function publicarCheckout(
  supabase: SupabaseLike,
  pedidoId: string,
  proveedor: 'wompi' | 'stripe',
  url: string
): Promise<string | null> {
  if (proveedor === 'wompi') {
    // Wompi: la URL es una firma de la referencia, siempre la misma referencia.
    await supabase
      .from('pedidos')
      .update({ checkout_url: url })
      .eq('id', pedidoId)
      .eq('estado', 'pendiente');
    return url;
  }
  const { data, error } = await supabase
    .from('pedidos')
    .update({ checkout_url: url })
    .eq('id', pedidoId)
    .eq('estado', 'pendiente')
    .is('checkout_url', null)
    .select('id')
    .maybeSingle();
  if (error) return null;
  if (data) return url;
  const { data: actual } = await supabase
    .from('pedidos')
    .select('checkout_url')
    .eq('id', pedidoId)
    .eq('estado', 'pendiente')
    .maybeSingle();
  return (actual as { checkout_url?: string | null } | null)?.checkout_url ?? null;
}

/**
 * Deja listo un pedido pendiente por el total exacto de la oferta: reutiliza el
 * intento abandonado o lo sustituye si ya no sirve. No abre el checkout.
 */
export async function prepararPedidoCotizacion(
  supabase: SupabaseLike,
  row: CotizacionOfertaRow,
  opts: {
    cliente?: ClienteCobro;
    guardarCliente?: () => Promise<string | null>;
    permitirPreciosPendientes?: boolean;
    fiscal?: (
      pedidoId: string,
      cobro: CobroCotizacion,
      fichas: Map<string, FichaCobro>
    ) => FiscalPedido;
  } = {},
  reintentos = 1
): Promise<PedidoCotizacion | ErrorPedidoCotizacion> {
  const { previo, error: previoError } = await cargarIntentoPrevio(supabase, row.pedido_id);
  if (previoError) return errorInterno('leer intento previo', previoError);
  const admite = cotizacionAdmitePago(row, previo);
  if (!admite.ok) return admite;

  const { fichas, error: fichasError } = await fichasDeLineas(supabase, row);
  if (fichasError) return errorInterno('leer fichas', fichasError);

  const cobro = calcularCobroCotizacion(row, fichas, {
    permitirPreciosPendientes: opts.permitirPreciosPendientes === true,
  });
  if (!cobro.ok) return fallo(cobro.code, cobro.message, 422);

  const cliente = opts.cliente ?? clienteDeCotizacion(row);
  if (!cliente.email.includes('@')) {
    return fallo('SIN_EMAIL', 'Cotizacion sin email de cliente', 422);
  }

  const verificacion = previo ? await verificarIntentoPrevio(previo) : null;
  const decision = decidirIntentoPago(previo, verificacion, cobro);
  if (decision.accion === 'rechazar') {
    const { code, message, status } = decision;
    return {
      ...fallo(code, message, status),
      ...pagoPrevioDe(previo, verificacion),
    };
  }

  // Después de la pasarela: un pago ya recibido no debe contestarse "no disponible".
  const agotados = lineasNoDisponibles(cobro.lineas, fichas);
  if (agotados.length > 0) return errorNoDisponible(agotados);

  const guardarCliente = opts.guardarCliente ?? (() => upsertClienteCotizacion(supabase, cliente));

  if (decision.accion === 'reusar' && previo) {
    if (opts.fiscal || opts.cliente) {
      // El cliente pudo corregir sus datos o los de la factura en este intento.
      const fila = construirPedido({
        pedidoId: previo.id,
        referencia: previo.referencia_pasarela ?? previo.id,
        row,
        cobro,
        fichas,
        cliente,
        clienteId: await guardarCliente(),
        fiscal: opts.fiscal?.(previo.id, cobro, fichas) ?? SIN_FACTURA,
      });
      const { data, error } = await supabase
        .from('pedidos')
        .update({
          cliente_id: fila.cliente_id,
          cliente: fila.cliente,
          facturacion_electronica_solicitada: fila.facturacion_electronica_solicitada,
          facturacion_electronica_estado: fila.facturacion_electronica_estado,
          metadata: fila.metadata,
        })
        .eq('id', previo.id)
        .eq('estado', 'pendiente')
        .select('id')
        .maybeSingle();
      if (error) return errorInterno('actualizar intento', error);
      if (!data) {
        return fallo(
          'PAGO_EN_PROCESO',
          'Tu pago anterior acaba de cambiar de estado. Recarga la pagina.',
          409
        );
      }
    }
    return {
      ok: true,
      pedidoId: previo.id,
      total: cobro.total,
      moneda: cobro.moneda,
      created: false,
      checkoutUrl: cobro.proveedor === 'stripe' ? previo.checkout_url : null,
      cobro,
    };
  }

  // Insertar primero: solicitudes_cotizacion.pedido_id tiene FK a pedidos(id).
  const pedidoId = crypto.randomUUID();
  const { error: insertError } = await supabase.from('pedidos').insert(
    construirPedido({
      pedidoId,
      referencia: pedidoId,
      row,
      cobro,
      fichas,
      cliente,
      clienteId: await guardarCliente(),
      fiscal: opts.fiscal?.(pedidoId, cobro, fichas) ?? SIN_FACTURA,
    })
  );
  if (insertError) return errorInterno('crear pedido', insertError);

  const claim = await reclamarCotizacion(
    supabase,
    row,
    pedidoId,
    // Filas antiguas quedaban convertida al iniciar el pago: vuelven a enviada
    // hasta que haya un pago aprobado.
    row.estado === 'convertida' ? { estado: 'enviada' } : {},
    `Cliente inicio pago ${cobro.proveedor}. Pedido ${pedidoId.slice(0, 8)}.`
  );
  if (!claim.reclamada) {
    await retirarPedido(supabase, pedidoId, claim);
    if (claim.error) return errorInterno('reclamar cotizacion', claim.error);
    if (claim.yaPagada) return { ok: false, ...COTIZACION_YA_PAGADA };
    if (reintentos > 0) {
      const { data: actual } = await supabase
        .from('solicitudes_cotizacion')
        .select('*')
        .eq('id', row.id)
        .maybeSingle();
      const enlace = (actual as CotizacionOfertaRow | null)?.formalizacion_token_hash ?? null;
      if (actual && enlace !== (row.formalizacion_token_hash ?? null)) {
        return fallo(
          'OFERTA_SIN_REENVIAR',
          'Tu asesor comercial esta actualizando esta oferta. Usa el enlace del proximo correo.',
          409
        );
      }
      if (actual) {
        return await prepararPedidoCotizacion(
          supabase,
          actual as CotizacionOfertaRow,
          opts,
          reintentos - 1
        );
      }
    }
    return fallo('COTIZACION_YA_CONVERTIDA', 'Esta cotizacion ya fue formalizada', 409);
  }

  if (previo && decision.accion === 'crear' && decision.cerrarPrevio) {
    await cerrarIntentoSustituido(supabase, previo.id, decision.cerrarPrevio, {
      id: pedidoId,
      estado: 'pendiente',
    });
  }
  return {
    ok: true,
    pedidoId,
    total: cobro.total,
    moneda: cobro.moneda,
    created: true,
    checkoutUrl: null,
    cobro,
  };
}

/**
 * Pedido para un cobro que ya llegó firmado con el número IME-Q-… (PR #203).
 * El dinero está recibido: no se aplican las reglas que sirven para negar un
 * cobro nuevo, solo se deja el pago enlazado a un pedido propio. Si la cotización
 * ya se cobró con otro, confirmarPagoPedido lo detecta como posible doble pago.
 */
export async function recuperarPedidoDeCotizacion(
  supabase: SupabaseLike,
  row: CotizacionOfertaRow,
  referencia: string
): Promise<{ ok: true; pedidoId: string } | { ok: false; code: string; temporal: boolean }> {
  const negar = (code: string) => ({ ok: false as const, code, temporal: false });
  const fallar = (error: { message?: string }) => {
    console.error('cotizacion-pedido: recuperar cobro', error.message);
    return { ok: false as const, code: 'ERROR_TEMPORAL', temporal: true };
  };
  const todas = parseLineasOferta(row.productos);
  if (todas.length === 0) return negar('OFERTA_INCOMPLETA');
  const { conPrecio: lineas, noIncluidas } = separarLineasPendientes(todas);
  const { fichas, error: fichasError } = await fichasDeLineas(supabase, row);
  if (fichasError) return fallar(fichasError);
  const desglose: DesgloseCotizacion = await desgloseDeLineas(supabase, lineas, {
    impuestosIncluidos: row.impuestos_incluidos === true,
    moneda: 'COP',
  });
  const total =
    [Number(row.precio_total_ofertado), desglose.total, calcularTotalOfertado(lineas)].find(
      n => Number.isFinite(n) && n > 0
    ) ?? 0;
  if (!(total > 0)) return negar('TOTAL_INVALIDO');
  const cliente = clienteDeCotizacion(row);
  if (!cliente.email.includes('@')) return negar('SIN_EMAIL');

  const pedidoId = crypto.randomUUID();
  const { error } = await supabase.from('pedidos').insert(
    construirPedido({
      pedidoId,
      referencia,
      row,
      cobro: {
        lineas,
        noIncluidas,
        desglose,
        total: roundMoney(total),
        moneda: 'COP',
        mercado: row.mercado === 'INTL' ? 'INTL' : 'CO',
        proveedor: 'wompi',
      },
      fichas,
      cliente,
      clienteId: await upsertClienteCotizacion(supabase, cliente),
      fiscal: SIN_FACTURA,
    })
  );
  if (!error) return { ok: true, pedidoId };
  if (error.code === '23505') {
    // Carrera: otro reenvío insertó el pedido con la misma referencia.
    const { data } = await supabase
      .from('pedidos')
      .select('id')
      .eq('referencia_pasarela', referencia)
      .maybeSingle();
    if (data?.id) return { ok: true, pedidoId: String(data.id) };
  }
  return fallar(error);
}

/**
 * Resuelve una cotización formalizable por número de presupuesto (IME-Q-…).
 * Usado solo como recuperación de webhooks firmados con el bug pre-fix.
 */
export async function buscarCotizacionPorNumero(
  supabase: SupabaseLike,
  numero: string
): Promise<{ row: CotizacionOfertaRow | null; error: { message?: string } | null }> {
  const n = numero.trim();
  if (!n) return { row: null, error: null };
  const { data, error } = await supabase
    .from('solicitudes_cotizacion')
    .select('*')
    .eq('numero', n)
    .in('estado', ['enviada', 'respondida', 'convertida'])
    .maybeSingle();
  return { row: (data as CotizacionOfertaRow | null) ?? null, error };
}
