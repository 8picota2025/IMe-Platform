/**
 * API ROST de I-ME (i-me.com.co).
 *
 * Expone SOLO lo que ya se ve en la web: catalogo, ficha de producto,
 * solicitud de cotizacion y estado de registro INVIMA.
 *
 * Lista blanca de columnas. Nunca se leen ni se devuelven: precio_costo,
 * precio base, margenes, proveedor, RFR, stock numerico, clientes internos,
 * pipeline comercial ni secretos.
 *
 * NO desplegar hasta OK literal de Shoky. Esta funcion no esta cableada
 * en produccion por el solo hecho de existir en el repositorio.
 */

import { createClient } from 'npm:@supabase/supabase-js@2.108.0';
import { DESTINATARIOS_INTERNOS, enviarEmailPlantilla, escapeHtml } from '../_shared/email.ts';
import { resolvePrecioPublico } from '../_shared/precio-publico.ts';

const env = Deno.env.toObject();
const db = createClient(env.SUPABASE_URL ?? '', env.SUPABASE_SERVICE_ROLE_KEY ?? '', {
  auth: { persistSession: false, autoRefreshToken: false },
});

const SITIO = 'https://i-me.com.co';
const LIMITE_HORA = 100;
const MAX_BODY = 16 * 1024;

/**
 * Columnas que la web ya muestra. Sin precio_costo, sin proveedor,
 * sin stock numerico, sin titular interno ni fuente de verificacion.
 */
const COLS =
  'id,slug,sku,nombre_es,nombre_en,descripcion_corta_es,descripcion_corta_en,imagen_principal,ficha_pdf,fulfillment_mode,stock_estado,disponible,precio_regular,precio_oferta,oferta_inicio,oferta_fin,invima_estado,invima_rs,invima_vigencia,familias(slug)';

const CAMPOS_PROHIBIDOS = [
  'precio_costo',
  'precio_base',
  'margen',
  'proveedor',
  'proveedor_id',
  'costo',
  'rfq',
  'stock_cantidad',
  'cliente_interno',
  'pipeline',
  'service_role',
  'api_key',
];

type Fila = Record<string, unknown>;

const json = (status: number, body: unknown, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...extra,
    },
  });

function ipDe(req: Request): string {
  const xff = req.headers.get('x-forwarded-for') ?? '';
  const primera = xff.split(',')[0]?.trim();
  return primera || req.headers.get('cf-connecting-ip') || 'desconocida';
}

async function hashIp(ip: string): Promise<string> {
  const data = new TextEncoder().encode(`api-publica:${ip}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

/** 100 solicitudes por hora y por IP. Falla cerrado: si el limite no se puede comprobar, no atiende. */
async function dentroDelLimite(ip: string): Promise<boolean> {
  const hash = await hashIp(ip);
  const { data, error } = await db.rpc('consume_api_publica_rate_limit', {
    p_clave: `apipub:ip:${hash}`,
    p_ventana_seg: 3600,
    p_maximo: LIMITE_HORA,
  });
  if (error) {
    console.error('api-publica: rate limit', error.message);
    return false;
  }
  return data === true;
}

function texto(v: unknown): string | null {
  return typeof v === 'string' && v.trim() ? v.trim() : null;
}

function disponibilidad(row: Fila): string {
  if (row.disponible === false) return 'unavailable';
  const estado = String(row.stock_estado ?? 'instock');
  if (estado === 'outofstock') return 'out_of_stock';
  if (estado === 'onbackorder') return 'on_backorder';
  if (estado === 'instock') return 'in_stock';
  return 'unavailable';
}

function modoCompra(row: Fila): string {
  const modo = String(row.fulfillment_mode ?? 'cotizacion');
  if (modo === 'compra') return 'online_purchase';
  if (modo === 'atencion') return 'personalized_attention';
  return 'quote_required';
}

/** Ficha pública. El precio, si sale, es el de la web (IVA incluido), nunca el de proveedor. */
function aPublico(row: Fila) {
  const familia = row.familias as { slug?: string } | null;
  const slug = String(row.slug);
  const ficha: Record<string, unknown> = {
    id: String(row.id),
    slug,
    sku: texto(row.sku),
    nombre: String(row.nombre_es ?? slug),
    nombre_en: texto(row.nombre_en),
    descripcion: texto(row.descripcion_corta_es),
    descripcion_en: texto(row.descripcion_corta_en),
    familia: familia?.slug ?? null,
    modo_compra: modoCompra(row),
    precio_publico_cop: resolvePrecioPublico(row),
    disponibilidad: disponibilidad(row),
    imagen_url: texto(row.imagen_principal),
    url: `${SITIO}/es/productos/${slug}/`,
    tiene_ficha: Boolean(texto(row.ficha_pdf)),
    invima: {
      estado: texto(row.invima_estado) ?? 'pendiente',
      registro: texto(row.invima_rs),
      vigencia: texto(row.invima_vigencia),
    },
  };
  for (const campo of CAMPOS_PROHIBIDOS) {
    if (campo in ficha) delete ficha[campo];
  }
  return ficha;
}

function assertSinDatosInternos(body: unknown): void {
  const plano = JSON.stringify(body);
  for (const campo of CAMPOS_PROHIBIDOS) {
    if (plano.includes(`"${campo}"`)) {
      throw new Error(`respuesta con campo prohibido: ${campo}`);
    }
  }
}

async function catalogo(url: URL) {
  const limite = Math.min(50, Math.max(1, Number(url.searchParams.get('limit') ?? 20) || 20));
  const offset = Math.min(5000, Math.max(0, Number(url.searchParams.get('offset') ?? 0) || 0));
  const familia = texto(url.searchParams.get('familia'));
  const cols = familia ? COLS.replace('familias(slug)', 'familias!inner(slug)') : COLS;
  let query = db
    .from('productos')
    .select(cols, { count: 'exact' })
    .eq('activo', true)
    .order('orden', { ascending: true })
    .order('slug', { ascending: true })
    .range(offset, offset + limite - 1);
  if (familia) query = query.eq('familias.slug', familia);
  const { data, error, count } = await query;
  if (error) {
    console.error('api-publica: catalogo', error.message);
    return json(500, { ok: false, code: 'INTERNAL', error: 'No se pudo leer el catalogo.' });
  }
  const productos = ((data ?? []) as Fila[]).map(aPublico);
  const body = { ok: true, productos, total: count ?? null, limit, offset };
  assertSinDatosInternos(body);
  return json(200, body);
}

async function producto(id: string) {
  const limpio = id.trim().slice(0, 160);
  if (!limpio) return json(400, { ok: false, code: 'INVALID_ARGUMENT', error: 'Falta el identificador.' });
  const esUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(limpio);
  let query = db.from('productos').select(COLS).eq('activo', true);
  query = esUuid ? query.eq('id', limpio) : query.eq('slug', limpio);
  const { data, error } = await query.maybeSingle();
  if (error) {
    console.error('api-publica: producto', error.message);
    return json(500, { ok: false, code: 'INTERNAL', error: 'No se pudo leer el producto.' });
  }
  if (!data) return json(404, { ok: false, code: 'NOT_FOUND', error: 'Producto no encontrado.' });
  const body = { ok: true, producto: aPublico(data as Fila) };
  assertSinDatosInternos(body);
  return json(200, body);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function solicitud(req: Request) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return json(400, { ok: false, code: 'INVALID_ARGUMENT', error: 'JSON invalido.' });
  }
  const body = (raw ?? {}) as Record<string, unknown>;
  const nombre = texto(body.nombre)?.slice(0, 160) ?? '';
  const email = texto(body.email)?.slice(0, 200) ?? '';
  const telefono = texto(body.telefono)?.slice(0, 40) ?? '';
  const mensaje = texto(body.mensaje)?.slice(0, 2000) ?? '';
  const productos = Array.isArray(body.productos)
    ? body.productos
        .map(p => (typeof p === 'string' ? p.trim() : ''))
        .filter(Boolean)
        .slice(0, 20)
    : [];
  if (body.consentimiento_datos !== true) {
    return json(400, {
      ok: false,
      code: 'INVALID_ARGUMENT',
      field: 'consentimiento_datos',
      error: 'Se requiere el consentimiento de tratamiento de datos (Ley 1581 de 2012).',
    });
  }
  if (nombre.length < 2 || !EMAIL_RE.test(email) || telefono.length < 7)  {
    return json(400, {
      ok: false,
      code: 'INVALID_ARGUMENT',
      error: 'nombre, email y telefono son obligatorios.',
    });
  }
  const { data, error } = await db
    .from('solicitudes_cotizacion')
    .insert({
      tipo_solicitud: 'cotizacion',
      origen: 'api_publica',
      campaign: 'api_publica',
      nombre,
      email,
      telefono,
      mensaje: mensaje || null,
      productos: productos.map(slug => ({ slug, cantidad: 1, moneda: 'COP' })),
      consentimiento_datos: true,
      consentimiento_timestamp: new Date().toISOString(),
      locale: 'es',
      mercado: 'CO',
      moneda: 'COP',
      metadata: { canal: 'api_publica' },
    })
    .select('id')
    .single();
  if (error || !data) {
    console.error('api-publica: solicitud', error?.message ?? 'sin id');
    return json(500, { ok: false, code: 'INTERNAL', error: 'No se pudo registrar la solicitud.' });
  }
  const id = String((data as Fila).id);
  const aviso = await enviarEmailPlantilla(
    db,
    'cotizacion_interna',
    DESTINATARIOS_INTERNOS,
    {
      referencia: escapeHtml(id),
      cliente_nombre: escapeHtml(nombre),
      cliente_email: escapeHtml(email),
      empresa: '—',
      telefono: escapeHtml(telefono),
      mensaje: `[Cotización vía API pública] ${escapeHtml(mensaje)}`.replace(/\n/g, '<br>'),
      items_html: productos.length
        ? productos.map(s => `<li>${escapeHtml(s))}</li>`).join('')
        : '<li>(sin productos específicos)</li>',
      total: 'Por validar',
      moneda: 'COP',
      fecha: new Date().toLocaleString('es-CO', { timeZone: 'America/Bogota' }),
    },
    id,
    [],
    { idempotencyKey: `api-publica:${id}` }
  );
  if (!aviso.ok) console.error('api-publica: aviso a ventas', aviso.detalle ?? 'fallo');
  return json(201, {
    ok: true,
    solicitud_id: id,
    estado: 'recibida',
    ventas_notificadas: aviso.ok,
    mensaje: 'Solicitud registrada. I-ME la revisa y responde con una cotización formal.',
  });
}

/** Estado INVIMA ya verificado y publicado. No consulta el portal de INVIMA ni inventa un registro. */
async function invima(registro: string) {
  const rs = decodeURIComponent(registro).trim().slice(0, 80);
  if (rs.length < 3) {
    return json(400, { ok: false, code: 'INVALID_ARGUMENT', error: 'Registro demasiado corto.' });
  }
  const { data, error } = await db
    .from('productos')
    .select('slug,nombre_es,invima_estado,invima_rs,invima_vigencia')
    .eq('activo', true)
    .eq('invima_rs', rs)
    .limit(5);
  if (error) {
    console.error('api-publica: invima', error.message);
    return json(500, { ok: false, code: 'INTERNAL', error: 'No se pudo consultar el registro.' });
  }
  const filas = (data ?? []) as Fila[];
  if (!filas.length) {
    return json(404, {
      ok: false,
      code: 'NOT_FOUND',
      error: 'I-ME no tiene un producto publicado con ese número de registro. Esto no afirma ni niega que el registro exista ante INVIMA.',
    });
  }
  const estados = filas.map(f => texto(f.invima_estado) ?? 'pendiente');
  const todosSinRegistro = estados.every(e => e === 'sin_registro');
  const body = {
    ok: true,
    registro: rs,
    productos: filas.map((f, i) => ({
      slug: String(f.slug),
      nombre: String(f.nombre_es ?? f.slug),
      estado: estados[i],
      vigencia: texto(f.invima_vigencia),
      url: `${SITIO}/es/productos/${f.slug}/`,
    })),
    nota: todosSinRegistro
      ? 'I-ME no tiene un producto publicado con este número y registro vigente. El estado «sin_registro» es lo ya publicado en la web; no afirma ni niega que el registro exista ante INVIMA.'
      : 'Estado ya verificado por IMvima y publicado en la web. No es una consulta en línea al portal de INVIMA.',
  };
  assertSinDatosInternos(body);
  return json(200, body);
}

Deno.serve(async req => {
  const url = new URL(req.url);
  const ruta = url.pathname.replace(/\/+$/, '') || '/';
  if (req.method === 'GET' && (ruta.endsWith('/health') || ruta === '/health')) {
    return json(200, { ok: true, servicio: 'api-publica', version: '0.1.0' });
  }
  if (req.method === 'GET' && (ruta.endsWith('/docs') || ruta.endsWith('/openapi.json'))) {
    return json(200, {
      ok: true,
      openapi: '3.0.3',
      spec: 'docs/api-publica.openapi.yaml',
      guia: 'docs/api-publica.md',
    });
  }
  const largo = Number(req.headers.get('content-length') ?? 0);
  if (largo > MAX_BODY) return json(413, { ok: false, code: 'PAYLOAD_TOO_LARGE', error: 'Cuerpo demasiado grande.' });
  if (!(await dentroDelLimite(ipDe(req)))) {
    return json(429, { ok: false, code: 'RATE_LIMITED', error: 'Máximo 100 solicitudes por hora.' }, {
      'retry-after': '3600',
    });
  }
  try {
    if (req.method === 'GET' && ruta.endsWith('/catalog')) return await catalogo(url);
    const productoMatch = ruta.match(/\/product\/([^/]+)$/);
    if (req.method === 'GET' && productoMatch) return await producto(decodeURIComponent(productoMatch[1]));
    if (req.method === 'POST' && ruta.endsWith('/quote-request')) return await solicitud(req);
    const invimaMatch = ruta.match(/\/invima\/status\/([^/]+)$/);
    if (req.method === 'GET' && invimaMatch) return await invima(invimaMatch[1]);
    return json(404, { ok: false, code: 'NOT_FOUND', error: 'Ruta no existe.' });
  } catch (e) {
    console.error('api-publica', e instanceof Error ? e.message : 'error');
    return json(500, { ok: false, code: 'INTERNAL', error: 'Error interno.' });
  }
});
