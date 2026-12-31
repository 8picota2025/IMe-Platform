/**
 * Sitemap SEO: prioridades, lastmod, hreflang y chunks (pages / products / knowledge).
 * Consumido desde astro.config.mjs en build estático.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lastmodForPathname } from './sitemap-lastmod.mjs';

export { lastmodForPathname, loadCmsLastmod, honestIso, setContentLastmod } from './sitemap-lastmod.mjs';

const SITE = 'https://i-me.com.co';

const repuestosPublicos = JSON.parse(
  readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), '../src/data/repuestos-publicos.json'),
    'utf8'
  )
);
/** Español solamente: no anunciar un hreflang EN que no existe. */
const RUTAS_SOLO_ES = new Set([
  '/es/repuestos-equipos-biomedicos/',
  ...repuestosPublicos.map(item => `/es/productos/${item.slug}/`),
]);

const PATH_SEGMENT_PAIRS = [
  { es: 'nosotros', en: 'about' },
  { es: 'catalogo', en: 'catalog' },
  { es: 'contacto', en: 'contact' },
  { es: 'servicios', en: 'services' },
  { es: 'financiacion', en: 'financing' },
  { es: 'productos', en: 'products' },
  { es: 'conocimiento', en: 'knowledge' },
  { es: 'seguimiento', en: 'order-status' },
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
  { es: 'cotizacion', en: 'quote' },
  { es: 'carrito', en: 'cart' },
  { es: 'cuenta', en: 'account' },
  { es: 'checkout', en: 'checkout' },
];

const LEGAL_SLUG_PAIRS = [
  { es: 'privacidad', en: 'privacy' },
  { es: 'habeas-data', en: 'data-authorization' },
  { es: 'cookies', en: 'cookies' },
  { es: 'terminos', en: 'terms' },
  { es: 'envios', en: 'shipping' },
  { es: 'devoluciones', en: 'returns' },
  { es: 'garantias', en: 'warranty' },
  { es: 'copyright', en: 'copyright' },
];

const FULL_PATH_PAIRS = [
  {
    es: '/es/conocimiento/clasificacion-riesgo-dispositivos-medicos/',
    en: '/en/medical-device-classification-colombia/',
  },
  {
    es: '/es/conocimiento/renovacion-modificacion-registro-invima/',
    en: '/en/knowledge/invima-registration-renewal-modification/',
  },
];

/** Landings comerciales INVIMA. x-default de este grupo: inglés. */
const INVIMA_LANDING_PATHS = {
  es: '/es/registro-sanitario-invima-fabricantes/',
  en: '/en/medical-device-registration-colombia/',
  zh: '/zh/invima-zhuce-zhizaoshang/',
  pt: '/pt/registro-sanitario-invima-fabricantes/',
  ja: '/ja/invima-touroku-colombia/',
  de: '/de/invima-registrierung-medizinprodukte/',
  ko: '/ko/invima-deungrok-colombia/',
};
const INVIMA_LANDING_HREFLANG = {
  es: 'es',
  en: 'en',
  zh: 'zh-Hans',
  pt: 'pt-BR',
  ja: 'ja',
  de: 'de',
  ko: 'ko',
};
const INVIMA_LANDING_PATH_SET = new Set(Object.values(INVIMA_LANDING_PATHS));

const SLUG_ARTICULO_EN = {
  'registro-sanitario-invima-equipos-biomedicos': 'invima-registration-biomedical-equipment',
  'checklist-invima-compra-equipos-medicos': 'invima-checklist-buying-medical-equipment',
};
const SLUG_TEMA_EN = {
  'invima-regulacion': 'invima-regulation',
};

const PATH_SEGMENT_LOOKUP = new Map();
for (const pair of PATH_SEGMENT_PAIRS) {
  PATH_SEGMENT_LOOKUP.set(pair.es, pair);
  PATH_SEGMENT_LOOKUP.set(pair.en, pair);
}

const LEGAL_SLUG_LOOKUP = new Map();
for (const pair of LEGAL_SLUG_PAIRS) {
  LEGAL_SLUG_LOOKUP.set(pair.es, pair);
  LEGAL_SLUG_LOOKUP.set(pair.en, pair);
}

/** Nested slug pairs under a localized section (e.g. conocimiento/publicar). */
// Copia de `NESTED_SLUG_PAIRS` en src/i18n/utils.ts: `sitemap-seo.test.ts` comprueba que
// ambas den las mismas alternas.
const NESTED_SLUG_PAIRS = [
  { sectionEs: 'conocimiento', sectionEn: 'knowledge', es: 'publicar', en: 'publish' },
  { sectionEs: 'conocimiento', sectionEn: 'knowledge', es: 'tema', en: 'topic' },
  {
    sectionEs: 'recursos',
    sectionEn: 'resources',
    es: 'checklist-recepcion-monitor',
    en: 'monitor-receiving-checklist',
  },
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

function localizeNestedSlugs(segments, targetLocale) {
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

/** Landings y artículos SEO recientes — prioridad alta + changefreq weekly. */
const HIGH_PRIORITY_ES_PATHS = new Set([
  '/es/',
  '/es/monitores-biolight-uci/',
  '/es/alto-flujo-fisher-paykel/',
  '/es/camillas-medicas/',
  '/es/ventiladores-mecanicos-uci/',
  '/es/desfibriladores-hospitalarios/',
  '/es/dotacion-monitoreo-uci/',
  '/es/caminadores-para-adultos/',
  '/es/sillas-de-ruedas/',
  '/es/torres-laparoscopia/',
  '/es/esterilizacion/',
  '/es/imagenologia/',
  '/es/imagenologia/rayos-x-digital/',
  '/es/imagenologia/arco-en-c/',
  '/es/imagenologia/mamografia-digital/',
  '/es/esterilizacion/autoclaves-hospitalarios/',
  '/es/distribuidores-de-robots-e-ingenieria-robotica-en-colombia-y-latinoamerica/',
  '/es/conocimiento/robots-en-colombia/',
  '/es/repuestos-equipos-biomedicos/',
  '/es/conocimiento/repuestos-accesorios-monitor-signos-vitales/',
  '/es/robotica-rehabilitacion/comunicacion-videollamada/',
  '/es/compras-publicas/',
  '/es/camas-hospitalarias/',
  '/es/conocimiento/como-elegir-cama-hospitalaria-electrica/',
  '/es/conocimiento/robot-recepcion-o-entrega-que-revisar/',
  '/es/conocimiento/sala-rayos-x-licencia-colombia/',
  '/es/conocimiento/cama-manual-electrica-o-uci/',
  '/es/conocimiento/dimensionar-autoclave-central-esterilizacion/',
  '/es/conocimiento/monitor-signos-vitales-por-servicio/',
  '/es/conocimiento/sisdis-reporte-precios-dispositivos-medicos/',
  '/es/registro-sanitario-invima-fabricantes/',
  '/es/conocimiento/clasificacion-riesgo-dispositivos-medicos/',
  '/es/conocimiento/renovacion-modificacion-registro-invima/',
  '/es/conocimiento/caminadores-para-adultos-guia-compra-colombia/',
  '/es/conocimiento/guia-monitores-multiparametricos-uci/',
  '/es/proyectos/',
  '/es/servicios/',
  '/es/catalogo/',
  '/es/nosotros/',
  '/es/contacto/',
  '/es/financiacion/',
]);

function withTrailingSlash(path) {
  const [baseAndQuery, hash = ''] = path.split('#', 2);
  const [base, query = ''] = baseAndQuery.split('?', 2);
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`;
}

function getLocalizedPath(path, targetLocale) {
  const normalized = withTrailingSlash(path.startsWith('/') ? path : `/${path}`);
  const fullPair = FULL_PATH_PAIRS.find(pair => pair.es === normalized || pair.en === normalized);
  if (fullPair) return fullPair[targetLocale];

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
    const cms = origenEn
      ? (Object.entries(SLUG_TEMA_EN).find(([, publico]) => publico === segments[2])?.[0] ??
        segments[2])
      : segments[2];
    segments[2] = targetLocale === 'en' ? (SLUG_TEMA_EN[cms] ?? cms) : cms;
  }

  return withTrailingSlash(`/${targetLocale}/${segments.join('/')}`);
}

function pathnameFromUrl(url) {
  return new URL(url).pathname;
}

function esPathname(pathname) {
  if (pathname.startsWith('/es/') || pathname === '/es/') return pathname;
  return getLocalizedPath(pathname, 'es');
}

function isHighPriority(pathname) {
  return HIGH_PRIORITY_ES_PATHS.has(esPathname(pathname));
}

function hreflangLinks(pathname) {
  if (INVIMA_LANDING_PATH_SET.has(pathname)) {
    const es = `${SITE}${INVIMA_LANDING_PATHS.es}`;
    const links = [
      { url: es, lang: 'es' },
      { url: es, lang: 'es-CO' },
    ];
    for (const locale of ['en', 'zh', 'pt', 'ja', 'de', 'ko']) {
      links.push({
        url: `${SITE}${INVIMA_LANDING_PATHS[locale]}`,
        lang: INVIMA_LANDING_HREFLANG[locale],
      });
    }
    links.push({ url: `${SITE}${INVIMA_LANDING_PATHS.en}`, lang: 'x-default' });
    return links;
  }
  if (RUTAS_SOLO_ES.has(pathname)) return undefined;
  if (pathname.includes('/repuestos-accesorios-monitor-signos-vitales')) {
    const esPath = '/es/conocimiento/repuestos-accesorios-monitor-signos-vitales/';
    return [
      { url: `${SITE}${esPath}`, lang: 'es' },
      { url: `${SITE}${esPath}`, lang: 'es-CO' },
      { url: `${SITE}${esPath}`, lang: 'x-default' },
    ];
  }
  if (!/^\/(es|en|zh|pt|ja|de|ko)(\/|$)/.test(pathname)) return undefined;
  const esPath = getLocalizedPath(pathname, 'es');
  const enPath = getLocalizedPath(pathname, 'en');
  return [
    { url: `${SITE}${esPath}`, lang: 'es' },
    { url: `${SITE}${esPath}`, lang: 'es-CO' },
    { url: `${SITE}${enPath}`, lang: 'en' },
    { url: `${SITE}${esPath}`, lang: 'x-default' },
  ];
}

function priorityFor(pathname) {
  if (pathname === '/es/' || pathname === '/en/') return 1;
  if (INVIMA_LANDING_PATH_SET.has(pathname)) return 0.9;
  if (isHighPriority(pathname)) return 0.9;
  if (/\/(?:es|en)\/(?:familias|families)\//.test(pathname)) return 0.85;
  if (/\/(?:es|en)\/(?:fabricantes|manufacturers)\//.test(pathname)) return 0.8;
  if (/\/(?:es|en)\/(?:conocimiento|knowledge)\//.test(pathname)) return 0.75;
  if (/\/(?:es|en)\/(?:productos|products)\//.test(pathname)) return 0.65;
  if (/\/(?:es|en)\/(?:ciudades|cities)\//.test(pathname)) return 0.5;
  if (/\/(?:es|en)\/legal\//.test(pathname)) return 0.4;
  return 0.7;
}

function changefreqFor(pathname) {
  if (pathname === '/es/' || pathname === '/en/') return 'weekly';
  if (isHighPriority(pathname)) return 'weekly';
  if (/\/(?:es|en)\/(?:conocimiento|knowledge)\//.test(pathname)) return 'weekly';
  if (/\/(?:es|en)\/(?:familias|families)\//.test(pathname)) return 'weekly';
  if (/\/(?:es|en)\/(?:productos|products)\//.test(pathname)) return 'monthly';
  if (/\/(?:es|en)\/legal\//.test(pathname)) return 'yearly';
  return 'monthly';
}

/** @param {import('@astrojs/sitemap').SitemapItem} item */
export function serializeSitemapItem(item) {
  const pathname = pathnameFromUrl(item.url);
  const links = hreflangLinks(pathname);
  const known = lastmodForPathname(pathname);
  const next = {
    ...item,
    priority: priorityFor(pathname),
    changefreq: changefreqFor(pathname),
    ...(links ? { links } : {}),
  };
  if (known) next.lastmod = known;
  else delete next.lastmod;
  return next;
}

/** @param {import('@astrojs/sitemap').SitemapItem} item */
export function chunkProducts(item) {
  const pathname = pathnameFromUrl(item.url);
  if (/\/(?:productos|products)\//.test(pathname)) return serializeSitemapItem(item);
  return undefined;
}

/** @param {import('@astrojs/sitemap').SitemapItem} item */
export function chunkKnowledge(item) {
  const pathname = pathnameFromUrl(item.url);
  if (/\/(?:conocimiento|knowledge)\//.test(pathname)) return serializeSitemapItem(item);
  return undefined;
}

export const sitemapIntegrationOptions = {
  filter: undefined, // set in astro.config.mjs (needs isIndexableSitemapUrl)
  entryLimit: 500,
  serialize: serializeSitemapItem,
  chunks: {
    products: chunkProducts,
    knowledge: chunkKnowledge,
  },
  namespaces: {
    news: false,
    xhtml: true,
    image: false,
    video: false,
  },
};
