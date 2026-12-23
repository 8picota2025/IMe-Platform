/**
 * Admin: convierte cotización ofertada en pedido pendiente + checkout URL.
 * Precios = los de la cotización (locked). Sin FE por defecto.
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
import { getGatewayByProvider } from '../_shared/payment-gateway.ts';
import {
  splitNombreApellido,
  type CotizacionOfertaRow,
} from '../../../src/lib/cotizacion-oferta.ts';
import {
  calcularCobroCotizacion,
  itemsCheckoutExactos,
  mensajeRechazoParaAsesor,
  registroNoIncluidas,
} from '../../../src/lib/cotizacion-cobro.ts';
import { ofertaCambioTrasEnvio } from '../../../src/lib/oferta-huella.ts';
import { admitePreciosPendientes } from '../../../src/lib/politica-precios-pendientes.ts';
import {
  COTIZACION_YA_PAGADA,
  fichasDeLineas,
  RECLAMO_SIN_COMPROBAR,
  reclamarCotizacion,
  retirarPedido,
} from '../_shared/cotizacion-pedido.ts';
import { liquidarSiYaSePago } from '../_shared/pago-confirmado.ts';

const ROLES = new Set(['owner', 'admin', 'ventas']);

interface Body {
  cotizacion_id?: string;
  locale?: string;
}

Deno.serve(async req => {
  const origin = req.headers.get('origin');
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;
  if (req.method !== 'POST') return badRequest('Metodo no soportado', origin);

  const supabase = getServerSupabase();
  const auth = await requireAdmin(supabase, req.headers.get('authorization'), ROLES);
  if (!auth.ok) return unauthorized(origin);

  const body = (await req.json().catch(() => ({}))) as Body;
  const id = (body.cotizacion_id ?? '').trim();
  if (!id) return badRequest('cotizacion_id requerido', origin);

  const { data, error } = await supabase
    .from('solicitudes_cotizacion')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) return internalError(error.message, origin);
  if (!data) return notFound(origin);

  const row = data as CotizacionOfertaRow & {
    notas_internas?: string | null;
    telefono?: string | null;
    cliente_id?: string | null;
    lead_comercial_id?: string | null;
    campaign?: string | null;
    landing_path?: string | null;
    referrer?: string | null;
    analytics_session_id?: string | null;
    utm_source?: string | null;
    utm_medium?: string | null;
    utm_campaign?: string | null;
    utm_content?: string | null;
    utm_term?: string | null;
  };

  const pagada = await liquidarSiYaSePago(supabase, id);
  if (!pagada.ok) return internalError(pagada.error, origin);
  if (pagada.pedidoId) {
    return errorResponse(
      {
        code: COTIZACION_YA_PAGADA.code,
        message: `Esta cotizacion ya tiene un pedido pagado (${pagada.pedidoId.slice(0, 8)}).`,
      },
      409,
      origin
    );
  }

  if (row.pedido_id || row.estado === 'convertida') {
    if (row.pedido_id) {
      const { data: pedido } = await supabase
        .from('pedidos')
        .select('id, checkout_url, estado')
        .eq('id', row.pedido_id)
        .maybeSingle();
      const p = pedido as { id: string; checkout_url?: string | null; estado?: string } | null;
      // Solo si aun se puede pagar: el enlace de un pedido pagado o cerrado no sirve.
      if (p?.checkout_url && p.estado === 'pendiente') {
        return new Response(
          JSON.stringify({
            ok: true,
            pedido_id: p.id,
            checkout_url: p.checkout_url,
            already_converted: true,
          }),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
          }
        );
      }
      if (p?.estado === 'cancelado') {
        return errorResponse(
          {
            code: 'COTIZACION_YA_CONVERTIDA',
            message:
              'El pedido de esta cotizacion esta cancelado. Crea una revision de la cotizacion para generar uno nuevo.',
          },
          409,
          origin
        );
      }
    }
    return errorResponse(
      { code: 'COTIZACION_YA_CONVERTIDA', message: 'La cotizacion ya fue convertida' },
      409,
      origin
    );
  }

  const email = String(row.email ?? '')
    .trim()
    .toLowerCase();
  const telefono = String(row.telefono ?? '').trim();
  if (!email.includes('@') || !telefono) {
    return errorResponse(
      {
        code: 'DATOS_CLIENTE_INCOMPLETOS',
        message: 'Email y telefono requeridos en la cotizacion',
      },
      422,
      origin
    );
  }

  const { nombre, apellido } = splitNombreApellido(String(row.nombre ?? 'Cliente'));
  const locale = body.locale === 'en' || row.locale === 'en' ? 'en' : 'es';
  if (await ofertaCambioTrasEnvio(row)) {
    return errorResponse(
      {
        code: 'OFERTA_SIN_REENVIAR',
        message:
          'La oferta cambio despues del ultimo envio al cliente. Reenviala antes de convertirla.',
      },
      409,
      origin
    );
  }
  const { fichas, error: fichasError } = await fichasDeLineas(supabase, row);
  if (fichasError) return internalError(fichasError.message ?? 'productos', origin);
  const cobro = calcularCobroCotizacion(row, fichas, {
    permitirPreciosPendientes: admitePreciosPendientes(),
  });
  if (!cobro.ok) {
    return errorResponse(
      { code: cobro.code, message: mensajeRechazoParaAsesor(cobro, String(row.moneda ?? 'COP')) },
      422,
      origin
    );
  }
  // Moneda, mercado y pasarela salen de la oferta, no de quien convierte.
  const { lineas, total, moneda, mercado } = cobro;

  const slugs = lineas.map(l => l.slug);
  const { data: productos, error: prodErr } = await supabase
    .from('productos')
    .select('id, slug, nombre_es, nombre_en, activo, disponible, stock, familia_id, moneda')
    .in('slug', slugs);
  if (prodErr) return internalError(prodErr.message, origin);

  const porSlug = new Map(
    ((productos ?? []) as Array<Record<string, unknown>>).map(p => [String(p.slug), p])
  );

  const itemsSnapshot: Array<Record<string, unknown>> = [];

  for (const linea of lineas) {
    const producto = porSlug.get(linea.slug);
    if (!producto || producto.activo === false) {
      return errorResponse(
        { code: 'PRODUCTO_NO_DISPONIBLE', message: `Producto no disponible: ${linea.slug}` },
        400,
        origin
      );
    }
    if (producto.disponible === false) {
      return errorResponse(
        {
          code: 'PRODUCTO_NO_DISPONIBLE_TEMPORAL',
          message: `Producto temporalmente no disponible: ${linea.slug}`,
        },
        422,
        origin
      );
    }
    const nombreProducto =
      locale === 'en' && producto.nombre_en
        ? String(producto.nombre_en)
        : String(producto.nombre_es ?? linea.nombre);
    itemsSnapshot.push({
      producto_id: producto.id,
      slug: linea.slug,
      familia_id: producto.familia_id ?? null,
      nombre: nombreProducto,
      cantidad: linea.cantidad,
      precio_unitario: linea.precio_unitario,
      moneda,
      precio_locked_cotizacion: true,
    });
  }

  const pedidoId = crypto.randomUUID();

  const { data: clienteRow } = await supabase
    .from('clientes')
    .upsert(
      {
        email,
        nombre,
        apellido,
        telefono,
        institucion: row.empresa ?? null,
        tipo_cliente: row.empresa ? 'b2b' : 'b2c',
        consentimiento_datos: true,
        consentimiento_timestamp: new Date().toISOString(),
      },
      { onConflict: 'email' }
    )
    .select('id')
    .single();

  const clienteId = (clienteRow as { id?: string } | null)?.id ?? null;

  const { error: insertError } = await supabase.from('pedidos').insert({
    id: pedidoId,
    cliente_id: clienteId,
    solicitud_cotizacion_id: id,
    lead_comercial_id: row.lead_comercial_id ?? null,
    cliente: {
      nombre,
      apellido,
      email,
      telefono,
      institucion: row.empresa ?? null,
    },
    items: itemsSnapshot,
    subtotal: total,
    envio_total: 0,
    total,
    moneda,
    mercado,
    proveedor_pago: cobro.proveedor,
    estado: 'pendiente',
    referencia_pasarela: pedidoId,
    facturacion_electronica_solicitada: false,
    facturacion_electronica_estado: 'no_solicitada',
    consentimiento_datos: true,
    consentimiento_timestamp: new Date().toISOString(),
    metadata: {
      solicitud_cotizacion_id: id,
      lead_comercial_id: row.lead_comercial_id ?? null,
      origen: 'cotizacion_convertida',
      precios_locked: true,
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
    },
  });

  if (insertError) return internalError(`error creando pedido: ${insertError.message}`, origin);

  // Stripe cobra la suma de los items: deben llevar el IVA de la oferta.
  const resultado = await getGatewayByProvider(cobro.proveedor).crearCheckout({
    items: itemsCheckoutExactos(cobro).map(item => ({
      producto_id: String(porSlug.get(item.slug)?.id ?? item.slug),
      nombre: item.nombre,
      cantidad: item.cantidad,
      precio_unitario: item.precio_unitario,
      moneda,
    })),
    cliente: {
      nombre,
      apellido,
      email,
      telefono,
      ...(row.empresa ? { institucion: String(row.empresa) } : {}),
    },
    mercado,
    locale,
    referencia: pedidoId,
    total,
    moneda,
  });

  if (!resultado.ok) {
    await supabase
      .from('pedidos')
      .update({ estado: 'error_verificacion', metadata: { error: resultado.error } })
      .eq('id', pedidoId);
    return errorResponse(
      {
        code: 'GATEWAY_ERROR',
        message: 'No se pudo crear el checkout',
        details: resultado.error,
      },
      502,
      origin
    );
  }

  await supabase
    .from('pedidos')
    .update({ checkout_url: resultado.checkout_url ?? null })
    .eq('id', pedidoId);

  // Condicional: si el cliente inicio un pago o alguien la convirtio mientras
  // tanto, este pedido se retira.
  const claim = await reclamarCotizacion(
    supabase,
    row,
    pedidoId,
    { estado: 'convertida' },
    `Convertida a pedido ${pedidoId.slice(0, 8)}.`
  );
  if (!claim.reclamada) {
    await retirarPedido(supabase, pedidoId, claim);
    if (claim.error || claim.yaPagada) {
      if (claim.error) console.error('convertir: reclamar cotizacion', claim.error.message);
      const { code, message, status } = claim.error ? RECLAMO_SIN_COMPROBAR : COTIZACION_YA_PAGADA;
      return errorResponse({ code, message }, status, origin);
    }
    return errorResponse(
      { code: 'COTIZACION_YA_CONVERTIDA', message: 'La cotizacion ya fue convertida' },
      409,
      origin
    );
  }

  return new Response(
    JSON.stringify({
      ok: true,
      pedido_id: pedidoId,
      checkout_url: resultado.checkout_url,
      total,
      moneda,
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
    }
  );
});
