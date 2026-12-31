import es from './es.json';
import en from './en.json';
import { alternatesLandingInvima, esRutaLandingInvima } from './invima-landings-rutas';
import {
  slugCmsArticulo,
  slugCmsTema,
  slugPublicoArticulo,
  slugPublicoTema,
} from '../lib/conocimiento-slugs-publicos';

export type Locale = 'es' | 'en';

const translations: Record<Locale, typeof es> = { es, en };

/**
 * Extracts locale from an Astro URL object or pathname string.
 * Routes: /es/..., /en/...
 */
export function getLocale(url: URL | string): Locale {
  const pathname = typeof url === 'string' ? url : url.pathname;
  if (pathname.startsWith('/en')) return 'en';
  return 'es';
}

/**
 * Typed translation helper.
 * Usage: t(locale, 'nav.catalogo')
 */
export function t(locale: Locale, key: string): string {
  const dict = translations[locale] ?? translations.es;
  const parts = key.split('.');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let value: any = dict;
  for (const part of parts) {
    if (value == null || typeof value !== 'object') return key;
    value = (value as Record<string, unknown>)[part];
  }
  if (typeof value === 'string') return value;
  return key;
}

/**
 * Segmentos de ruta cuyo nombre difiere entre idiomas.
 * Solo se traduce el primer segmento del path (sección); slugs de
 * entidades (productos, etc.) se mantienen igual en ambos idiomas.
 */
const PATH_SEGMENT_PAIRS: Array<{ es: string; en: string }> = [
  { es: 'nosotros', en: 'about' },
  { es: 'catalogo', en: 'catalog' },
  { es: 'contacto', en: 'contact' },
  { es: 'servicios', en: 'services' },
  { es: 'financiacion', en: 'financing' },
  { es: 'productos', en: 'products' },
  { es: 'conocimiento', en: 'knowledge' },
  { es: 'seguimiento', en: 'order-status' },
  { es: 'carrito', en: 'cart' },
  { es: 'cuenta', en: 'account' },
  { es: 'pago', en: 'payment' },
  { es: 'cotizacion', en: 'quote' },
  { es: 'proyectos', en: 'projects' },
  { es: 'torres-laparoscopia', en: 'laparoscopy-towers' },
  { es: 'esterilizacion', en: 'sterilization' },
  { es: 'imagenologia', en: 'imaging' },
  { es: 'robotica-rehabilitacion', en: 'robotics-rehabilitation' },
  {
    es: 'distribuidores-de-robots-e-ingenieria-robotica-en-colombia-y-latinoamerica',
    en: 'robot-distributors-and-robotics-engineering-in-colombia-and-latin-america',
  },
  { es: 'caminadores-para-adultos', en: 'adult-walkers' },
  { es: 'sillas-de-ruedas', en: 'wheelchairs' },
  { es: 'monitores-biolight-uci', en: 'biolight-icu-monitors' },
  { es: 'alto-flujo-fisher-paykel', en: 'fisher-paykel-high-flow' },
  { es: 'camillas-medicas', en: 'medical-stretchers' },
  { es: 'ventiladores-mecanicos-uci', en: 'mechanical-ventilators-icu' },
  { es: 'bastones', en: 'canes' },
  { es: 'tensiometros-digitales', en: 'digital-blood-pressure-monitors' },
  { es: 'lampara-cialitica', en: 'surgical-light' },
  { es: 'desfibriladores-hospitalarios', en: 'hospital-defibrillators' },
  { es: 'dotacion-monitoreo-uci', en: 'icu-monitoring-projects' },
  { es: 'registro-sanitario-invima-fabricantes', en: 'medical-device-registration-colombia' },
  { es: 'fabricantes', en: 'manufacturers' },
  { es: 'familias', en: 'families' },
  { es: 'ciudades', en: 'cities' },
  { es: 'recursos', en: 'resources' },
  { es: 'compras-publicas', en: 'public-procurement' },
  { es: 'camas-hospitalarias', en: 'hospital-beds' },
  { es: 'conectar-asistente-ia', en: 'connect-ai-assistant' },
];

/** Nested slug pairs under a localized section (e.g. conocimiento/publicar). */
const NESTED_SLUG_PAIRS: Array<{
  sectionEs: string;
  sectionEn: string;
  es: string;
  en: string;
}> = [
  { sectionEs: 'conocimiento', sectionEn: 'knowledge', es: 'publicar', en: 'publish' },
  // Páginas de tema del Centro de Conocimiento (ADR-0014).
  { sectionEs: 'conocimiento', sectionEn: 'knowledge', es: 'tema', en: 'topic' },
  // Herramientas de Fase 3.
  {
    sectionEs: 'recursos',
    sectionEn: 'resources',
    es: 'checklist-recepcion-monitor',
    en: 'monitor-receiving-checklist',
  },
  // Flujo de pago y cotización: sin estos pares el selector de idioma y el hreflang
  // apuntan a rutas del otro idioma que no existen (404).
  { sectionEs: 'pago', sectionEn: 'payment', es: 'exito', en: 'success' },
  { sectionEs: 'pago', sectionEn: 'payment', es: 'fallo', en: 'failure' },
  { sectionEs: 'pago', sectionEn: 'payment', es: 'pendiente', en: 'pending' },
  { sectionEs: 'pago', sectionEn: 'payment', es: 'resultado', en: 'result' },
  { sectionEs: 'cotizacion', sectionEn: 'quote', es: 'formalizar', en: 'formalize' },
  {
    sectionEs: 'conocimiento',
    sectionEn: 'knowledge',
    es: 'robots-en-colombia',
    en: 'robots-in-colombia',
  },
  {
    sectionEs: 'conocimiento',
    sectionEn: 'knowledge',
    es: 'sisdis-reporte-precios-dispositivos-medicos',
    en: 'sisdis-medical-device-price-reporting',
  },
  {
    sectionEs: 'conocimiento',
    sectionEn: 'knowledge',
    es: 'registro-sanitario-invima-equipos-biomedicos',
    en: 'invima-registration-biomedical-equipment',
  },
  {
    sectionEs: 'conocimiento',
    sectionEn: 'knowledge',
    es: 'checklist-invima-compra-equipos-medicos',
    en: 'invima-checklist-buying-medical-equipment',
  },
  {
    sectionEs: 'robotica-rehabilitacion',
    sectionEn: 'robotics-rehabilitation',
    es: 'comunicacion-videollamada',
    en: 'communication-video-calling',
  },
];

const LEGAL_SLUG_PAIRS: Array<{ es: string; en: string }> = [
  { es: 'privacidad', en: 'privacy' },
  { es: 'habeas-data', en: 'data-authorization' },
  { es: 'cookies', en: 'cookies' },
  { es: 'terminos', en: 'terms' },
  { es: 'envios', en: 'shipping' },
  { es: 'devoluciones', en: 'returns' },
  { es: 'garantias', en: 'warranty' },
  { es: 'copyright', en: 'copyright' },
];

/**
 * Pares cuya ruta completa no se deduce traduciendo solo la sección.
 * Las landings EN del clúster INVIMA no viven bajo /en/knowledge/.
 */
const FULL_PATH_PAIRS: Array<{ es: string; en: string }> = [
  {
    es: '/es/conocimiento/clasificacion-riesgo-dispositivos-medicos/',
    en: '/en/medical-device-classification-colombia/',
  },
  {
    es: '/es/conocimiento/renovacion-modificacion-registro-invima/',
    en: '/en/knowledge/invima-registration-renewal-modification/',
  },
];

const PATH_SEGMENT_LOOKUP = new Map<string, { es: string; en: string }>();
for (const pair of PATH_SEGMENT_PAIRS) {
  PATH_SEGMENT_LOOKUP.set(pair.es, pair);
  PATH_SEGMENT_LOOKUP.set(pair.en, pair);
}

const LEGAL_SLUG_LOOKUP = new Map<string, { es: string; en: string }>();
for (const pair of LEGAL_SLUG_PAIRS) {
  LEGAL_SLUG_LOOKUP.set(pair.es, pair);
  LEGAL_SLUG_LOOKUP.set(pair.en, pair);
}

function localizeNestedSlugs(segments: string[], targetLocale: Locale): void {
  if (segments.length < 2) return;
  for (const pair of NESTED_SLUG_PAIRS) {
    const section = targetLocale === 'es' ? pair.sectionEs : pair.sectionEn;
    const sectionMatch = segments[0] === pair.sectionEs || segments[0] === pair.sectionEn;
    const slugMatch = segments[1] === pair.es || segments[1] === pair.en;
    if (sectionMatch && slugMatch) {
      segments[0] = section;
      segments[1] = pair[targetLocale];
    }
  }
}

function withTrailingSlash(path: string): string {
  const [baseAndQuery, hash = ''] = path.split('#', 2);
  const [base, query = ''] = baseAndQuery.split('?', 2);
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`;
}

/**
 * Returns the localized path for a given path + locale.
 * Strips the current locale prefix, translates the section segment
 * if needed (e.g. /catalogo <-> /catalog), and adds the target locale.
 */
export function getLocalizedPath(path: string, targetLocale: Locale): string {
  const normalized = withTrailingSlash(path.startsWith('/') ? path : `/${path}`);
  const fullPair = FULL_PATH_PAIRS.find(pair => pair.es === normalized || pair.en === normalized);
  if (fullPair) return fullPair[targetLocale];

  // Solo el segmento de idioma. `/esterilizacion` no debe perder la «es» inicial.
  const stripped = path.replace(/^\/(es|en)(?=\/|$)/, '');
  if (!stripped || stripped === '/') return `/${targetLocale}/`;

  const segments = stripped.split('/').filter(Boolean);
  const first = segments[0];
  const pair = first ? PATH_SEGMENT_LOOKUP.get(first) : undefined;
  if (pair && first) segments[0] = pair[targetLocale];
  if (segments[0] === 'legal' && segments[1]) {
    const legalPair = LEGAL_SLUG_LOOKUP.get(segments[1]);
    if (legalPair) segments[1] = legalPair[targetLocale];
  }
  localizeNestedSlugs(segments, targetLocale);
  if (
    (segments[0] === 'conocimiento' || segments[0] === 'knowledge') &&
    (segments[1] === 'tema' || segments[1] === 'topic') &&
    segments[2]
  ) {
    const origenEn = path.startsWith('/en/') || path.startsWith('en/');
    const cms = slugCmsTema(origenEn ? 'en' : 'es', segments[2]);
    segments[2] = slugPublicoTema(targetLocale, cms);
  } else if (
    (segments[0] === 'conocimiento' || segments[0] === 'knowledge') &&
    segments[1] &&
    segments[1] !== 'tema' &&
    segments[1] !== 'topic' &&
    segments[1] !== 'publicar' &&
    segments[1] !== 'publish'
  ) {
    const cms = slugCmsArticulo(segments[0] === 'knowledge' ? 'en' : 'es', segments[1]);
    segments[1] = slugPublicoArticulo(targetLocale, cms);
  }

  return withTrailingSlash(`/${targetLocale}/${segments.join('/')}`);
}

/**
 * Returns alternate link objects for hreflang.
 * currentPath should be the full pathname like /es/catalogo
 */
export function getAlternateLinks(
  currentPath: string
): Array<{ locale: string; hreflang: string; href: string }> {
  if (esRutaLandingInvima(currentPath)) {
    return alternatesLandingInvima();
  }
  const base = 'https://i-me.com.co';
  const esPath = getLocalizedPath(currentPath, 'es');
  const enPath = getLocalizedPath(currentPath, 'en');

  return [
    { locale: 'es', hreflang: 'es', href: `${base}${esPath}` },
    { locale: 'es', hreflang: 'es-CO', href: `${base}${esPath}` },
    { locale: 'en', hreflang: 'en', href: `${base}${enPath}` },
    { locale: 'x-default', hreflang: 'x-default', href: `${base}${esPath}` },
  ];
}

/**
 * Maps a localized entity slug to the correct path segment for the current locale.
 * For now, slugs are the same in both locales (English slugs may be added in F2).
 */
export function normalizeLocalizedSlug(
  entity: { slug: string; slug_en?: string },
  locale: Locale
): string {
  if (locale === 'en' && entity.slug_en) return entity.slug_en;
  return entity.slug;
}
