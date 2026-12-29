/**
 * Capa de datos intercambiable.
 * Si hay env Supabase configurado: usa Supabase.
 * Si no: usa mocks JSON locales de F0.
 *
 * BLOQUEANTE_BACKEND: Supabase real en F2.
 */

import type { Locale } from '../i18n/utils';
import type { CommercialAttribution } from './commercial-attribution';
import { isSupabaseConfigured, getSupabaseClient } from './supabase';
import { resolveFamiliaIcono } from './familias';
import { resolveMarca } from './producto-origen';
import { resolvePrecioPublico } from './format';
import { corregirTypoPortatil } from './copy-publico';
import { conNombreDescriptivo } from '../data/nombres-descriptivos';
import { quitarNotasInternas, quitarPreguntasInternas } from './notas-internas';

import mockFamilias from '../data/mock-familias.json';
import mockArticulos from '../data/mock-articulos.json';
import { sanitizeArticuloSlug, isValidArticuloSlug } from './articulo-slug';
import type { TopicClusterRef } from './conocimiento-clusters';
import { nombreTema } from '../data/temas-conocimiento';
import mockProductos from '../data/mock-productos.json';
import { esProductoDePrueba } from './productos-prueba';
import mockTipos from '../data/mock-tipos.json';
import productImageManifest from '../data/product-image-manifest.json';

function limpiarTextos<T extends Producto>(producto: T): T {
  const limpiar = (texto: string) => corregirTypoPortatil(quitarNotasInternas(texto));
  return {
    ...producto,
    nombre: corregirTypoPortatil(producto.nombre),
    descripcion_corta: limpiar(producto.descripcion_corta),
    descripcion_larga: limpiar(producto.descripcion_larga),
    valor: producto.valor ? limpiar(producto.valor) || null : producto.valor,
    beneficios: producto.beneficios.map(limpiar).filter(Boolean),
    preguntas_frecuentes: quitarPreguntasInternas(producto.preguntas_frecuentes).map(item => ({
      q: corregirTypoPortatil(item.q),
      a: corregirTypoPortatil(item.a),
    })),
  };
}

let supabaseDeshabilitadoPorError = false;
type RawRow = Record<string, unknown>;
const REQUIRE_LIVE_DATA = import.meta.env['REQUIRE_LIVE_DATA'] === 'true';

/**
 * Correcciones editoriales verificadas contra nombre, descripción y referencia
 * oficial disponible en catálogo. Mantener sincronizado con migración
 * 20260828010000_correct_product_families.sql.
 */
export const PRODUCT_FAMILY_CORRECTIONS: Readonly<Record<string, string>> = {
  'lampara-cielitica-ref-led-x36-ilumitec': 'sala-cirugia',
  'lampara-cielitica-led-x3618-con-satelite-ref-led-x3618-ilumitec': 'sala-cirugia',
  'lampara-cielitica-led-x3636-con-satelite-ref-led-x3636-ilumitec': 'sala-cirugia',
  'ref-led-x18-100k-ilumitec': 'sala-cirugia',
  'ventilador-para-uci-ref-v-1000-advanced': 'ventiladores',
  'ventilador-neonatal-pedriatrico-convencional-ref-6000-sle': 'ventiladores',
  'ventilador-neonatal-pediatrico-alta-frecuencia-plus-convencional-ref-6000-sle': 'ventiladores',
  'ventilador-mecanico-neonatal-pediatrico-adulto-ref-tv-100-bio-med': 'ventiladores',
  'ventilador-neonatal-no-invasivo-ref-nc3-medin': 'ventiladores',
  'ventilador-mecanico-uci-adulto-pediatrico': 'ventiladores',
  'monitor-multiparametrico-basico': 'monitores',
  'monitor-multiparametrico-uci-avanzado': 'monitores',
  'electrocardiografo-ref-sk-em103-saikang': 'cardiologia',
  'monitor-de-paciente-ref-sk-em005-saikang': 'monitores',
  'monitor-fetal-ref-sk-em006-saikang': 'neonatologia',
  'carro-clinico-ref-skr-r10-saikang': 'mobiliario',
  'mesa-quirurgica-electrica-ref-skl-c-saikang': 'sala-cirugia',
  'mesa-quirurgica-electrica-ref-skl-d-saikang': 'sala-cirugia',
  'deslizadores-traseros-para-sdr-kbe1462ff-m23-d-ref-des-kbe1462ff-m23-d': 'insumos-accesorios',
  'deslizadores-delanteros-para-sdr-kbe1462ff-m23-d-ref-desde-kbe1462ff-m23-d':
    'insumos-accesorios',
  'llanta-trasera-para-sdr-kbe1432rf-mp23l-ref-kbe1432rf-mp23l-llt': 'insumos-accesorios',
  'freno-para-sdr-estandar-color-gris-ref-kbe1462-fr': 'insumos-accesorios',
  'asiento-para-sdr-kbe1462ff-m23-d-ref-kbe1462ff-m23d-a': 'insumos-accesorios',
  'reposapies-para-sdr-kbe1452ff-m23-d-ref-kbe1462ff-m23d-rp': 'insumos-accesorios',
  'reposapies-elevables-para-sdr-kbe1462re-pp23l-ref-kbe1462re-p23l-rp': 'insumos-accesorios',
  'frenos-para-sdr-kbo1432rf-mp23-ref-kbo1432rf-mp23-fr': 'insumos-accesorios',
  'reposapies-para-sdr-kbo1432rf-mp23-ref-kbo1432rf-mp23-rp': 'insumos-accesorios',
  'llanta-trasera-para-sdr-iron-light-ref-srels-lt': 'insumos-accesorios',
  'pad-para-sdr-iron-light-ref-srels-pad': 'insumos-accesorios',
  'reposapies-elevables-para-sdr-iron-light-ref-srels-rpe': 'insumos-accesorios',
  'reposapies-removibles-para-sdr-iron-light-ref-srels-rpr': 'insumos-accesorios',
  'tablero-espinal-ref-skb2a10-saikang': 'emergencias-traslado-inmovilizacion',
  'tablero-espinal-ref-skb2a11-saikang': 'emergencias-traslado-inmovilizacion',
  'tablero-espinal-ref-skb2a12-saikang': 'emergencias-traslado-inmovilizacion',
};

export function correctedFamilySlug(productSlug: string, currentFamilySlug: string): string {
  return PRODUCT_FAMILY_CORRECTIONS[productSlug] ?? currentFamilySlug;
}

function debeUsarSupabase(): boolean {
  return isSupabaseConfigured() && !supabaseDeshabilitadoPorError;
}

function registrarErrorSupabase(scope: string, error: { message?: string } | null): void {
  supabaseDeshabilitadoPorError = true;
  if (REQUIRE_LIVE_DATA) {
    throw new Error(
      `[datos] Build estricto: Supabase ${scope} falló: ${error?.message ?? 'error desconocido'}`
    );
  }
  console.error(
    `[datos] Supabase ${scope} error, falling back to mock:`,
    error?.message ?? 'error desconocido'
  );
}

function registrarVacioSupabase(scope: string): void {
  if (REQUIRE_LIVE_DATA) {
    throw new Error(`[datos] Build estricto: Supabase ${scope} devolvió 0 filas`);
  }
  console.warn(`[datos] Supabase ${scope} devolvió 0 filas, usando mock como respaldo`);
}

function stringValue(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return '';
}

function publicImage(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const src = value.trim();
  if (!src) return null;
  if (src.startsWith('public/')) return `/${src.replace(/^public\//, '')}`;
  if (src.startsWith('assets/')) return `/${src}`;
  if (src.startsWith('/77/assets/')) return src.replace('/77/assets/', '/assets/');
  if (src.startsWith('https://i-me.com.co/77/assets/')) {
    return src.replace('https://i-me.com.co/77/assets/', '/assets/');
  }
  if (/^Img\d+\.(jpg|jpeg|png|webp)$/i.test(src)) return `/assets/img/portfolio/${src}`;
  if (src.startsWith('/') || src.startsWith('http://') || src.startsWith('https://')) return src;
  return null;
}

function isString(value: string | null): value is string {
  return typeof value === 'string';
}

function localProductImage(slug: unknown): string | null {
  if (typeof slug !== 'string') return null;
  const aliases: Record<string, string> = {
    'sk-c1-v2k': 'sk-c1',
    'sk-c1-r00': 'sk-c1-r000w',
    'camilla-manual-v2k-ref-sk-c1-v2k-saikang': 'sk-c1',
    'cama-de-hospital-plana-r00-ref-sk-c1-r00-saikang': 'sk-c1-r000w',
    'led-rx18': 'led-rx18-100k',
    'ref-led-rx18-100k-ilumitec': 'led-rx18-100k',
    'led-rx36-160k': 'led-rx36',
    'ref-led-rx36-160k-ilumitec': 'led-rx36',
    ske001: 'ske001-19',
  };
  const manifest = productImageManifest as Record<string, string>;
  return manifest[slug] ?? manifest[aliases[slug]] ?? null;
}

/** Carpetas reales en `public/assets/productos/importados/` (slug corto). */
const ROBOT_IMPORT_DIR: Record<string, string> = {
  'padbot-x3-robot-recepcion-ref-padbot-x3-padbot': 'padbot-x3-robot-recepcion',
  'padbot-x2-robot-servicio-interactivo-ref-padbot-x2-padbot':
    'padbot-x2-robot-servicio-interactivo',
  'padbot-p2-robot-comunicacion-ref-padbot-p2-padbot': 'padbot-p2-robot-comunicacion',
  'padbot-w2-robot-delivery-institucional-ref-padbot-w2-padbot':
    'padbot-w2-robot-delivery-institucional',
  'padbot-w3s-robot-delivery-alimentos-ref-padbot-w3s-padbot':
    'padbot-w3s-robot-delivery-alimentos',
  'c3-robot-limpieza-autonoma-ref-c3-cleaning-robot': 'c3-robot-limpieza-autonoma',
  'padbot-t2-robot-educativo-social-ref-padbot-t2-padbot': 'padbot-t2-robot-educativo-social',
  'cruzr-robot-comercial-inteligente-ref-cruzr-ahuman-future-ahuman-future':
    'cruzr-robot-comercial-inteligente-ahuman-future',
};

const ROBOT_IMPORT_GALLERY_COUNT: Record<string, number> = {
  'padbot-x3-robot-recepcion-ref-padbot-x3-padbot': 2,
  'padbot-x2-robot-servicio-interactivo-ref-padbot-x2-padbot': 2,
  'padbot-p2-robot-comunicacion-ref-padbot-p2-padbot': 2,
  'padbot-w2-robot-delivery-institucional-ref-padbot-w2-padbot': 2,
  'padbot-w3s-robot-delivery-alimentos-ref-padbot-w3s-padbot': 2,
  'c3-robot-limpieza-autonoma-ref-c3-cleaning-robot': 2,
  'padbot-t2-robot-educativo-social-ref-padbot-t2-padbot': 2,
  'cruzr-robot-comercial-inteligente-ref-cruzr-ahuman-future-ahuman-future': 1,
};

function robotImportedAssetPath(slug: unknown, filename: string): string | null {
  if (typeof slug !== 'string' || !(slug in ROBOT_IMPORT_GALLERY_COUNT)) return null;
  const dir = ROBOT_IMPORT_DIR[slug] ?? slug;
  return `/assets/productos/importados/${dir}/${filename}`;
}

/**
 * Fotos de estudio servidas desde `/assets/img/robots/`.
 * El deploy FTP excluye `assets/productos/importados/`, así que las tarjetas
 * no pueden depender de reemplazar esos archivos en Hostinger.
 */
const ROBOT_STUDIO: Record<string, { main: string; gallery: string[] }> = {
  'padbot-x3-robot-recepcion-ref-padbot-x3-padbot': {
    main: '/assets/img/robots/padbot-x3-frente-estudio.webp',
    gallery: [
      '/assets/img/robots/padbot-x3-frente-estudio.webp',
      '/assets/img/robots/padbot-x3-reverso-ingenieria.webp',
      '/assets/img/robots/padbot-x3-cutout-frontal.webp',
    ],
  },
  'padbot-x2-robot-servicio-interactivo-ref-padbot-x2-padbot': {
    main: '/assets/img/robots/padbot-x2-frente-estudio.webp',
    gallery: [
      '/assets/img/robots/padbot-x2-frente-estudio.webp',
      '/assets/img/robots/padbot-x2-reverso-ingenieria.webp',
    ],
  },
  'padbot-p2-robot-comunicacion-ref-padbot-p2-padbot': {
    main: '/assets/img/robots/padbot-p2-frente-estudio.webp',
    gallery: [
      '/assets/img/robots/padbot-p2-frente-estudio.webp',
      '/assets/img/robots/padbot-p2-diagrama-partes.webp',
    ],
  },
  'padbot-w2-robot-delivery-institucional-ref-padbot-w2-padbot': {
    main: '/assets/img/robots/padbot-w2-frente-locker.webp',
    gallery: [
      '/assets/img/robots/padbot-w2-frente-locker.webp',
      '/assets/img/robots/padbot-w2-perfil-sensores.webp',
    ],
  },
  'padbot-w3s-robot-delivery-alimentos-ref-padbot-w3s-padbot': {
    main: '/assets/img/robots/padbot-w3s-frente-bandejas.webp',
    gallery: [
      '/assets/img/robots/padbot-w3s-frente-bandejas.webp',
      '/assets/img/robots/padbot-w3s-reverso-bandejas.webp',
    ],
  },
  'c3-robot-limpieza-autonoma-ref-c3-cleaning-robot': {
    main: '/assets/img/robots/c3-robot-estacion-estudio.webp',
    gallery: [
      '/assets/img/robots/c3-robot-estacion-estudio.webp',
      '/assets/img/robots/c3-esquema-estacion-acoplamiento.webp',
      '/assets/img/robots/c3-esquema-controles-lidar.webp',
    ],
  },
  'padbot-t2-robot-educativo-social-ref-padbot-t2-padbot': {
    main: '/assets/img/robots/padbot-t2-frente-estudio.webp',
    gallery: [
      '/assets/img/robots/padbot-t2-frente-estudio.webp',
      '/assets/img/robots/padbot-t2-orugas-base.webp',
    ],
  },
  'cruzr-robot-comercial-inteligente-ref-cruzr-ahuman-future-ahuman-future': {
    main: '/assets/img/robots/cruzr-frente-estudio.webp',
    gallery: [
      '/assets/img/robots/cruzr-frente-estudio.webp',
      '/assets/img/robots/cruzr-arquitectura-funciones.webp',
    ],
  },
};

function robotImportedMainImage(slug: unknown): string | null {
  if (typeof slug !== 'string') return null;
  return ROBOT_STUDIO[slug]?.main ?? null;
}

function robotImportedGallery(slug: unknown): string[] | null {
  if (typeof slug !== 'string') return null;
  const studio = ROBOT_STUDIO[slug];
  return studio ? [...studio.gallery] : null;
}

/** Fuera de importados: el FTP de producción no sube esa carpeta. */
const FICHA_PADBOT_P2_PUBLICA = '/assets/productos/fichas/ficha-padbot-p2-robot-comunicacion.pdf';

function robotImportedPdf(slug: unknown, value: unknown): string | null {
  if (slug === 'padbot-p2-robot-comunicacion-ref-padbot-p2-padbot') return FICHA_PADBOT_P2_PUBLICA;
  if (typeof slug !== 'string' || !(slug in ROBOT_IMPORT_GALLERY_COUNT)) return publicImage(value);
  if (typeof value === 'string' && value.trim()) {
    const filename = value.split('/').pop();
    if (filename) return robotImportedAssetPath(slug, filename);
  }
  return null;
}

// Cache de mapeo familia_id <-> familia_slug, resuelto vía Supabase (productos.familia_id
// es FK a familias.id; no existe columna familia_slug en la tabla productos).
let familiaIdPorSlug: Record<string, string> | null = null;
let familiaSlugPorId: Record<string, string> | null = null;

async function cargarMapaFamilias(supabase: ReturnType<typeof getSupabaseClient>): Promise<void> {
  if (familiaIdPorSlug && familiaSlugPorId) return;
  const { data, error } = await supabase!.from('familias').select('id, slug');
  if (!error && data && data.length > 0) {
    familiaIdPorSlug = {};
    familiaSlugPorId = {};
    for (const f of data as { id: string; slug: string }[]) {
      familiaIdPorSlug[f.slug] = f.id;
      familiaSlugPorId[f.id] = f.slug;
    }
  }
}

/**
 * Resuelve la marca de un producto desde Supabase, usando fallback desde atributos.
 * Función pura sin dependencias en caché global.
 */
export function resolveMarcaSupabase(raw: {
  marca?: unknown;
  atributos?: { marca?: unknown; fabricante?: unknown };
}): string | null {
  return resolveMarca(raw);
}

function textoDeLocale(locale: Locale, en: unknown, es: unknown): string {
  const texto = (valor: unknown) => (typeof valor === 'string' ? valor.trim() : '');
  const preferido = texto(locale === 'en' ? en : es);
  const respaldo = texto(locale === 'en' ? es : en);
  return preferido || respaldo;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapProductoSupabase(raw: any, locale: Locale): Producto {
  const originalFamilySlug = familiaSlugPorId?.[raw.familia_id] ?? '';
  const familySlug = correctedFamilySlug(raw.slug, originalFamilySlug);
  const familyWasCorrected = familySlug !== originalFamilySlug;
  const producto: Producto = {
    id: raw.id,
    slug: raw.slug,
    familia_id: familyWasCorrected
      ? (familiaIdPorSlug?.[familySlug] ?? raw.familia_id)
      : raw.familia_id,
    familia_slug: familySlug,
    tipo_id: familyWasCorrected ? null : raw.tipo_id,
    nombre: textoDeLocale(locale, raw.nombre_en, raw.nombre_es) || String(raw.slug ?? ''),
    descripcion_corta: textoDeLocale(locale, raw.descripcion_corta_en, raw.descripcion_corta_es),
    descripcion_larga: textoDeLocale(locale, raw.descripcion_larga_en, raw.descripcion_larga_es),
    especificaciones: raw.especificaciones ?? [],
    aplicaciones: (locale === 'en' ? raw.aplicaciones_en : raw.aplicaciones_es) ?? [],
    beneficios:
      (locale === 'en' ? raw.atributos?.beneficios_en : raw.atributos?.beneficios_es) ?? [],
    valor: (locale === 'en' ? raw.atributos?.valor_en : raw.atributos?.valor_es) ?? null,
    preguntas_frecuentes:
      (locale === 'en'
        ? raw.atributos?.preguntas_frecuentes_en
        : raw.atributos?.preguntas_frecuentes_es) ?? [],
    seo_keywords:
      (locale === 'en' ? raw.atributos?.seo_keywords_en : raw.atributos?.seo_keywords_es) ?? [],
    marca: resolveMarcaSupabase(raw),
    ...camposZuowei(raw.atributos, locale),
    imagen_principal:
      robotImportedMainImage(raw.slug) ??
      localProductImage(raw.slug) ??
      publicImage(raw.imagen_principal),
    galeria:
      robotImportedGallery(raw.slug) ??
      (Array.isArray(raw.galeria) ? raw.galeria.map(publicImage).filter(isString) : []),
    ficha_pdf: robotImportedPdf(raw.slug, raw.ficha_pdf),
    tipo_comercial: raw.tipo_comercial,
    fulfillment_mode: raw.fulfillment_mode,
    precio: resolvePrecioPublico(raw),
    moneda: raw.moneda,
    invima_estado: typeof raw.invima_estado === 'string' ? raw.invima_estado : null,
    invima_rs: typeof raw.invima_rs === 'string' && raw.invima_rs.trim() ? raw.invima_rs : null,
    sku: typeof raw.sku === 'string' ? raw.sku : null,
    stock: raw.stock ?? null,
    disponible: raw.disponible ?? true,
    destacado: raw.destacado,
    nuevo: raw.nuevo,
    activo: raw.activo,
    orden: raw.orden,
  };
  return limpiarTextos(conNombreDescriptivo(producto, locale));
}

/* ============================================================
   Tipos
   ============================================================ */

export interface Familia {
  id: string;
  slug: string;
  nombre: string;
  descripcion: string;
  icono?: string;
  orden: number;
  activo: boolean;
}

export interface Tipo {
  id: string;
  familia_id: string;
  slug: string;
  nombre: string;
  orden: number;
  activo: boolean;
}

export interface Producto {
  id: string;
  slug: string;
  familia_id: string;
  familia_slug: string;
  tipo_id: string | null;
  nombre: string;
  descripcion_corta: string;
  descripcion_larga: string;
  especificaciones: unknown[];
  aplicaciones: string[];
  beneficios: string[];
  valor: string | null;
  preguntas_frecuentes: Array<{ q: string; a: string }>;
  seo_keywords: string[];
  marca: string | null;
  imagen_principal: string | null;
  galeria: string[];
  /** Alt de la imagen principal. Si falta, la ficha usa el nombre. */
  alt_imagen?: string | null;
  /** Alt alineado con [principal, ...galería]. */
  galeria_alt?: string[];
  imagen_ancho?: number;
  imagen_alto?: number;
  /** Specs en inglés. La ficha EN las usa cuando existen. */
  especificaciones_en?: unknown[];
  ficha_pdf: string | null;
  tipo_comercial: 'consumible' | 'equipo';
  fulfillment_mode: 'dropship' | 'cotizacion' | 'individualizado';
  precio: number | null;
  moneda: string;
  /** Estado INVIMA tal como está en la base. Null si el origen no lo trae. */
  invima_estado?: string | null;
  /** Número de registro solo si la base lo trae. No se inventa. */
  invima_rs?: string | null;
  sku: string | null;
  stock: number | null;
  // Escenario A: el proveedor flaguea disponibilidad en tiempo real.
  // false → fuera de carrito/checkout (independiente de `activo`/catálogo).
  disponible: boolean;
  destacado: boolean;
  nuevo: boolean;
  activo: boolean;
  orden: number;
}

export interface FiltrosProductos {
  familia?: string;
  tipo?: string;
  destacado?: boolean;
  query?: string;
  page?: number;
  pageSize?: number;
}

export interface CotizacionProducto {
  slug: string;
  nombre: string;
  cantidad: number;
}

export interface CotizacionPayload extends CommercialAttribution {
  locale?: 'es' | 'en';
  /** Punto del embudo que originó la solicitud; sin PII. */
  origen?: string;
  nombre: string;
  email: string;
  telefono: string;
  /** Texto tal cual lo escribió el visitante. La Edge Function lo vuelve a normalizar. */
  telefono_raw?: string;
  /** Indicativo sin '+'. Vacío = Otro (no asumir país). */
  telefono_pais?: string;
  empresa?: string;
  mensaje: string;
  consentimiento_datos: boolean;
  /** Campo trampa antispam: siempre vacío si escribe una persona. */
  website?: string;
  productos?: CotizacionProducto[];
}

export interface Articulo {
  id: string;
  slug: string;
  titulo: string;
  cuerpo: string;
  imagen?: string;
  publicado: boolean;
  created_at: string;
  updated_at: string;
  /** Topic cluster (ADR-0014); null si el artículo no tiene tema asignado. */
  cluster: TopicClusterRef | null;
  tags: string[];
}

/** Columnas de articulos + su topic cluster (FK cluster_id, embebido por PostgREST). */
const ARTICULO_SELECT = '*, topic_clusters(slug, nombre_es, nombre_en)';

function mapClusterEmbebido(raw: unknown, locale: Locale): TopicClusterRef | null {
  if (!raw || typeof raw !== 'object') return null;
  const row = raw as RawRow;
  const slug = stringValue(row.slug);
  if (!slug) return null;
  const nombre =
    nombreTema(slug, locale) ??
    (locale === 'en'
      ? stringValue(row.nombre_en) || stringValue(row.nombre_es)
      : stringValue(row.nombre_es));
  return { slug, nombre: nombre || slug };
}

/**
 * Cuerpo que se puede publicar en ese idioma.
 * En inglés no se reutiliza el español: si `cuerpo_en` está vacío, no hay página EN.
 */
export function cuerpoArticuloPublico(
  locale: Locale,
  cuerpoEs: string,
  cuerpoEn: string
): string | null {
  if (locale === 'en') {
    const en = cuerpoEn.trim();
    return en ? cuerpoEn : null;
  }
  return cuerpoEs;
}

function mapArticuloRow(raw: RawRow, locale: Locale): Articulo | null {
  const cuerpo = cuerpoArticuloPublico(
    locale,
    stringValue(raw.cuerpo_es),
    stringValue(raw.cuerpo_en)
  );
  if (cuerpo === null) return null;
  const imagen = stringValue(raw.imagen);
  return {
    id: stringValue(raw.id),
    slug: sanitizeArticuloSlug(stringValue(raw.slug)),
    titulo:
      locale === 'en'
        ? stringValue(raw.titulo_en) || stringValue(raw.titulo_es)
        : stringValue(raw.titulo_es),
    cuerpo,
    ...(imagen ? { imagen } : {}),
    publicado: Boolean(raw.publicado),
    created_at: stringValue(raw.created_at),
    updated_at: stringValue(raw.updated_at),
    cluster: mapClusterEmbebido(raw.topic_clusters, locale),
    tags: Array.isArray(raw.tags) ? raw.tags.filter((t): t is string => typeof t === 'string') : [],
  };
}

function mapArticuloMock(raw: (typeof mockArticulos)[0], locale: Locale): Articulo | null {
  const cuerpo = cuerpoArticuloPublico(locale, raw.cuerpo_es, raw.cuerpo_en);
  if (cuerpo === null) return null;
  return {
    id: raw.id,
    slug: raw.slug,
    titulo: locale === 'en' ? raw.titulo_en || raw.titulo_es : raw.titulo_es,
    cuerpo,
    publicado: raw.publicado,
    created_at: raw.created_at,
    updated_at: raw.updated_at,
    cluster: null,
    tags: [],
  };
}

/* ============================================================
   Helpers de mapeo desde mock
   ============================================================ */

function mapFamilia(raw: (typeof mockFamilias)[0], locale: Locale): Familia {
  return {
    id: raw.id,
    slug: raw.slug,
    nombre: locale === 'en' ? raw.nombre_en : raw.nombre_es,
    descripcion: locale === 'en' ? raw.descripcion_en : raw.descripcion_es,
    icono: resolveFamiliaIcono(raw.slug, raw.icono),
    orden: raw.orden,
    activo: raw.activo,
  };
}

function mapProducto(raw: (typeof mockProductos)[0], locale: Locale): Producto {
  const familySlug = correctedFamilySlug(raw.slug, raw.familia_slug);
  const familyWasCorrected = familySlug !== raw.familia_slug;
  const correctedFamily = familyWasCorrected
    ? mockFamilias.find(family => family.slug === familySlug)
    : undefined;
  const producto: Producto = {
    id: raw.id,
    slug: raw.slug,
    familia_id: correctedFamily?.id ?? raw.familia_id,
    familia_slug: familySlug,
    tipo_id: familyWasCorrected ? null : raw.tipo_id,
    nombre: textoDeLocale(locale, raw.nombre_en, raw.nombre_es) || String(raw.slug ?? ''),
    descripcion_corta: textoDeLocale(locale, raw.descripcion_corta_en, raw.descripcion_corta_es),
    descripcion_larga: textoDeLocale(locale, raw.descripcion_larga_en, raw.descripcion_larga_es),
    especificaciones: raw.especificaciones,
    aplicaciones:
      (locale === 'en'
        ? (raw as { aplicaciones_en?: string[] }).aplicaciones_en
        : (raw as { aplicaciones_es?: string[] }).aplicaciones_es) ?? [],
    beneficios:
      (locale === 'en'
        ? (raw as { beneficios_en?: string[] }).beneficios_en
        : (raw as { beneficios_es?: string[] }).beneficios_es) ?? [],
    valor:
      (locale === 'en'
        ? (raw as { valor_en?: string }).valor_en
        : (raw as { valor_es?: string }).valor_es) ?? null,
    preguntas_frecuentes:
      (locale === 'en'
        ? (raw as { preguntas_frecuentes_en?: Array<{ q: string; a: string }> })
            .preguntas_frecuentes_en
        : (raw as { preguntas_frecuentes_es?: Array<{ q: string; a: string }> })
            .preguntas_frecuentes_es) ?? [],
    seo_keywords:
      (locale === 'en'
        ? (raw as { seo_keywords_en?: string[] }).seo_keywords_en
        : (raw as { seo_keywords_es?: string[] }).seo_keywords_es) ?? [],
    marca: (raw as { marca?: string }).marca ?? null,
    imagen_principal: localProductImage(raw.slug) ?? publicImage(raw.imagen_principal),
    galeria: raw.galeria.map(publicImage).filter(isString),
    ficha_pdf: raw.ficha_pdf,
    tipo_comercial: raw.tipo_comercial as Producto['tipo_comercial'],
    fulfillment_mode: raw.fulfillment_mode as Producto['fulfillment_mode'],
    precio: resolvePrecioPublico(raw),
    moneda: raw.moneda,
    invima_estado:
      typeof (raw as unknown as { invima_estado?: unknown }).invima_estado === 'string'
        ? (raw as unknown as { invima_estado: string }).invima_estado
        : null,
    invima_rs:
      typeof (raw as unknown as { invima_rs?: unknown }).invima_rs === 'string' &&
      (raw as unknown as { invima_rs: string }).invima_rs.trim()
        ? (raw as unknown as { invima_rs: string }).invima_rs
        : null,
    sku: typeof raw.sku === 'string' ? raw.sku : null,
    stock: (raw as { stock?: number | null }).stock ?? null,
    disponible: (raw as { disponible?: boolean }).disponible ?? true,
    destacado: raw.destacado,
    nuevo: raw.nuevo,
    activo: raw.activo,
    orden: raw.orden,
    ...mockCamposIdioma(raw, locale),
  };
  return limpiarTextos(conNombreDescriptivo(producto, locale));
}

/** Especificaciones y alt de galería por idioma (mock). Vacío si el JSON no los trae. */
function mockCamposIdioma(
  raw: (typeof mockProductos)[0],
  locale: Locale
): Pick<Producto, 'especificaciones_en' | 'galeria_alt' | 'imagen_ancho' | 'imagen_alto'> {
  const campos = raw as {
    especificaciones_en?: unknown[];
    galeria_alt_es?: string[];
    galeria_alt_en?: string[];
    imagen_ancho?: number;
    imagen_alto?: number;
  };
  const galeriaAlt = locale === 'en' ? campos.galeria_alt_en : campos.galeria_alt_es;
  return {
    ...(locale === 'en' && Array.isArray(campos.especificaciones_en)
      ? { especificaciones_en: campos.especificaciones_en }
      : {}),
    ...(Array.isArray(galeriaAlt) && galeriaAlt.length > 0 ? { galeria_alt: galeriaAlt } : {}),
    ...(campos.imagen_ancho ? { imagen_ancho: campos.imagen_ancho } : {}),
    ...(campos.imagen_alto ? { imagen_alto: campos.imagen_alto } : {}),
  };
}

/* ============================================================
   API pública
   ============================================================ */

export async function getFamilias(locale: Locale): Promise<Familia[]> {
  const mockFamiliasPorSlug = new Map(
    mockFamilias.filter(f => f.activo).map(f => [f.slug, f] as const)
  );
  // Slugs de BD que no coinciden exactamente con el mock por diferente algoritmo de slugificación
  const SLUG_ALIASES: Record<string, string> = {
    'radiolog-a-y-diagn-stico-por-imagen': 'radiolia',
  };
  const esPlaceholder = (value: unknown): boolean =>
    typeof value === 'string' && value.toUpperCase().includes('COPY_CLIENTE_REVISAR');
  const textoUsable = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
  const slugToTitulo = (s: string): string =>
    s
      .split('-')
      .filter(w => w.length > 1)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

  if (debeUsarSupabase()) {
    const supabase = getSupabaseClient()!;
    const { data, error } = await supabase
      .from('familias')
      .select('*')
      .eq('activo', true)
      .order('orden');
    if (error) {
      registrarErrorSupabase('getFamilias', error);
    } else if (data && data.length > 0) {
      return data
        .map(raw => {
          const slug = raw.slug as string;
          // Busca mock por slug exacto o por alias (slugs de BD que difieren del mock)
          const mock =
            mockFamiliasPorSlug.get(slug) ?? mockFamiliasPorSlug.get(SLUG_ALIASES[slug] ?? '');
          if (mock) {
            const base = mapFamilia(mock, locale);
            return {
              ...base,
              id: raw.id as string,
              slug, // Siempre usa el slug de BD para coincidir con producto.familia_slug
              orden: raw.orden as number,
              activo: raw.activo as boolean,
              icono: resolveFamiliaIcono(slug, stringValue((raw as RawRow).icono) || mock.icono),
            };
          }
          const nombreDb = locale === 'en' ? raw.nombre_en : raw.nombre_es;
          const descripcionDb = locale === 'en' ? raw.descripcion_en : raw.descripcion_es;
          const nombre =
            textoUsable(nombreDb) && !esPlaceholder(nombreDb)
              ? textoUsable(nombreDb)
              : slugToTitulo(slug);
          const descripcion =
            textoUsable(descripcionDb) && !esPlaceholder(descripcionDb)
              ? textoUsable(descripcionDb)
              : nombre;

          return {
            id: raw.id as string,
            slug,
            nombre,
            descripcion,
            icono: resolveFamiliaIcono(slug, stringValue((raw as RawRow).icono)),
            orden: raw.orden as number,
            activo: raw.activo as boolean,
          };
        })
        .filter(familia => Boolean(familia.nombre));
    } else if (data) {
      registrarVacioSupabase('getFamilias');
    }
  }
  return mockFamilias.filter(f => f.activo).map(f => mapFamilia(f, locale));
}

/** Slug interno del tipo de comunicación. No se publica: el HTML usa el nombre visible. */
const SLUG_TIPO_COMUNICACION_INTERNO = 'robots-' + 'telepresencia';

function slugTipoPublico(slug: string): string {
  return slug === SLUG_TIPO_COMUNICACION_INTERNO ? 'robots-comunicacion' : slug;
}

export async function getTipos(familiaSlug: string, locale: Locale): Promise<Tipo[]> {
  if (debeUsarSupabase()) {
    const supabase = getSupabaseClient()!;
    const { data: familiaData, error: familiaError } = await supabase
      .from('familias')
      .select('id')
      .eq('slug', familiaSlug)
      .maybeSingle();
    if (familiaError) registrarErrorSupabase('getTipos/familia', familiaError);
    if (familiaData) {
      const { data, error } = await supabase
        .from('tipos')
        .select('*')
        .eq('familia_id', familiaData.id)
        .eq('activo', true)
        .order('orden');
      if (!error && data && data.length > 0) {
        return data.map(raw => ({
          id: raw.id as string,
          familia_id: raw.familia_id as string,
          slug: slugTipoPublico(raw.slug as string),
          nombre: (locale === 'en' ? raw.nombre_en : raw.nombre_es) as string,
          orden: raw.orden as number,
          activo: raw.activo as boolean,
        }));
      }
      if (error) registrarErrorSupabase('getTipos', error);
    }
  }
  return mockTipos
    .filter(t => {
      const familiaObj = mockFamilias.find(f => f.slug === familiaSlug);
      return (
        familiaObj &&
        (t as { familia_id: string }).familia_id === familiaObj.id &&
        (t as { activo: boolean }).activo
      );
    })
    .map(t => ({
      id: (t as { id: string }).id,
      familia_id: (t as { familia_id: string }).familia_id,
      slug: slugTipoPublico((t as { slug: string }).slug),
      nombre:
        (locale === 'en'
          ? (t as { nombre_en?: string }).nombre_en
          : (t as { nombre_es?: string }).nombre_es) ?? '',
      orden: (t as { orden: number }).orden,
      activo: (t as { activo: boolean }).activo,
    }));
}

/**
 * Columnas de productos que usa el sitio: todas salvo `embedding` (vector de
 * 1024 dims, ~46% del peso de la tabla) y `busqueda_tsv`. Con `select('*')`
 * la build pedía ~14 MB de JSON y el rol `anon` corta a los 3 s
 * (`statement_timeout`), así que el despliegue fallaba de forma intermitente.
 */
export const PRODUCTO_SELECT = [
  'id',
  'slug',
  'familia_id',
  'tipo_id',
  'nombre_es',
  'nombre_en',
  'descripcion_corta_es',
  'descripcion_corta_en',
  'descripcion_larga_es',
  'descripcion_larga_en',
  'especificaciones',
  'aplicaciones_es',
  'aplicaciones_en',
  'imagen_principal',
  'galeria',
  'ficha_pdf',
  'tipo_comercial',
  'fulfillment_mode',
  'precio',
  'moneda',
  'stock',
  'destacado',
  'nuevo',
  'activo',
  'orden',
  'created_at',
  'updated_at',
  'sku',
  'gtin',
  'atributos',
  'peso_kg',
  'dimensiones_cm',
  'precio_regular',
  'precio_oferta',
  'oferta_inicio',
  'oferta_fin',
  'gestionar_stock',
  'stock_estado',
  'backorder_policy',
  'disponible',
  'disponible_actualizado_at',
  'dian_codigo',
  'tarifa_iva_pct',
  'retencion_fuente_pct',
  'retencion_iva_pct',
  'retencion_ica_pct',
  'excluido_iva',
].join(',');

/** Filas por petición: páginas grandes (p. ej. 1000 en la build) se piden en lotes. */
export const PRODUCTOS_LOTE = 200;

/**
 * Tope de la build para índice, fichas y sitemap.
 * 1000 recortaba el catálogo en silencio al pasar de ese tamaño.
 */
export const CATALOG_INDEX_FETCH = 5000;

/** Divide el rango [desde, hasta] (inclusivo) en lotes de como máximo `lote` filas. */
export function lotesDeRango(
  desde: number,
  hasta: number,
  lote = PRODUCTOS_LOTE
): Array<[number, number]> {
  const lotes: Array<[number, number]> = [];
  for (let inicio = desde; inicio <= hasta; inicio += lote) {
    lotes.push([inicio, Math.min(inicio + lote - 1, hasta)]);
  }
  return lotes;
}

function textoAtributo(atributos: unknown, clave: string): string | null {
  if (!atributos || typeof atributos !== 'object') return null;
  const valor = (atributos as Record<string, unknown>)[clave];
  return typeof valor === 'string' && valor.trim() ? valor.trim() : null;
}

function listaAtributo(atributos: unknown, clave: string): string[] | undefined {
  if (!atributos || typeof atributos !== 'object') return undefined;
  const valor = (atributos as Record<string, unknown>)[clave];
  if (!Array.isArray(valor)) return undefined;
  const textos = valor.filter(
    (item): item is string => typeof item === 'string' && item.trim() !== ''
  );
  return textos.length > 0 ? textos : undefined;
}

function numeroAtributo(atributos: unknown, clave: string): number | undefined {
  if (!atributos || typeof atributos !== 'object') return undefined;
  const valor = (atributos as Record<string, unknown>)[clave];
  return typeof valor === 'number' && Number.isFinite(valor) && valor > 0 ? valor : undefined;
}

function camposZuowei(
  atributos: unknown,
  locale: Locale
): Pick<
  Producto,
  'alt_imagen' | 'galeria_alt' | 'imagen_ancho' | 'imagen_alto' | 'especificaciones_en'
> {
  const en = locale === 'en';
  const alt = textoAtributo(atributos, en ? 'alt_imagen_en' : 'alt_imagen_es');
  const galeriaAlt = listaAtributo(atributos, en ? 'galeria_alt_en' : 'galeria_alt_es');
  const ancho = numeroAtributo(atributos, 'imagen_ancho');
  const alto = numeroAtributo(atributos, 'imagen_alto');
  const specsEn =
    atributos &&
    typeof atributos === 'object' &&
    Array.isArray((atributos as Record<string, unknown>).especificaciones_en)
      ? ((atributos as Record<string, unknown>).especificaciones_en as unknown[])
      : undefined;
  return {
    ...(alt ? { alt_imagen: alt } : {}),
    ...(galeriaAlt ? { galeria_alt: galeriaAlt } : {}),
    ...(ancho ? { imagen_ancho: ancho } : {}),
    ...(alto ? { imagen_alto: alto } : {}),
    ...(specsEn ? { especificaciones_en: specsEn } : {}),
  };
}

export async function getProductos(filtros: FiltrosProductos, locale: Locale): Promise<Producto[]> {
  const { familia, tipo, destacado, query, page = 1, pageSize = 24 } = filtros;

  if (debeUsarSupabase()) {
    const supabase = getSupabaseClient()!;
    await cargarMapaFamilias(supabase);
    const filas: RawRow[] = [];
    let error: { message?: string } | null = null;
    for (const [desde, hasta] of lotesDeRango((page - 1) * pageSize, page * pageSize - 1)) {
      let req = supabase.from('productos').select(PRODUCTO_SELECT).eq('activo', true);
      if (familia) {
        const familiaId = familiaIdPorSlug?.[familia];
        // Familia sin equivalente en Supabase: no hay filas que coincidan.
        req = req.eq('familia_id', familiaId ?? '00000000-0000-0000-0000-000000000000');
      }
      if (destacado !== undefined) req = req.eq('destacado', destacado);
      // `id` desempata `orden` repetidos: sin él, los lotes podrían solaparse o saltarse filas.
      const res = await req.order('orden').order('id').range(desde, hasta);
      if (res.error) {
        error = res.error;
        break;
      }
      const lote = (res.data ?? []) as unknown as RawRow[];
      filas.push(...lote);
      if (lote.length < hasta - desde + 1) break; // no hay más filas
    }
    if (!error && filas.length > 0) {
      return filas
        .filter(raw => !esProductoDePrueba(raw.slug))
        .map(raw => mapProductoSupabase(raw, locale));
    }
    if (error) registrarErrorSupabase('getProductos', error);
    else if (!familia) registrarVacioSupabase('getProductos');
  }

  let lista = mockProductos.filter(p => p.activo && !esProductoDePrueba(p.slug));
  if (familia) lista = lista.filter(p => p.familia_slug === familia);
  if (tipo) lista = lista.filter(p => p.tipo_id === tipo);
  if (destacado !== undefined) lista = lista.filter(p => p.destacado === destacado);
  if (query) {
    const q = query.toLowerCase();
    lista = lista.filter(
      p => p.nombre_es.toLowerCase().includes(q) || p.descripcion_corta_es.toLowerCase().includes(q)
    );
  }
  const start = (page - 1) * pageSize;
  return lista.slice(start, start + pageSize).map(p => mapProducto(p, locale));
}

export async function getProductoBySlug(slug: string, locale: Locale): Promise<Producto | null> {
  if (debeUsarSupabase()) {
    const supabase = getSupabaseClient()!;
    await cargarMapaFamilias(supabase);
    const { data, error } = await supabase
      .from('productos')
      .select('*')
      .eq('slug', slug)
      .eq('activo', true)
      .maybeSingle();
    if (!error && data) {
      return mapProductoSupabase(data, locale);
    }
    if (error) registrarErrorSupabase('getProductoBySlug', error);
  }
  const found = mockProductos.find(p => p.slug === slug && p.activo);
  return found ? mapProducto(found, locale) : null;
}

export async function getProductosDestacados(locale: Locale): Promise<Producto[]> {
  return getProductos({ destacado: true, pageSize: 12 }, locale);
}

export async function getProductosBySlugs(slugs: string[], locale: Locale): Promise<Producto[]> {
  if (debeUsarSupabase()) {
    const supabase = getSupabaseClient()!;
    await cargarMapaFamilias(supabase);
    const { data, error } = await supabase
      .from('productos')
      .select('*')
      .in('slug', slugs)
      .eq('activo', true);
    if (!error && data) {
      return data
        .filter(raw => !esProductoDePrueba(raw.slug))
        .map(raw => mapProductoSupabase(raw, locale));
    }
    if (error) registrarErrorSupabase('getProductosBySlugs', error);
  }
  return mockProductos
    .filter(p => slugs.includes(p.slug) && p.activo && !esProductoDePrueba(p.slug))
    .map(p => mapProducto(p, locale));
}

export async function buscarProductos(query: string, locale: Locale): Promise<Producto[]> {
  return getProductos({ query, pageSize: 20 }, locale);
}

export async function getArticulos(locale: Locale): Promise<Articulo[]> {
  if (debeUsarSupabase()) {
    const supabase = getSupabaseClient()!;
    const { data, error } = await supabase
      .from('articulos')
      .select(ARTICULO_SELECT)
      .eq('publicado', true)
      .order('created_at', { ascending: false });
    if (error) {
      registrarErrorSupabase('getArticulos', error);
    } else if (data) {
      return (data as RawRow[])
        .map(raw => mapArticuloRow(raw, locale))
        .filter((articulo): articulo is Articulo => articulo !== null)
        .filter(articulo => isValidArticuloSlug(articulo.slug));
    }
  }
  return mockArticulos
    .filter(articulo => articulo.publicado)
    .map(articulo => mapArticuloMock(articulo, locale))
    .filter((articulo): articulo is Articulo => articulo !== null);
}

/** Temas activos del Centro de Conocimiento (tabla topic_clusters, ADR-0014). */
export async function getTopicClusters(locale: Locale): Promise<TopicClusterRef[]> {
  if (debeUsarSupabase()) {
    const supabase = getSupabaseClient()!;
    const { data, error } = await supabase
      .from('topic_clusters')
      .select('slug, nombre_es, nombre_en')
      .eq('activo', true);
    if (error) registrarErrorSupabase('getTopicClusters', error);
    else if (data) {
      return (data as RawRow[])
        .map(raw => mapClusterEmbebido(raw, locale))
        .filter((c): c is TopicClusterRef => c !== null);
    }
  }
  return [];
}

export async function getArticuloBySlug(slug: string, locale: Locale): Promise<Articulo | null> {
  const safeSlug = sanitizeArticuloSlug(slug);
  if (!isValidArticuloSlug(safeSlug)) return null;

  if (debeUsarSupabase()) {
    const supabase = getSupabaseClient()!;
    let row: RawRow | null = null;
    const { data: bySafe, error: errSafe } = await supabase
      .from('articulos')
      .select(ARTICULO_SELECT)
      .eq('slug', safeSlug)
      .eq('publicado', true)
      .maybeSingle();
    if (errSafe) {
      registrarErrorSupabase('getArticuloBySlug', errSafe);
    } else if (bySafe) {
      row = bySafe as RawRow;
    } else if (slug !== safeSlug) {
      const { data: byRaw, error: errRaw } = await supabase
        .from('articulos')
        .select(ARTICULO_SELECT)
        .eq('slug', slug)
        .eq('publicado', true)
        .maybeSingle();
      if (errRaw) registrarErrorSupabase('getArticuloBySlug', errRaw);
      else if (byRaw) row = byRaw as RawRow;
    }
    if (row) {
      const articulo = mapArticuloRow(row, locale);
      return articulo ? { ...articulo, slug: safeSlug } : null;
    }
  }
  const found = mockArticulos.find(
    articulo => sanitizeArticuloSlug(articulo.slug) === safeSlug && articulo.publicado
  );
  return found ? mapArticuloMock(found, locale) : null;
}

export { submitCotizacion } from './submit-cotizacion';
