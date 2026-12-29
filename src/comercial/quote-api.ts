/**
 * CRUD cotizaciones en `/comercial`.
 * Writes van por PostgREST (mismo RLS ventas que `/admin`).
 * Edge `comercial-cotizacion` solo para PDF cuando esté desplegada.
 */
import { validarContactoClienteBorrador } from '../lib/contacto-cliente';
import { resolverIdiomaCotizacion } from '../lib/idioma-cotizacion';
import { totalPagarCotizacion } from '../lib/cotizacion-iva';
import {
  normalizarMonedaOferta,
  ofertaCompleta,
  parseLineasOferta,
  quoteEditable,
  sanitizarLineasComercial,
  type CotizacionLineaOferta,
} from '../lib/cotizacion-oferta';
import {
  estadosDeBandeja,
  proyectarGuardadoCotizacion,
  resolverFiltroArchivo,
} from '../lib/cotizacion-estado';
import { draftQuoteAnnex } from '../lib/quote-pdf-annex';
import { bancoLineasCotizacion } from '../lib/transferencia-bancaria';
import {
  cuentaRecaudoValida,
  lineasMedioPagoCotizacion,
  normalizarCondicionPago,
  normalizarCuentaRecaudo,
} from '../lib/cotizacion-recaudo';
import {
  callEdgeFunction,
  ensureAuthSession,
  supabase,
  state,
  type EdgeFunctionResult,
} from './shared';

export interface QuotePublic {
  id: string;
  numero: string | null;
  estado: string;
  nombre: string;
  empresa: string | null;
  email: string;
  telefono: string;
  moneda: 'COP' | 'USD';
  validez_hasta: string | null;
  condiciones: string;
  productos: CotizacionLineaOferta[];
  precio_total_ofertado: number;
  updated_at: string | null;
  created_at: string | null;
  pdf_storage_path: string | null;
  pdf_revision: number;
  send_error: string | null;
  crm_sync_status: string | null;
  created_by: string | null;
  created_by_nombre: string | null;
  pedido_id: string | null;
  /** "Precios incluyen IVA" (null = sin declarar). */
  impuestos_incluidos: boolean | null;
  /** Cuenta de recaudo. Null conserva Bancolombia Ahorros COP. */
  cuenta_recaudo: string | null;
  /** Condición de pago. Null conserva Contado en el PDF en español. */
  condicion_pago: string | null;
  nit: string | null;
  ciudad: string | null;
  pais: string | null;
  direccion: string | null;
  idioma: 'es' | 'es-en';
  condiciones_en: string | null;
  /** Nota corta visible en el cuerpo del correo al cliente. */
  nota_correo: string | null;
  incompleta: boolean;
  origen: 'pwa' | 'web';
  editable: boolean;
  archived_at: string | null;
  archived_by: string | null;
  archived_reason: string | null;
  archivada: boolean;
}
import { searchCatalogProducts, type CatalogProductHit } from '../lib/catalog-search';

export type ProductHit = CatalogProductHit;

export interface QuoteListResult {
  quotes: QuotePublic[];
  total: number;
  page: number;
  pageSize: number;
}

export interface QuoteSaveInput {
  id?: string;
  updated_at?: string | null;
  nombre: string;
  empresa: string;
  email: string;
  telefono: string;
  moneda: 'COP' | 'USD';
  validez_hasta: string | null;
  condiciones: string;
  productos: CotizacionLineaOferta[];
  impuestos_incluidos?: boolean;
  cuenta_recaudo?: string | null;
  condicion_pago?: string | null;
  nit?: string;
  ciudad?: string;
  pais?: string;
  direccion?: string;
  idioma?: 'es' | 'es-en';
  condiciones_en?: string;
  nota_correo?: string | null;
}

/** Columnas presentes en prod actual (OpenAPI). */
const DETAIL_CORE =
  'id,estado,nombre,empresa,email,telefono,moneda,mercado,validez_hasta,condiciones,productos,precio_total_ofertado,created_at,metadata,crm_sync_status,locale,pedido_id,campaign,landing_path,origen,tipo_solicitud,impuestos_incluidos';

/** Extras de migración PDF/numeración — se intentan si existen. */
const DETAIL_RICH =
  'id,numero,estado,nombre,empresa,email,telefono,moneda,mercado,validez_hasta,condiciones,productos,precio_total_ofertado,updated_at,created_at,pdf_storage_path,pdf_revision,send_error,metadata,crm_sync_status,created_by,locale,pedido_id,campaign,landing_path,origen,tipo_solicitud,impuestos_incluidos,archived_at,archived_by,archived_reason';

/** Recaudo y condición de pago. Si la migración no está aplicada, se reintenta sin ellas. */
const DETAIL_PAGO = `${DETAIL_RICH},condicion_pago,cuenta_recaudo,nit,direccion_facturacion,direccion_envio,ciudad,pais,idioma,condiciones_en,nota_correo`;

function missingSchema(message?: string | null, code?: string | null): boolean {
  if (code && /^(PGRST204|42703|42883)$/i.test(code)) return true;
  return /column .* does not exist|could not find the .* column|schema cache|42703|42883|PGRST204/i.test(
    message ?? ''
  );
}

function missingColumnName(message?: string | null): string | null {
  const m =
    message?.match(/Could not find the '([^']+)' column/i) ||
    message?.match(/column [^.]+\\.([a-z0-9_]+) does not exist/i) ||
    message?.match(/column "([^"]+)" does not exist/i);
  return m?.[1] ?? null;
}

function stripUnknownColumn<T extends Record<string, unknown>>(row: T, message?: string | null): T {
  const col = missingColumnName(message);
  if (!col || !(col in row)) {
    const {
      created_by: _c,
      numero: _n,
      updated_at: _u,
      pdf_storage_path: _p,
      pdf_revision: _r,
      send_error: _s,
      ...rest
    } = row as T & Record<string, unknown>;
    return rest as T;
  }
  const next = { ...row };
  delete next[col];
  return next;
}

function asRow(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

export function mapQuoteRow(raw: unknown, createdByNombre?: string | null): QuotePublic {
  const row = asRow(raw);
  const metadata =
    row.metadata && typeof row.metadata === 'object' && !Array.isArray(row.metadata)
      ? (row.metadata as Record<string, unknown>)
      : {};
  const lineas = parseLineasOferta(row.productos);
  const check = ofertaCompleta(lineas, String(row.condiciones ?? ''));
  const moneda = normalizarMonedaOferta(row.moneda);
  const createdBy = typeof row.created_by === 'string' ? row.created_by : null;
  const campaign = String(row.campaign ?? '');
  const landing = String(row.landing_path ?? '');
  const pwa = Boolean(createdBy) || campaign.startsWith('pwa') || landing.startsWith('/comercial');
  return {
    id: String(row.id ?? ''),
    numero:
      typeof row.numero === 'string' && row.numero
        ? row.numero
        : typeof metadata.numero_presupuesto === 'string'
          ? metadata.numero_presupuesto
          : null,
    estado: String(row.estado ?? 'nueva'),
    nombre: String(row.nombre ?? ''),
    empresa: typeof row.empresa === 'string' ? row.empresa : null,
    email: String(row.email ?? ''),
    telefono: String(row.telefono ?? ''),
    moneda,
    validez_hasta: typeof row.validez_hasta === 'string' ? row.validez_hasta : null,
    condiciones: String(row.condiciones ?? ''),
    productos: lineas,
    precio_total_ofertado: Number(
      row.precio_total_ofertado ??
        totalPagarCotizacion(lineas, {
          impuestosIncluidos: row.impuestos_incluidos === true,
          moneda,
        })
    ),
    updated_at:
      typeof row.updated_at === 'string'
        ? row.updated_at
        : typeof row.created_at === 'string'
          ? row.created_at
          : null,
    created_at: typeof row.created_at === 'string' ? row.created_at : null,
    pdf_storage_path:
      typeof row.pdf_storage_path === 'string'
        ? row.pdf_storage_path
        : typeof metadata.pdf_storage_path === 'string'
          ? metadata.pdf_storage_path
          : null,
    pdf_revision: Number(row.pdf_revision ?? metadata.pdf_revision ?? 0) || 0,
    send_error:
      typeof row.send_error === 'string'
        ? row.send_error
        : typeof metadata.quote_send_error === 'string'
          ? metadata.quote_send_error
          : null,
    crm_sync_status: typeof row.crm_sync_status === 'string' ? row.crm_sync_status : null,
    created_by: createdBy,
    created_by_nombre: createdByNombre ?? null,
    pedido_id: typeof row.pedido_id === 'string' ? row.pedido_id : null,
    impuestos_incluidos:
      typeof row.impuestos_incluidos === 'boolean' ? row.impuestos_incluidos : null,
    cuenta_recaudo: normalizarCuentaRecaudo(row.cuenta_recaudo),
    condicion_pago: normalizarCondicionPago(row.condicion_pago),
    nit: typeof row.nit === 'string' ? row.nit : null,
    ciudad: typeof row.ciudad === 'string' ? row.ciudad : null,
    pais: typeof row.pais === 'string' ? row.pais : null,
    direccion:
      typeof row.direccion_facturacion === 'string' && row.direccion_facturacion
        ? row.direccion_facturacion
        : typeof row.direccion_envio === 'string'
          ? row.direccion_envio
          : null,
    idioma: resolverIdiomaCotizacion({
      moneda,
      mercado: typeof row.mercado === 'string' ? row.mercado : null,
      locale: typeof row.locale === 'string' ? row.locale : null,
      idioma: typeof row.idioma === 'string' ? row.idioma : null,
      texto: `${String(row.condiciones ?? '')}\n${String(row.condiciones_en ?? '')}`,
    }),
    condiciones_en: typeof row.condiciones_en === 'string' ? row.condiciones_en : null,
    nota_correo: typeof row.nota_correo === 'string' ? row.nota_correo : null,
    incompleta: !check.ok,
    origen: pwa ? 'pwa' : 'web',
    editable: quoteEditable(String(row.estado ?? 'nueva')),
    archived_at: typeof row.archived_at === 'string' ? row.archived_at : null,
    archived_by: typeof row.archived_by === 'string' ? row.archived_by : null,
    archived_reason: typeof row.archived_reason === 'string' ? row.archived_reason : null,
    archivada: typeof row.archived_at === 'string' && row.archived_at.length > 0,
  };
}

function fail<T>(error: string, status = 0, code?: string): EdgeFunctionResult<T> {
  return code ? { data: null, error, status, code } : { data: null, error, status };
}

type QuoteRowError = { error: string; status: number };

function isQuoteRowError(value: Record<string, unknown> | QuoteRowError): value is QuoteRowError {
  return typeof value.error === 'string' && typeof value.status === 'number';
}

function ok<T>(data: T, status = 200): EdgeFunctionResult<T> {
  return { data, error: null, status };
}

export async function listQuotes(
  query: Record<string, string>
): Promise<EdgeFunctionResult<QuoteListResult>> {
  return listQuotesRest(query);
}

export async function getQuote(id: string): Promise<EdgeFunctionResult<{ quote: QuotePublic }>> {
  return getQuoteRest(id);
}

export async function saveQuote(
  input: QuoteSaveInput
): Promise<EdgeFunctionResult<{ quote: QuotePublic }>> {
  return saveQuoteRest(input);
}

export async function duplicarQuote(
  id: string
): Promise<EdgeFunctionResult<{ quote: QuotePublic }>> {
  return duplicarQuoteRest(id);
}

export async function deleteQuote(id: string): Promise<EdgeFunctionResult<{ ok: boolean }>> {
  return callEdgeFunction('comercial-cotizacion', {
    method: 'DELETE',
    query: { id },
  });
}

/** Cambia el estado comercial. No envía correo ni WhatsApp. */
export async function cambiarEstadoQuote(
  id: string,
  estado: string,
  motivo: string
): Promise<EdgeFunctionResult<{ ok: boolean; envio_cliente: false; quote?: QuotePublic }>> {
  return callEdgeFunction('comercial-cotizacion', {
    method: 'POST',
    query: { action: 'cambiar-estado', id },
    body: { estado, motivo },
  });
}

export async function archivarQuote(
  id: string,
  motivo: string
): Promise<EdgeFunctionResult<{ ok: boolean; envio_cliente: false }>> {
  return callEdgeFunction('comercial-cotizacion', {
    method: 'POST',
    query: { action: 'archivar', id },
    body: { motivo },
  });
}

export async function desarchivarQuote(
  id: string,
  motivo: string
): Promise<EdgeFunctionResult<{ ok: boolean; envio_cliente: false }>> {
  return callEdgeFunction('comercial-cotizacion', {
    method: 'POST',
    query: { action: 'desarchivar', id },
    body: { motivo },
  });
}

export async function validarQuoteCrm(
  id: string
): Promise<EdgeFunctionResult<{ ok: boolean; crm_sync_status?: string }>> {
  return callEdgeFunction('comercial-cotizacion', {
    method: 'POST',
    query: { action: 'validar-crm', id },
  });
}

type QuotePdfSnapshot = {
  numero?: string | null | undefined;
  nombre: string;
  empresa?: string | null | undefined;
  email: string;
  telefono: string;
  nit?: string | null;
  direccion?: string | null;
  ciudad?: string | null;
  pais?: string | null;
  condiciones: string;
  condiciones_en?: string | null;
  validez_hasta: string | null;
  moneda: 'COP' | 'USD';
  mercado?: string | null;
  locale?: string | null;
  idioma?: string | null;
  productos: CotizacionLineaOferta[];
  cuenta_recaudo?: string | null;
  condicion_pago?: string | null;
  impuestos_incluidos?: boolean | null;
};

async function loadQuoteAnnexes(lineas: CotizacionLineaOferta[]): Promise<
  Array<{
    slug: string;
    nombre: string;
    sku?: string | null;
    resumen: string;
    descripcion?: string;
    caracteristicas?: string[];
    url?: string | null;
    imageBytes?: Uint8Array | null;
  }>
> {
  if (!supabase) return [];
  const slugs = [...new Set(lineas.map(l => l.slug).filter(Boolean))];
  const site = (typeof location !== 'undefined' ? location.origin : 'https://i-me.com.co').replace(
    /\/$/,
    ''
  );

  const data = slugs.length
    ? (
        await supabase
          .from('productos')
          .select(
            'slug,sku,nombre_es,descripcion_corta_es,descripcion_larga_es,especificaciones,aplicaciones_es,imagen_principal'
          )
          .in('slug', slugs)
          .eq('activo', true)
      ).data
    : [];
  const bySlug = new Map(
    ((data ?? []) as Array<Record<string, unknown>>).map(row => [String(row.slug ?? ''), row])
  );

  const resolveImageUrl = (raw: unknown): string | null => {
    const src = String(raw ?? '').trim();
    if (!src) return null;
    if (/^https?:\/\//i.test(src)) return src;
    if (src.startsWith('/')) return `${site}${src}`;
    return `${site}/${src}`;
  };

  const candidatesFor = (url: string): string[] => {
    const out = [url];
    // pdf-lib solo JPEG/PNG — probar variantes si el catálogo sirve WebP/AVIF.
    if (/\.(webp|avif)(\?|$)/i.test(url)) {
      out.push(url.replace(/\.(webp|avif)(\?|$)/i, '.jpg$2'));
      out.push(url.replace(/\.(webp|avif)(\?|$)/i, '.png$2'));
      out.push(url.replace(/\.(webp|avif)(\?|$)/i, '.jpeg$2'));
    }
    return out;
  };

  const loadImage = async (url: string | null): Promise<Uint8Array | null> => {
    if (!url) return null;
    for (const candidate of candidatesFor(url)) {
      try {
        const res = await fetch(candidate);
        if (!res.ok) continue;
        const bytes = new Uint8Array(await res.arrayBuffer());
        if (bytes.byteLength < 32) continue;
        // Magic: JPEG FF D8 / PNG 89 50
        const isJpg = bytes[0] === 0xff && bytes[1] === 0xd8;
        const isPng = bytes[0] === 0x89 && bytes[1] === 0x50;
        if (isJpg || isPng) return bytes;
      } catch {
        /* try next */
      }
    }
    return null;
  };

  const out = [];
  for (const l of lineas) {
    const row = bySlug.get(l.slug);
    const draft = draftQuoteAnnex({
      linked: Boolean(row),
      nombreLinea: l.nombre,
      nombreProducto: row ? String(row.nombre_es ?? '') : null,
      descripcionLarga: row ? String(row.descripcion_larga_es ?? '') : null,
      descripcionCorta: row ? String(row.descripcion_corta_es ?? '') : null,
      especificaciones: row?.especificaciones,
      aplicaciones: row?.aplicaciones_es,
    });
    if (!draft) continue;
    const imageBytes = await loadImage(resolveImageUrl(row?.imagen_principal));
    out.push({
      slug: l.slug || String(row?.slug ?? ''),
      nombre: draft.nombre,
      sku: typeof row?.sku === 'string' ? row.sku : null,
      resumen: draft.resumen,
      descripcion: draft.descripcion,
      caracteristicas: draft.caracteristicas,
      url: l.slug ? `${site}/es/productos/${l.slug}/` : null,
      imageBytes,
    });
  }
  return out;
}

async function loadLogoBytes(): Promise<Uint8Array | null> {
  for (const path of ['/assets/img/logo-ime-pdf.png', '/assets/img/logo-ime.png']) {
    try {
      const res = await fetch(path);
      if (!res.ok) continue;
      return new Uint8Array(await res.arrayBuffer());
    } catch {
      /* try next */
    }
  }
  return null;
}

async function loadWhatsappIconBytes(): Promise<Uint8Array | null> {
  try {
    const res = await fetch('/assets/img/whatsapp-pdf.png');
    if (!res.ok) return null;
    return new Uint8Array(await res.arrayBuffer());
  } catch {
    return null;
  }
}

async function loadPoppinsFonts(): Promise<{
  regular: Uint8Array | null;
  bold: Uint8Array | null;
}> {
  const load = async (path: string) => {
    try {
      const res = await fetch(path);
      if (!res.ok) return null;
      return new Uint8Array(await res.arrayBuffer());
    } catch {
      return null;
    }
  };
  const [regular, bold] = await Promise.all([
    load('/fonts/Poppins-Regular.ttf'),
    load('/fonts/Poppins-Bold.ttf'),
  ]);
  return { regular, bold };
}

async function renderQuotePdfLocal(
  id: string,
  snapshot: QuotePdfSnapshot
): Promise<
  EdgeFunctionResult<{ pdf_base64: string; numero: string; wompi_error?: string | null }>
> {
  try {
    const { renderQuotePdf, bytesToBase64 } = await import('../lib/render-quote-pdf');
    const numero =
      snapshot.numero?.trim() ||
      (await ensureNumero(id)) ||
      `IME-Q-${new Date().getFullYear()}-${id.replace(/-/g, '').slice(0, 6).toUpperCase()}`;
    const lineas = sanitizarLineasComercial(snapshot.productos, snapshot.moneda);
    // Checkout Wompi se firma solo tras crear pedidos.id en formalizar (iniciar_pago_wompi).
    const [annexes, logoBytes, whatsappIconBytes, fonts] = await Promise.all([
      loadQuoteAnnexes(lineas),
      loadLogoBytes(),
      loadWhatsappIconBytes(),
      loadPoppinsFonts(),
    ]);
    const idiomaPdf = resolverIdiomaCotizacion({
      moneda: snapshot.moneda,
      mercado: snapshot.mercado,
      locale: snapshot.locale,
      idioma: snapshot.idioma,
      texto: `${snapshot.condiciones}\n${snapshot.condiciones_en ?? ''}`,
    });
    const bytes = await renderQuotePdf({
      numero,
      clienteNombre: snapshot.nombre,
      empresa: snapshot.empresa ?? null,
      email: snapshot.email,
      telefono: snapshot.telefono,
      nitCliente: snapshot.nit ?? null,
      direccionCliente: snapshot.direccion ?? null,
      ciudadCliente: snapshot.ciudad ?? null,
      paisCliente: snapshot.pais ?? null,
      condiciones: snapshot.condiciones,
      condicionesEn: snapshot.condiciones_en ?? null,
      validezHasta: snapshot.validez_hasta,
      moneda: snapshot.moneda,
      total: totalPagarCotizacion(lineas, {
        impuestosIncluidos: snapshot.impuestos_incluidos === true,
        moneda: snapshot.moneda,
      }),
      lineas,
      locale: 'es',
      idioma: idiomaPdf,
      nombreComercial: state.nombre || state.email || 'Equipo comercial I-ME',
      correoComercial: state.email || 'comercial1@i-me.com.co',
      telefonoComercial: state.telefono || '',
      annexes,
      logoBytes,
      whatsappIconBytes,
      fontRegularBytes: fonts.regular,
      fontBoldBytes: fonts.bold,
      condicionPago: snapshot.condicion_pago ?? null,
      bancoLineas: lineasMedioPagoCotizacion(
        snapshot.cuenta_recaudo,
        bancoLineasCotizacion(),
        snapshot.moneda
      ),
      impuestosIncluidos: snapshot.impuestos_incluidos === true,
      wompiUrl: null,
    });
    return ok({ pdf_base64: bytesToBase64(bytes), numero, wompi_error: null });
  } catch (err) {
    return fail(
      err instanceof Error ? err.message : 'No se pudo generar el PDF.',
      500,
      'PDF_RENDER_FAILED'
    );
  }
}

/** PDF primero local (fiable en sandbox); Edge solo si no hay snapshot. */
export async function previewQuotePdf(
  id: string,
  snapshot?: QuotePdfSnapshot
): Promise<
  EdgeFunctionResult<{ pdf_base64: string; numero: string; wompi_error?: string | null }>
> {
  if (snapshot) {
    const local = await renderQuotePdfLocal(id, snapshot);
    if (!local.error && local.data?.pdf_base64) return local;
  }

  const edge = await callEdgeFunction<{
    pdf_base64: string;
    numero: string;
    wompi_error?: string | null;
  }>('comercial-cotizacion', {
    method: 'GET',
    query: { action: 'pdf', id, fresh: '1' },
  });
  if (!edge.error && edge.data?.pdf_base64) return edge;

  return fail(
    edge.error ?? 'PDF no disponible.',
    edge.status || 404,
    edge.code ?? 'PDF_RENDER_FAILED'
  );
}

/** Asigna IME-Q-… al guardar (RPC SECURITY DEFINER). Ignora si no hay grant aún. */
async function ensureNumero(id: string): Promise<string | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('ensure_cotizacion_numero', { p_id: id });
  if (error) {
    console.warn('ensure_cotizacion_numero', error.message);
    return null;
  }
  return typeof data === 'string' && data.trim() ? data.trim() : null;
}

export async function searchProducts(q: string): Promise<ProductHit[]> {
  if (!supabase) return [];
  return searchCatalogProducts(supabase, q);
}

async function listQuotesRest(
  query: Record<string, string>
): Promise<EdgeFunctionResult<QuoteListResult>> {
  if (!supabase) return fail('Supabase no configurado.');
  const session = await ensureAuthSession();
  if (!session) return fail('Sesión expirada. Vuelve a iniciar sesión.', 401);
  // `expiradas` y `todas` solo los usa /admin; /comercial sigue con pendientes/enviadas.
  const tab =
    query.tab === 'enviadas' ||
    query.tab === 'expiradas' ||
    query.tab === 'cerradas' ||
    query.tab === 'todas'
      ? query.tab
      : 'pendientes';
  const q = (query.q ?? '').trim();
  const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1);
  const pageSize = 20;
  const from = (page - 1) * pageSize;
  const estados = estadosDeBandeja(tab);
  const archivo = resolverFiltroArchivo({
    incluir_archivadas: query.incluir_archivadas,
    solo_archivadas: query.solo_archivadas,
    archivadas: query.archivadas,
  });
  const soloMias = query.mias === '1';

  const colAttempts = [
    DETAIL_PAGO,
    DETAIL_RICH,
    DETAIL_CORE,
    'id,estado,nombre,empresa,email,telefono,moneda,productos,condiciones,metadata,created_at,campaign,landing_path',
  ];
  let archivoDisponible = true;
  let lastError = 'No fue posible cargar cotizaciones.';

  for (let i = 0; i < colAttempts.length; ) {
    const cols = archivoDisponible
      ? colAttempts[i]!
      : colAttempts[i]!.replace(/,archived_at|,archived_by|,archived_reason/g, '');
    const useNumero = cols.includes('numero');
    let req = supabase.from('solicitudes_cotizacion').select(cols, { count: 'exact' });
    if (estados) req = req.in('estado', [...estados]);
    if (archivoDisponible && archivo === 'solo_archivadas') {
      req = req.not('archived_at', 'is', null);
    } else if (archivoDisponible && archivo === 'activas') {
      req = req.is('archived_at', null);
    }
    req = req.order('created_at', { ascending: false }).range(from, from + pageSize - 1);
    if (soloMias) req = req.eq('created_by', session.user.id);
    if (q) {
      const safe = q.replace(/[%_,]/g, '');
      if (safe) {
        const fields = useNumero
          ? `numero.ilike.%${safe}%,nombre.ilike.%${safe}%,empresa.ilike.%${safe}%,email.ilike.%${safe}%`
          : `nombre.ilike.%${safe}%,empresa.ilike.%${safe}%,email.ilike.%${safe}%`;
        req = req.or(fields);
      }
    }
    const { data, error, count } = await req;
    if (!error) {
      const rows = (data ?? []) as unknown as Array<Record<string, unknown>>;
      const names = await nombresPorUsuario(rows.map(r => String(r.created_by ?? '')));
      return ok({
        quotes: rows.map(row => mapQuoteRow(row, names.get(String(row.created_by ?? '')) ?? null)),
        total: count ?? rows.length,
        page,
        pageSize,
      });
    }
    lastError = error.message;
    if (!missingSchema(error.message, error.code)) return fail(error.message, 500);
    if (archivoDisponible && /archived_at|archived_by|archived_reason/.test(error.message)) {
      archivoDisponible = false;
      continue;
    }
    i += 1;
  }
  return fail(lastError, 500);
}

async function getQuoteRest(id: string): Promise<EdgeFunctionResult<{ quote: QuotePublic }>> {
  if (!supabase) return fail('Supabase no configurado.');
  const session = await ensureAuthSession();
  if (!session) return fail('Sesión expirada. Vuelve a iniciar sesión.', 401);
  const row = await fetchQuoteRow(id);
  if (isQuoteRowError(row)) return fail(row.error, row.status);
  const createdBy = typeof row.created_by === 'string' ? row.created_by : '';
  const names = await nombresPorUsuario(createdBy ? [createdBy] : []);
  return ok({ quote: mapQuoteRow(row, names.get(createdBy) ?? null) });
}

async function fetchQuoteRow(id: string): Promise<Record<string, unknown> | QuoteRowError> {
  if (!supabase) return { error: 'Supabase no configurado.', status: 0 };
  const colSets = [
    DETAIL_PAGO,
    DETAIL_RICH,
    DETAIL_CORE,
    'id,estado,nombre,empresa,email,telefono,moneda,mercado,validez_hasta,condiciones,productos,precio_total_ofertado,created_at,metadata,crm_sync_status,locale,pedido_id,campaign,landing_path',
    'id,estado,nombre,empresa,email,telefono,moneda,productos,condiciones,metadata,created_at,campaign,landing_path',
  ];
  let lastError = 'No se pudo cargar la cotización.';
  for (const cols of colSets) {
    const { data, error } = await supabase
      .from('solicitudes_cotizacion')
      .select(cols)
      .eq('id', id)
      .maybeSingle();
    if (!error && data) return asRow(data);
    if (!error && !data) return { error: 'Cotización no encontrada.', status: 404 };
    if (error) {
      lastError = error.message;
      if (missingSchema(error.message, error.code)) continue;
      return { error: error.message, status: 500 };
    }
  }
  return { error: lastError, status: 500 };
}

async function saveQuoteRest(
  input: QuoteSaveInput
): Promise<EdgeFunctionResult<{ quote: QuotePublic }>> {
  if (!supabase) return fail('Supabase no configurado.');
  const session = await ensureAuthSession();
  if (!session) return fail('Sesión expirada. Vuelve a iniciar sesión.', 401);
  const moneda = normalizarMonedaOferta(input.moneda);
  const productos = sanitizarLineasComercial(input.productos, moneda);
  const nombre = input.nombre.trim();
  const email = input.email.trim().toLowerCase();
  const telefono = input.telefono.trim();
  if (!nombre) return fail('Nombre del contacto requerido.', 422, 'SIN_NOMBRE');
  const contacto = validarContactoClienteBorrador({ email, telefono });
  if (!contacto.ok) return fail(contacto.message, contacto.status, contacto.code);
  const idioma = resolverIdiomaCotizacion({
    moneda,
    mercado: moneda === 'USD' ? 'INTL' : 'CO',
    idioma: input.idioma,
    texto: `${input.condiciones}\n${input.condiciones_en ?? ''}`,
  });

  const canon: Record<string, unknown> = {
    nombre,
    empresa: input.empresa.trim() || null,
    email,
    telefono,
    moneda,
    mercado: moneda === 'USD' ? 'INTL' : 'CO',
    productos,
    condiciones: input.condiciones.trim() || null,
    validez_hasta: input.validez_hasta,
    precio_total_ofertado: totalPagarCotizacion(productos, {
      impuestosIncluidos: input.impuestos_incluidos === true,
      moneda,
    }),
    locale: 'es',
    idioma,
    nit: input.nit?.trim() || null,
    ciudad: input.ciudad?.trim() || null,
    pais: input.pais?.trim() || null,
    direccion_facturacion: input.direccion?.trim() || null,
    condiciones_en: input.condiciones_en?.trim() || null,
    leida: true,
  };
  if (input.nota_correo !== undefined) {
    canon['nota_correo'] = String(input.nota_correo ?? '').trim() || null;
  }
  if (typeof input.impuestos_incluidos === 'boolean') {
    canon['impuestos_incluidos'] = input.impuestos_incluidos;
  }
  if (input.cuenta_recaudo !== undefined) {
    if (!cuentaRecaudoValida(input.cuenta_recaudo)) {
      return fail('Cuenta de recaudo no reconocida.', 422, 'CUENTA_RECAUDO_INVALIDA');
    }
    canon['cuenta_recaudo'] = normalizarCuentaRecaudo(input.cuenta_recaudo);
  }
  if (input.condicion_pago !== undefined) {
    canon['condicion_pago'] = normalizarCondicionPago(input.condicion_pago);
  }
  // El guardado no escribe estado. Cambiarlo es cambiarEstadoQuote (sin envío).
  const writable = proyectarGuardadoCotizacion(canon);

  if (input.id) {
    const existing = await fetchQuoteRow(input.id);
    if (isQuoteRowError(existing)) return fail(existing.error, existing.status);
    const estado = String(existing.estado ?? 'nueva');
    if (typeof existing.archived_at === 'string' && existing.archived_at) {
      return fail(
        'La cotización está archivada. Desarchívala antes de editarla.',
        409,
        'COTIZACION_ARCHIVADA'
      );
    }
    if (existing.pedido_id || !quoteEditable(estado)) {
      return fail(
        'Esta cotización ya no se edita. Crea una revisión.',
        409,
        'COTIZACION_INMUTABLE'
      );
    }
    let updatePayload: Record<string, unknown> = { ...writable };
    let updated = await supabase
      .from('solicitudes_cotizacion')
      .update(updatePayload)
      .eq('id', input.id);
    for (let attempt = 0; attempt < 6 && updated.error; attempt += 1) {
      if (!missingSchema(updated.error.message, updated.error.code)) break;
      updatePayload = stripUnknownColumn(updatePayload, updated.error.message);
      updated = await supabase
        .from('solicitudes_cotizacion')
        .update(updatePayload)
        .eq('id', input.id);
    }
    if (updated.error) return fail(updated.error.message, 500);
    const numbered = await ensureNumero(input.id);
    const loaded = await getQuoteRest(input.id);
    if (!loaded.error && loaded.data?.quote && numbered && !loaded.data.quote.numero) {
      loaded.data.quote.numero = numbered;
    }
    return loaded;
  }

  // created_by aún no existe en prod (migración PDF pendiente). No lo enviamos.
  let payload: Record<string, unknown> = {
    ...writable,
    estado: 'nueva',
    consentimiento_datos: false,
    created_by: session.user.id,
    landing_path: '/comercial',
    campaign: 'pwa-comercial',
    origen: 'pwa',
    tipo_solicitud: 'cotizacion',
  };
  let inserted = await supabase
    .from('solicitudes_cotizacion')
    .insert(payload)
    .select('id')
    .maybeSingle();
  for (let attempt = 0; attempt < 6 && inserted.error; attempt += 1) {
    if (!missingSchema(inserted.error.message, inserted.error.code)) break;
    payload = stripUnknownColumn(payload, inserted.error.message);
    inserted = await supabase
      .from('solicitudes_cotizacion')
      .insert(payload)
      .select('id')
      .maybeSingle();
  }
  if (inserted.error || !inserted.data) {
    return fail(inserted.error?.message ?? 'No se pudo guardar la cotización.', 500);
  }
  const newId = String((inserted.data as { id: string }).id);
  const numbered = await ensureNumero(newId);
  const loaded = await getQuoteRest(newId);
  if (!loaded.error && loaded.data?.quote && numbered && !loaded.data.quote.numero) {
    loaded.data.quote.numero = numbered;
  }
  return loaded;
}

async function duplicarQuoteRest(id: string): Promise<EdgeFunctionResult<{ quote: QuotePublic }>> {
  const current = await getQuoteRest(id);
  if (current.error || !current.data?.quote) return current;
  const quote = current.data.quote;
  return saveQuoteRest({
    nombre: quote.nombre,
    empresa: quote.empresa ?? '',
    email: quote.email,
    telefono: quote.telefono,
    moneda: quote.moneda,
    validez_hasta: quote.validez_hasta,
    condiciones: quote.condiciones,
    nota_correo: quote.nota_correo,
    productos: quote.productos,
    ...(typeof quote.impuestos_incluidos === 'boolean'
      ? { impuestos_incluidos: quote.impuestos_incluidos }
      : {}),
    cuenta_recaudo: quote.cuenta_recaudo,
    condicion_pago: quote.condicion_pago,
  });
}

async function nombresPorUsuario(ids: string[]): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const unique = [...new Set(ids.filter(Boolean))];
  if (!supabase || unique.length === 0) return map;
  const { data } = await supabase
    .from('admin_profiles')
    .select('user_id, nombre, email')
    .in('user_id', unique);
  for (const row of (data ?? []) as Array<{
    user_id: string;
    nombre: string | null;
    email: string;
  }>) {
    map.set(row.user_id, row.nombre?.trim() || row.email);
  }
  return map;
}
