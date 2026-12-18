/**
 * Helpers de SEO: title, description, canonical, JSON-LD.
 * Solo datos reales — nunca inventa specs, precios ni testimonios.
 */

import type { Locale } from '../i18n/utils';
import {
  IME_EMAIL,
  IME_LOCALITY,
  IME_REGION,
  IME_SAME_AS,
  IME_STREET,
  IME_WHATSAPP_TEL,
} from './contacto-oficial';
import { nivelDisponibilidad } from './disponibilidad-producto';
import { normalizarEspecificaciones } from './especificaciones';
import { formatMoneda, normalizarMoneda, tienePrecioPublico } from './format';
import { DESCRIPCION_ORGANIZACION, KNOWS_ABOUT_OFERTA } from '../data/identidad-publica';
import { esFichaZuowei, fichaZuoweiSinVenta, specMencionaInvima } from './zuowei-sin-venta';

const SITE = 'https://i-me.com.co';
/** Nodo único de la empresa. Las páginas lo referencian; no se duplica. */
export const ORGANIZATION_ID = `${SITE}/#organization`;

export function organizationReference(): { '@id': string } {
  return { '@id': ORGANIZATION_ID };
}
const BRAND = 'I-ME';
const LOGO = `${SITE}/assets/img/logo-ime-site.webp`;
const OG_IMAGE_VERSION = '20260629e';

interface SeoPageMeta {
  title: string;
  description: string;
  canonical: string;
  ogImage: string;
}

function buildVersionedOgImage(path: string): string {
  return `${SITE}${path}?v=${OG_IMAGE_VERSION}`;
}

/**
 * Meta description ≤ maxLength, siempre en límite de palabra y sin «…».
 * Si no hay espacio (un solo token), recorta el token: no hay límite de palabra.
 */
export function truncateMetaDescription(value: string, maxLength = 155): string {
  const clean = value.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const boundary = clean.lastIndexOf(' ', maxLength);
  const cut = boundary > 0 ? boundary : maxLength;
  return clean
    .slice(0, cut)
    .trim()
    .replace(/[,;:]+$/u, '')
    .trim();
}

function compactMetaLead(value: string, maxLength: number): string {
  const clean = value.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const punctuationBoundaries = ['.', ';', ':', ','].map(char =>
    clean.lastIndexOf(char, maxLength)
  );
  const boundary = Math.max(...punctuationBoundaries);
  if (boundary > 56) return clean.slice(0, boundary).trim();
  return truncateMetaDescription(clean, maxLength);
}

const DEFAULT_OG_IMAGE = buildVersionedOgImage('/assets/img/og-default-ime.png');
const INSTITUTIONAL_OG_IMAGE = buildVersionedOgImage('/assets/img/og-institutional-ime.png');

export function getDefaultOgImage(): string {
  return DEFAULT_OG_IMAGE;
}

export function getInstitutionalOgImage(): string {
  return INSTITUTIONAL_OG_IMAGE;
}

export function buildPageTitle(pageTitle: string): string {
  if (!pageTitle) return `${BRAND} — Equipos Biomédicos`;
  const cleaned = pageTitle
    .replace(/\s*\|\s*I-ME(?:\s*International(?:\s+Medical(?:\s+Enterprise)?)?)?\s*$/gi, '')
    .replace(/\s*—\s*I-ME\s*$/gi, '')
    .trim();
  if (!cleaned) return `${BRAND} — Equipos Biomédicos`;
  // Idempotent: never append brand twice (fixes "… | I-ME | I-ME" on family hubs).
  if (/(?:^|\|\s*)I-ME(?:\s|$)/i.test(cleaned) && cleaned.length <= 70) {
    return cleaned;
  }
  return `${cleaned} | ${BRAND}`;
}

/** Soft max for SERP title display (~65 chars including brand). */
export const PRODUCT_TITLE_MAX = 65;

/** Below this many characters (brand suffix included) a product title is too thin to rank. */
export const PRODUCT_TITLE_MIN = 30;

/**
 * Absolute ceiling. Between PRODUCT_TITLE_MAX and this, we keep the full product
 * name instead of truncating: a slightly long title still ranks, a title that lost
 * its reference code collides with every sibling product.
 */
const PRODUCT_TITLE_HARD_MAX = 77;

function stripTrailingBrand(name: string): string {
  return name.replace(/\s*\|\s*I-ME\s*$/i, '').trim();
}

function includesLoose(haystack: string, needle: string, locale: Locale): boolean {
  const h = haystack.toLocaleLowerCase(locale);
  const n = needle.toLocaleLowerCase(locale).trim();
  if (!n) return false;
  if (h.includes(n)) return true;
  const words = n.split(/\s+/).filter(w => w.length > 3);
  if (words.length > 0 && words.every(w => h.includes(w))) return true;
  const tokens = words.length > 0 ? words : [n];
  for (const w of tokens) {
    const stem = w.replace(/es$/i, '').replace(/s$/i, '');
    if (stem.length > 3 && h.includes(stem)) return true;
  }
  return false;
}

const DANGLING_WORDS =
  /\s+(con|de|del|la|el|los|las|un|una|y|e|o|u|ni|al|a|para|por|en|sin|tipo|sobre|entre|desde|hasta|with|and|or|for|the|a|an|of|to|in|on)$/i;

/** A trailing "Ref."/"Mod." with no code after it reads as a broken title. */
const DANGLING_REF = /[\s,–-]*\b(ref|mod|modelo|model)\.?$/i;

function stripDangling(value: string): string {
  let out = value.trim();
  let previous = '';
  while (out !== previous) {
    previous = out;
    out = out.replace(DANGLING_REF, '').replace(DANGLING_WORDS, '').trim();
  }
  return out;
}

function shortenTitlePart(value: string, maxLen: number): string {
  const clean = value.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.lastIndexOf(' ', maxLen - 1);
  const sliced = clean.slice(0, cut > maxLen * 0.55 ? cut : maxLen).trim();
  return stripDangling(sliced);
}

/** Model/reference token: carries a digit, e.g. SKB041-1, SK-A2, IP-200, T75. */
const MODEL_CODE_TOKEN = /^[\p{L}\p{N}][\p{L}\p{N}./+-]*$/u;

function findModelCodeIndex(tokens: readonly string[]): number {
  for (let i = tokens.length - 1; i >= 0; i -= 1) {
    const token = tokens[i]!;
    if (token.length <= 20 && /\d/.test(token) && MODEL_CODE_TOKEN.test(token)) return i;
  }
  return -1;
}

/**
 * Truncate a product name without ever dropping its reference code.
 *
 * The code is the only token that distinguishes sibling products (SK-A2 vs SK-A3),
 * so a naive right-side cut collapsed dozens of PDPs onto one identical title.
 */
function shortenProductName(name: string, maxLen: number): string {
  const clean = name.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;

  const tokens = clean.split(' ');
  const codeIndex = findModelCodeIndex(tokens);
  if (codeIndex <= 0) return shortenTitlePart(clean, maxLen);

  const code = tokens[codeIndex]!;
  const headBudget = maxLen - code.length - 1;
  if (headBudget < 10) return code.slice(0, maxLen);

  const head = shortenTitlePart(tokens.slice(0, codeIndex).join(' '), headBudget);
  return head ? `${head} ${code}` : code;
}

/**
 * Shortest fragment of the product name that separates it from its siblings:
 * the model code when there is one, otherwise the trailing qualifier
 * ("Talla L/XL", "Color Bronce").
 */
function productDiscriminator(nombre: string, marca?: string | null): string {
  const clean = stripTrailingBrand(nombre)
    .replace(marca ? new RegExp(`\\s*${escapeRegExp(marca)}\\s*$`, 'i') : /$^/, '')
    .replace(/\s+/g, ' ')
    .trim();
  const tokens = clean.split(' ').filter(Boolean);
  if (tokens.length === 0) return '';

  const codeIndex = findModelCodeIndex(tokens);
  if (codeIndex >= 0) return tokens[codeIndex]!;

  return tokens.slice(-2).join(' ');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeCategoriaLabel(categoria: string): string {
  return categoria
    .split(/[|/·•]/)[0]!
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Primeras palabras del nombre que dicen qué es el equipo, sin color, talla ni marca.
 * No traduce ni añade términos que no estén en el nombre.
 */
function tipoVisible(nombre: string, referencia?: string | null): string {
  let clean = stripTrailingBrand(nombre).replace(/\s+/g, ' ').trim();
  if (referencia) {
    const re = new RegExp(`\\b${escapeRegExp(referencia)}\\b`, 'i');
    clean = clean.replace(re, ' ').replace(/\s+/g, ' ').trim();
  }
  const stop = new Set([
    'con',
    'en',
    'color',
    'talla',
    'ref',
    'referencia',
    'modelo',
    'mod',
    'standard',
    'with',
    'for',
    'kp',
    'tipo',
    'serie',
  ]);
  const tokens = clean.split(' ').filter(Boolean);
  const kept: string[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i]!;
    const low = token.toLocaleLowerCase().replace(/\.$/, '');
    if (kept.length >= 2 && stop.has(low)) break;
    kept.push(token);
    if (kept.length >= 4) break;
    const next = tokens[i + 1]?.toLocaleLowerCase().replace(/\.$/, '') ?? '';
    // «3 funciones» es un solo tipo. Cortar en el número deja «Cama Eléctrica 3».
    const completaNumero =
      /^\d+$/.test(low) && /^(funcion|funciones|function|functions)$/.test(next);
    if (kept.length >= 3 && low !== 'de' && low !== 'del' && low !== 'of' && !completaNumero) break;
  }
  while (kept.length > 0 && /^(de|del|of|the|con|en|with)$/i.test(kept[kept.length - 1]!)) {
    kept.pop();
  }
  return kept.join(' ');
}

/**
 * PDP title: `{nombre} | {categoría} | I-ME` when it fits.
 * Never declares a regulatory status unless it exists in that product's data.
 */
export function buildProductoPageTitle(
  nombre: string,
  locale: Locale,
  categoria?: string,
  marca?: string | null,
  primaryIntent?: string
): string {
  const brandSuffix = ` | ${BRAND}`;
  let name = stripDangling(stripTrailingBrand(nombre));
  // A very short name ("Cama Manual K3k") carries neither keyword nor manufacturer.
  // Add the manufacturer only then — and only when the name lacks it — so the many titles
  // that already read well are left untouched.
  const marcaClean = marca?.trim();
  if (
    marcaClean &&
    name.length + brandSuffix.length < PRODUCT_TITLE_MIN &&
    !includesLoose(name, marcaClean, locale)
  ) {
    name = `${name} ${marcaClean}`;
  }

  const cat = categoria ? normalizeCategoriaLabel(categoria) : '';
  const intent = primaryIntent?.trim() ?? '';
  const catUsable = Boolean(cat) && !includesLoose(name, cat, locale);
  const intentUsable =
    Boolean(intent) &&
    !includesLoose(name, intent, locale) &&
    !(cat && includesLoose(cat, intent, locale));

  // A middle segment is only worth it whole: a half-cut category ("Mobiliario
  // hospitalario e") adds no keyword and reads as a bug.
  const middleCandidates: string[] = [];
  if (catUsable) middleCandidates.push(cat);
  if (intentUsable) middleCandidates.push(intent);

  for (const middle of middleCandidates) {
    const full = `${name} | ${middle}${brandSuffix}`;
    if (full.length <= PRODUCT_TITLE_MAX) return full;
  }

  // Uniqueness beats length: keep the untruncated name while it stays sane.
  const nameOnly = `${name}${brandSuffix}`;
  if (nameOnly.length <= PRODUCT_TITLE_HARD_MAX) return nameOnly;

  return `${shortenProductName(name, PRODUCT_TITLE_HARD_MAX - brandSuffix.length)}${brandSuffix}`;
}

/**
 * Contenido de la meta `robots`. Las vistas previas de PR se construyen con PUBLIC_NOINDEX=1:
 * son copias de prueba servidas en el dominio de producción y nada de lo que publican debe
 * indexarse, aunque la página no pida noindex por sí misma.
 */
/**
 * Paginación `/pagina/N/` con N>1 usa noindex, follow (`followWhenNoindex`).
 * La página 1 sigue indexable. Esas URLs salen del sitemap.
 * Una vista previa (PUBLIC_NOINDEX) sigue en noindex, nofollow.
 */
export function resolveRobotsContent(
  noindex: boolean | undefined = false,
  noindexBuild: boolean = import.meta.env['PUBLIC_NOINDEX'] === '1',
  followWhenNoindex: boolean = false
): string {
  if (noindexBuild) return 'noindex, nofollow';
  if (noindex) return followWhenNoindex ? 'noindex, follow' : 'noindex, nofollow';
  return 'index, follow, max-image-preview:large';
}

export function buildCanonical(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const [baseAndQuery, hash = ''] = normalized.split('#', 2);
  const [base, query = ''] = baseAndQuery.split('?', 2);
  const extensionless = !/\.[^/]+$/.test(base);
  const finalBase = extensionless && !base.endsWith('/') ? `${base}/` : base;
  return `${SITE}${finalBase}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`;
}

export function buildHomeSeo(locale: Locale): SeoPageMeta {
  const isEs = locale === 'es';
  return {
    // Título pedido en arreglos011126 (≤60). La marca va al final; "INVIMA" sin afirmar registro de todas las marcas.
    title: isEs
      ? 'I-ME | Distribuidor de equipos médicos en Colombia'
      : 'I-ME | Medical equipment distributor in Colombia',
    description: isEs
      ? 'I-ME (i-me.com.co): distribuidor de equipos médicos en Colombia. Cotice por WhatsApp +57 313 724 7353.'
      : 'I-ME (i-me.com.co): medical equipment distributor in Colombia. Quote via WhatsApp +57 313 724 7353.',
    canonical: buildCanonical(`/${locale}/`),
    ogImage: DEFAULT_OG_IMAGE,
  };
}

/** About/nosotros — captura consultas de marca (i-me.com, ime, i me) en GSC. */
export function buildAboutSeo(locale: Locale): SeoPageMeta {
  const isEs = locale === 'es';
  return {
    title: isEs
      ? 'I-ME | i-me.com.co — International Medical Enterprise Colombia'
      : 'I-ME | i-me.com.co — International Medical Enterprise Colombia',
    description: isEs
      ? 'I-ME (IME, i-me.com.co): empresa colombiana de equipos biomédicos, importación INVIMA, soporte técnico y financiamiento para hospitales y clínicas desde Medellín, Antioquia.'
      : 'I-ME (IME, i-me.com.co): Colombian biomedical equipment company — INVIMA imports, technical support and financing for hospitals and clinics from Medellín, Antioquia.',
    canonical: buildCanonical(isEs ? '/es/nosotros' : '/en/about'),
    ogImage: INSTITUTIONAL_OG_IMAGE,
  };
}

/**
 * Snippet que anuncia un precio o una ausencia de precio y no da la cifra publicada.
 * En una ficha con precio público, «Cotice» / «sin precio» / «sin cifra inventada» también se descarta.
 */
const SNIPPET_MATA_CLICS =
  /\bon request\b|\bno public price\b|\bsin precio\b|\bsin cifra inventada\b|\bcotice\b|\|\s*precio\s*\||\|\s*priced\s*\|/i;

export function buildProductoSeo(
  producto: {
    nombre: string;
    descripcion_corta: string | null;
    imagen_principal: string | null;
    slug: string;
    seo_keywords?: string[];
    /** Precio ya visible en la ficha, con IVA incluido. No se recalcula. */
    precio?: number | null;
    moneda?: string | null;
    /** Modelo o referencia tal como figura en la ficha. */
    referencia?: string | null;
  },
  locale: Locale,
  categoria?: string,
  marca?: string | null
): SeoPageMeta {
  const segment = locale === 'en' ? 'products' : 'productos';
  const normalizedExclusions = [producto.nombre, marca, categoria]
    .filter((value): value is string => Boolean(value))
    .map(value => value.trim().toLocaleLowerCase(locale));
  const genericIntent = new Set([
    'quote',
    'cotización',
    'cotizacion',
    'hospital equipment',
    'equipo hospitalario',
    'i-me colombia',
    'ime datasheet',
  ]);
  const primaryIntent =
    (producto.seo_keywords ?? [])
      .map(k => k.trim())
      .filter(Boolean)
      .filter(keyword => !normalizedExclusions.includes(keyword.toLocaleLowerCase(locale)))
      .filter(keyword => !genericIntent.has(keyword.toLocaleLowerCase(locale)))
      .at(0) ??
    (categoria && !includesLoose(producto.nombre, categoria, locale)
      ? categoria.trim()
      : undefined);
  const quoteCta = locale === 'en' ? 'Request a quote from I-ME.' : 'Solicite cotización a I-ME.';
  const precioTexto = tienePrecioPublico(producto.precio)
    ? formatMoneda(producto.precio, producto.moneda, locale)
    : null;
  const esRepuesto = /\brepuestos?\b/i.test(`${producto.nombre} ${producto.slug}`);
  const plazo = esRepuesto
    ? locale === 'en'
      ? 'Delivery is subject to availability after the order.'
      : 'Plazo de entrega sujeto a disponibilidad tras el pedido.'
    : locale === 'en'
      ? 'Delivery in under 10 business days.'
      : 'Entrega en menos de 10 días hábiles.';
  const precioFrase = precioTexto
    ? locale === 'en'
      ? `${precioTexto} with 19% VAT included. ${plazo}`
      : `${precioTexto} con IVA 19% incluido. ${plazo}`
    : '';
  // Sibling products frequently share one generic `descripcion_corta` (the same
  // paragraph for four belt sizes). Leading with the product name is what keeps
  // each meta description distinct.
  const rawDescription = producto.descripcion_corta?.trim() || producto.nombre.trim();
  const discriminator = productDiscriminator(producto.nombre, marca);
  const descriptionIsDistinct =
    !discriminator ||
    rawDescription.toLocaleLowerCase(locale).includes(discriminator.toLocaleLowerCase(locale));
  const baseDescription = descriptionIsDistinct
    ? rawDescription
    : `${producto.nombre.trim()}. ${rawDescription}`;
  const contacto = 'WhatsApp +57 313 724 7353.';
  const description = precioFrase
    ? metaConCola(
        baseDescription,
        precioFrase,
        [primaryIntent ? `${primaryIntent}.` : '', contacto].filter(Boolean).join(' ')
      )
    : metaConCola(
        baseDescription,
        primaryIntent ? `${primaryIntent}.` : quoteCta,
        primaryIntent ? quoteCta : ''
      );
  const ogImage = producto.imagen_principal
    ? producto.imagen_principal.startsWith('http')
      ? producto.imagen_principal
      : `${SITE}${producto.imagen_principal}`
    : DEFAULT_OG_IMAGE;
  return {
    title: tituloSdlD0450(
      tituloConReferencia(
        producto.nombre,
        locale,
        categoria,
        marca,
        primaryIntent,
        producto.referencia,
        precioTexto
      ),
      producto.slug,
      locale,
      producto.nombre,
      marca
    ),
    description,
    canonical: buildCanonical(`/${locale}/${segment}/${producto.slug}`),
    ogImage,
  };
}

/**
 * Reserva la cola (precio publicado o CTA) y recorta el lead si no cabe en 155.
 * La cifra no se corta: es lo que el resultado de búsqueda tiene que mostrar.
 */
function metaConCola(lead: string, obligatoria: string, opcional: string): string {
  const cierre = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return '';
    return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
  };
  const juntar = (cuerpo: string, cola: string) => {
    const cabeza = cierre(cuerpo);
    if (!cabeza) return cola.length <= 155 ? cola : null;
    const texto = cola ? `${cabeza} ${cola}` : cabeza;
    return texto.length <= 155 ? texto : null;
  };
  // Margen de 2: el punto que cierra el lead y el espacio antes de la cola.
  const recortar = (cola: string) =>
    stripDangling(compactMetaLead(lead, Math.max(24, 153 - cola.length)));
  const abreConFunciones = /^\s*.{0,80}?\bfunciones?\b/i.test(lead);
  const juntaSiConserva = (cuerpo: string, cola: string) => {
    if (abreConFunciones && cuerpo && !/\bfunciones?\b/i.test(cuerpo)) return null;
    return juntar(cuerpo, cola);
  };
  const colaCompleta = [obligatoria, opcional].filter(Boolean).join(' ');
  return (
    juntaSiConserva(recortar(colaCompleta), colaCompleta) ??
    juntaSiConserva(recortar(obligatoria), obligatoria) ??
    truncateMetaDescription(obligatoria || lead)
  );
}

/**
 * Título de ficha ≤60: tipo + referencia publicada + precio, si caben.
 * Sin referencia no se acorta el nombre: dos sillas no pueden compartir título.
 */
function tituloConReferencia(
  nombre: string,
  locale: Locale,
  categoria: string | undefined,
  marca: string | null | undefined,
  primaryIntent: string | undefined,
  referencia: string | null | undefined,
  precioTexto: string | null
): string {
  const base = buildProductoPageTitle(nombre, locale, categoria, marca, primaryIntent);
  const ref = referencia?.trim() ?? '';
  if (!ref && !precioTexto) return base;
  const tipo = ref ? tipoVisible(nombre, ref) : '';
  const head = tipo && ref && !includesLoose(tipo, ref, locale) ? `${tipo} ${ref}` : tipo;
  const marcaSuffix = ` | ${BRAND}`;
  if (precioTexto) {
    const cola = ` | ${precioTexto}${marcaSuffix}`;
    const presupuesto = 60 - cola.length;
    const candidatos = [head, ref, stripDangling(stripTrailingBrand(nombre))].filter(Boolean);
    for (const candidato of candidatos) {
      const cabeza =
        candidato.length <= presupuesto
          ? candidato
          : shortenTitlePart(candidato, Math.max(presupuesto, 0));
      if (!cabeza || presupuesto < 4) continue;
      const titulo = `${cabeza}${cola}`;
      if (
        titulo.length <= 60 &&
        (!ref || includesLoose(titulo, ref, locale) || titulo.startsWith(ref))
      ) {
        return titulo;
      }
    }
    const minimo = `${ref ? `${ref} | ` : ''}${precioTexto}${marcaSuffix}`;
    if (minimo.length <= 60) return minimo;
  }
  if (head && ref) {
    const sinPrecio = `${head}${marcaSuffix}`;
    if (sinPrecio.length <= 60 && includesLoose(sinPrecio, ref, locale)) return sinPrecio;
  }
  return base;
}

/**
 * El título corto de SDL-D0450 cabe en 60 sin el fabricante: «Esterilizador de mesa»
 * ya llena el cupo de tipoVisible y Saikang queda fuera. Se reincorpora solo en
 * esa ficha, en español, si el resultado sigue en 60. El resto de títulos no cambia.
 */
function tituloSdlD0450(
  titulo: string,
  slug: string,
  locale: Locale,
  nombre: string,
  marca: string | null | undefined
): string {
  if (locale !== 'es' || slug !== 'esterilizador-de-mesa-ref-sdl-d0450-saikang') return titulo;
  const fabricante = marca?.trim() || 'Saikang';
  if (!fabricante || includesLoose(titulo, fabricante, locale)) return titulo;
  if (!includesLoose(nombre, fabricante, locale)) return titulo;
  const conMarca = titulo.replace(/\s*\|\s*I-ME\s*$/i, ` ${fabricante} | I-ME`);
  return conMarca.length <= 60 ? conMarca : titulo;
}

/**
 * El copy editorial gana salvo cuando esconde la cifra publicada o dice
 * «precio» / «on request» sin un número. En ese caso se usa el snippet generado.
 */
export function resolverSeoFicha(
  base: SeoPageMeta,
  copy?: { title: string; description: string } | null,
  precioVisible?: string | null
): SeoPageMeta {
  if (!copy) return base;
  const blob = `${copy.title} ${copy.description}`;
  const mataClics = SNIPPET_MATA_CLICS.test(blob);
  const cifra = precioVisible?.trim() ?? '';
  const omitePrecio = cifra.length > 0 && !blob.includes(cifra);
  if (mataClics || omitePrecio) return base;
  return {
    ...base,
    title: copy.title,
    description: truncateMetaDescription(copy.description),
  };
}

export function buildCatalogoSeo(locale: Locale): SeoPageMeta {
  return {
    title:
      locale === 'es'
        ? 'Catálogo de equipos biomédicos certificados | Monitores, UCI y cirugía | I-ME'
        : 'Certified biomedical equipment catalog | Monitors, ICU and surgery | I-ME',
    description:
      locale === 'es'
        ? 'Explora equipos biomédicos certificados para monitores UCI, cardiología, sala de cirugía, neonatología, ultrasonido, anestesia, bombas y cuidados críticos.'
        : 'Explore certified biomedical equipment for ICU monitors, cardiology, operating room, neonatology, ultrasound, anesthesia, pumps and critical care.',
    canonical: buildCanonical(locale === 'es' ? '/es/catalogo' : '/en/catalog'),
    ogImage: DEFAULT_OG_IMAGE,
  };
}

export function buildServiciosSeo(locale: Locale): SeoPageMeta {
  return {
    title:
      locale === 'es'
        ? 'Servicios biomédicos en Colombia | venta, soporte técnico y financiamiento | I-ME'
        : 'Health sector equipment renewal services | I-ME',
    description: truncateMetaDescription(
      locale === 'es'
        ? 'Instalación con calibración incluida, mantenimiento y soporte técnico de equipos biomédicos en Colombia. Venta y financiamiento para hospitales y clínicas.'
        : 'Installation with calibration included, maintenance and support for biomedical equipment in Colombia. Sales and financing for hospitals and clinics.'
    ),
    canonical: buildCanonical(locale === 'es' ? '/es/servicios' : '/en/services'),
    ogImage: DEFAULT_OG_IMAGE,
  };
}

/** FAQ visible + schema para queries B2B EN en GSC (renewal / leading company). */
export function buildServiciosFaqItems(locale: Locale): Array<{ q: string; a: string }> {
  if (locale === 'en') {
    return [
      {
        q: 'Is I-ME a leading company in the health sector in Colombia?',
        a: 'I-ME International Medical Enterprise is a Colombian biomedical distributor focused on hospitals and clinics — equipment sales, technical support and institutional financing from Medellín, Antioquia.',
      },
      {
        q: 'Does I-ME support medical device renewal in Colombia?',
        a: 'Yes. We advise on replacing monitors, imaging, ventilation and critical-care fleets with documented references, installation scope, training and support defined in a formal proposal.',
      },
      {
        q: 'What services does I-ME offer healthcare institutions?',
        a: 'Sales and distribution, technical support, flexible financing and comprehensive biomedical advisory — always confirmed per SKU and institution in the formal quote.',
      },
    ];
  }
  return [
    {
      q: '¿Qué servicios ofrece I-ME a instituciones de salud?',
      a: 'Venta y distribución de equipos biomédicos, soporte técnico, financiamiento flexible y asesoría integral — siempre confirmados por referencia e institución en la propuesta formal.',
    },
    {
      q: '¿I-ME acompaña renovación de equipos médicos?',
      a: 'Sí. Orientamos reemplazo de monitores, imagen, ventilación y flotas críticas con referencias documentadas, alcance de instalación, capacitación y soporte en propuesta formal.',
    },
    {
      q: '¿Los equipos tienen respaldo INVIMA?',
      a: 'La documentación regulatoria aplicable se confirma por referencia y en la propuesta de compra; no prometemos registros genéricos sin evidencia del SKU.',
    },
  ];
}

function textoPlanoFaq(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * FAQPage solo con pares visibles y no vacíos. Sin preguntas no se emite el
 * nodo: un FAQPage vacío hace que Search Console se quede en las migas.
 * `pageUrl` identifica la página para que el nodo no quede huérfano en @graph.
 */
export function buildFaqJsonLd(
  items: Array<{ q: string; a: string }>,
  pageUrl?: string
): Record<string, unknown> | null {
  const pares = items
    .map(item => ({ q: textoPlanoFaq(item.q), a: textoPlanoFaq(item.a) }))
    .filter(item => item.q.length > 0 && item.a.length > 0);
  if (pares.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    ...(pageUrl ? { '@id': `${pageUrl}#faq`, url: pageUrl, mainEntityOfPage: pageUrl } : {}),
    mainEntity: pares.map(item => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

function postalAddress(streetAddress: string, addressLocality: string): Record<string, unknown> {
  return {
    '@type': 'PostalAddress',
    streetAddress,
    addressLocality,
    addressRegion: IME_REGION,
    addressCountry: 'CO',
  };
}

/**
 * JSON-LD Organization + MedicalBusiness.
 * `address` y el teléfono son la sede operativa actual (Medellín).
 * El domicilio registrado ante la Cámara de Comercio Aburrá Sur va en `location`.
 */
export function buildOrganizationJsonLd(catalogItemCount?: number): Record<string, unknown> {
  const contactPoint = (contactType: string): Record<string, unknown> => ({
    '@type': 'ContactPoint',
    telephone: IME_WHATSAPP_TEL,
    email: IME_EMAIL,
    contactType,
    availableLanguage: ['es', 'en'],
    areaServed: 'CO',
  });
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'LocalBusiness', 'MedicalBusiness'],
    '@id': ORGANIZATION_ID,
    name: 'I-ME International Medical Enterprise S.A.S.',
    legalName: 'International Medical Enterprise IME S.A.S.',
    alternateName: [
      'I-ME',
      'I-ME Biomedical',
      'IME',
      'I ME',
      'i-me.com',
      'i-me.com.co',
      'i.me.com',
    ],
    url: `${SITE}/es/`,
    logo: {
      '@type': 'ImageObject',
      url: LOGO,
      width: 200,
      height: 60,
    },
    image: `${SITE}/assets/img/ime-equipos-biomedicos-colombia-institucional.webp`,
    email: IME_EMAIL,
    telephone: IME_WHATSAPP_TEL,
    taxID: '901871720-1',
    foundingDate: '2024-09-18',
    identifier: [
      {
        '@type': 'PropertyValue',
        propertyID: 'NIT',
        value: '901871720-1',
      },
      {
        '@type': 'PropertyValue',
        propertyID: 'Matrícula mercantil',
        value: '277293 – Cámara de Comercio Aburrá Sur',
      },
    ],
    address: postalAddress(IME_STREET, IME_LOCALITY),
    location: [
      {
        '@type': 'Place',
        name: 'Sede operativa',
        address: postalAddress(IME_STREET, IME_LOCALITY),
      },
      {
        '@type': 'Place',
        name: 'Domicilio registrado (Cámara de Comercio Aburrá Sur)',
        address: postalAddress('Calle 28 Sur 29 83', 'Envigado'),
      },
    ],
    contactPoint: [contactPoint('sales'), contactPoint('customer service')],
    sameAs: [...IME_SAME_AS],
    areaServed: {
      '@type': 'Country',
      name: 'Colombia',
    },
    description: DESCRIPCION_ORGANIZACION,
    knowsAbout: [
      'Equipos biomédicos',
      'Monitores multiparamétricos',
      'Desfibriladores',
      'Equipos de ultrasonido',
      'Ventiladores mecánicos',
      'Equipos de anestesia',
      'Caminadores para adultos',
      'Sillas de ruedas',
      'Konfort Plus',
      'Registro INVIMA',
      'Certificación CE',
      'Mantenimiento preventivo de equipos médicos',
      'Financiamiento de tecnología médica',
      'Distribución de equipos hospitalarios en Colombia',
      ...KNOWS_ABOUT_OFERTA,
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Catálogo de Equipos Biomédicos I-ME',
      url: `${SITE}/es/catalogo/`,
      ...(typeof catalogItemCount === 'number' && catalogItemCount >= 0
        ? { numberOfItems: catalogItemCount }
        : {}),
    },
  };
}

/**
 * JSON-LD WebSite con SearchAction — habilita sitelinks search en Google.
 */
export function buildWebSiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    url: `${SITE}/es/`,
    name: 'I-ME International Medical Enterprise',
    alternateName: ['I-ME', 'IME', 'I ME', 'i-me.com', 'i-me.com.co'],
    description:
      'Catálogo de equipos biomédicos, soporte técnico, financiamiento y asesoría para instituciones de salud en Colombia',
    inLanguage: ['es-CO', 'en'],
    publisher: { '@id': `${SITE}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE}/es/catalogo/?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export interface FichaSchemaInput {
  nombre: string;
  descripcion_corta: string;
  descripcion_larga?: string | null;
  imagen_principal: string | null;
  slug: string;
  precio?: number | null | undefined;
  moneda?: string | null;
  disponible?: boolean;
  stock?: number | null;
  fulfillment_mode?: string | null;
  mpn?: string | null;
  sku?: string | null;
  especificaciones?: unknown[];
  especificaciones_en?: unknown[];
}

export interface ProductSchemaOffer {
  price: number;
  priceCurrency: string;
  valueAddedTaxIncluded?: boolean;
  availability?: string;
}

export interface PublishedProductSchemaInput {
  name: string;
  description?: string | null;
  url: string;
  inLanguage: 'es-CO' | 'en';
  image?: string | string[] | null;
  sku?: string | null;
  mpn?: string | null;
  brand?: string | null;
  category?: string | null;
  additionalProperty?: Array<{ name: string; value: string }>;
  model?: string | null;
  additionalType?: string | null;
  offer?: ProductSchemaOffer | null;
}

function textoVisible(value: string | null | undefined): string | undefined {
  const clean = value
    ?.replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return clean ? clean : undefined;
}

function absolutePublicUrl(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('data:') || trimmed.includes('img-placeholder'))
    return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${SITE}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`;
}

/**
 * Product publicado. Offer solo con un precio numérico ya visible.
 * Sin aggregateRating, review ni gtin. La disponibilidad sigue el texto de la ficha:
 * stock documentado, agotado, o se omite cuando la página pide consultar.
 */
export function buildPublishedProductJsonLd(
  input: PublishedProductSchemaInput
): Record<string, unknown> | null {
  const name = textoVisible(input.name);
  const url = textoVisible(input.url);
  if (!name || !url) return null;

  const node: Record<string, unknown> = {
    '@type': 'Product',
    '@id': `${url}#product`,
    name,
    url,
    inLanguage: input.inLanguage,
  };
  const description = textoVisible(input.description);
  if (description) node.description = description;

  const images = (Array.isArray(input.image) ? input.image : input.image ? [input.image] : [])
    .map(item => absolutePublicUrl(item))
    .filter((item): item is string => Boolean(item));
  if (images.length === 1) node.image = images[0];
  else if (images.length > 1) node.image = images;

  const brand = textoVisible(input.brand);
  if (brand) {
    node.brand = { '@type': 'Brand', name: brand };
    node.manufacturer = { '@type': 'Organization', name: brand };
  }
  const sku = textoVisible(input.sku);
  const mpn = textoVisible(input.mpn);
  if (sku) node.sku = sku;
  if (mpn) node.mpn = mpn;
  const category = textoVisible(input.category);
  if (category) node.category = category;
  const model = textoVisible(input.model);
  if (model) node.model = model;
  const additionalType = textoVisible(input.additionalType);
  if (additionalType) node.additionalType = additionalType;

  const props = (input.additionalProperty ?? []).flatMap(item => {
    const propName = textoVisible(item.name);
    const propValue = textoVisible(item.value);
    if (!propName || !propValue) return [];
    return [{ '@type': 'PropertyValue', name: propName, value: propValue }];
  });
  if (props.length > 0) node.additionalProperty = props;

  const price = input.offer?.price;
  if (typeof price === 'number' && Number.isFinite(price) && price > 0) {
    const offer: Record<string, unknown> = {
      '@type': 'Offer',
      url,
      price,
      priceCurrency: normalizarMoneda(input.offer?.priceCurrency),
      seller: organizationReference(),
    };
    if (input.offer?.valueAddedTaxIncluded === true) offer.valueAddedTaxIncluded = true;
    const availability = textoVisible(input.offer?.availability);
    if (availability) offer.availability = availability;
    node.offers = offer;
  }
  return node;
}

function disponibilidadVisible(producto: FichaSchemaInput): string | undefined {
  const nivel = nivelDisponibilidad({
    disponible: producto.disponible,
    stock: producto.stock,
    precio: producto.precio,
    fulfillment_mode: producto.fulfillment_mode,
  });
  if (nivel === 'no_disponible') return 'https://schema.org/OutOfStock';
  if (nivel === 'stock_documentado') return 'https://schema.org/InStock';
  return undefined;
}

function filasTecnicas(
  producto: FichaSchemaInput,
  locale: Locale,
  opts?: { certificaciones?: string[]; especificaciones?: unknown[] }
): Array<{ name: string; value: string }> {
  const raw =
    opts?.especificaciones ??
    (locale === 'en' &&
    Array.isArray(producto.especificaciones_en) &&
    producto.especificaciones_en.length > 0
      ? producto.especificaciones_en
      : producto.especificaciones) ??
    [];
  const filas = normalizarEspecificaciones(raw)
    .filter(item => !(esFichaZuowei(producto) && specMencionaInvima(item)))
    .map(item => ({ name: item.clave, value: item.valor }));
  if (filas.length > 0) return filas;
  const etiqueta = locale === 'en' ? 'Regulatory / standard' : 'Normativa / certificación';
  return (opts?.certificaciones ?? [])
    .map(item => item.trim())
    .filter(Boolean)
    .filter(item => !(esFichaZuowei(producto) && /invima/i.test(item)))
    .map(value => ({ name: etiqueta, value }));
}

/**
 * JSON-LD Product de una ficha publicada (ES/EN).
 * Offer solo si la ficha muestra un precio público. Cotización y fichas sin venta: sin Offer.
 * No se inventan precios, reseñas ni identificadores que no estén en la ficha.
 */
export function buildProductJsonLd(
  producto: FichaSchemaInput,
  locale: Locale,
  categoria?: string,
  marca?: string | null,
  opts?: {
    certificaciones?: string[];
    familiaSlug?: string;
    model?: string | null;
    especificaciones?: unknown[];
    /** Nombre visible (H1). Si no se pasa, se usa el nombre de catálogo. */
    name?: string | null;
  }
): Record<string, unknown> | null {
  const sinVenta = fichaZuoweiSinVenta(producto);
  const segment = locale === 'en' ? 'products' : 'productos';
  const canonicalUrl = buildCanonical(`/${locale}/${segment}/${producto.slug}`);
  const famSeg = locale === 'en' ? 'families' : 'familias';
  const precioVisible = !sinVenta && tienePrecioPublico(producto.precio) ? producto.precio : null;
  const availability = precioVisible === null ? undefined : disponibilidadVisible(producto);
  const description =
    textoVisible(producto.descripcion_corta) ?? textoVisible(producto.descripcion_larga);
  const mpn = textoVisible(producto.mpn) ?? textoVisible(opts?.model);
  const input: PublishedProductSchemaInput = {
    name: textoVisible(opts?.name) ?? producto.nombre,
    url: canonicalUrl,
    inLanguage: locale === 'en' ? 'en' : 'es-CO',
    additionalProperty: filasTecnicas(producto, locale, opts),
  };
  if (description) input.description = description;
  if (producto.imagen_principal) input.image = producto.imagen_principal;
  if (producto.sku) input.sku = producto.sku;
  if (mpn) input.mpn = mpn;
  if (marca) input.brand = marca;
  if (categoria) input.category = categoria;
  const model = textoVisible(opts?.model);
  if (model) input.model = model;
  if (opts?.familiaSlug) {
    input.additionalType = `${SITE}/${locale}/${famSeg}/${opts.familiaSlug}/`;
  }
  if (precioVisible !== null) {
    input.offer = {
      price: precioVisible,
      priceCurrency: normalizarMoneda(producto.moneda),
      valueAddedTaxIncluded: true,
      ...(availability ? { availability } : {}),
    };
  }
  return buildPublishedProductJsonLd(input);
}

/**
 * JSON-LD para la página de servicios — cuatro Service items bajo un @graph.
 */
export function buildServiciosJsonLd(locale: Locale): Record<string, unknown> {
  const isEs = locale === 'es';
  const pageUrl = `${SITE}/${locale}/${isEs ? 'servicios' : 'services'}`;
  const orgRef = { '@id': `${SITE}/#organization` };

  const servicios = isEs
    ? [
        {
          '@type': 'Service',
          serviceType: 'Venta y distribución de equipos biomédicos',
          name: 'Venta y distribución de equipos biomédicos',
          description:
            'Distribución de equipos médicos para instituciones de salud. La disponibilidad, instalación, capacitación y documentación aplicable se confirman en la propuesta formal.',
          url: `${pageUrl}#venta`,
          provider: orgRef,
          areaServed: { '@type': 'Country', name: 'Colombia' },
        },
        {
          '@type': 'Service',
          serviceType: 'Soporte técnico de equipos biomédicos',
          name: 'Soporte técnico de equipos biomédicos',
          description:
            'Mantenimiento preventivo y correctivo. La calibración va incluida en la instalación. Los tiempos de atención se confirman para cada solicitud.',
          url: `${pageUrl}#soporte`,
          provider: orgRef,
          areaServed: { '@type': 'Country', name: 'Colombia' },
        },
        {
          '@type': 'Service',
          serviceType: 'Financiamiento médico para equipos hospitalarios',
          name: 'Financiamiento médico flexible',
          description:
            'Alternativas de adquisición para instituciones de salud. Tasas, plazos, requisitos y aprobación se definen en cotización; el simulador no constituye una oferta vinculante.',
          url: `${pageUrl}#financiamiento`,
          provider: orgRef,
          areaServed: { '@type': 'Country', name: 'Colombia' },
        },
        {
          '@type': 'Service',
          serviceType: 'Asesoría biomédica integral',
          name: 'Asesoría biomédica integral',
          description:
            'Acompañamiento comercial y técnico para selección, adquisición y gestión de tecnología biomédica. La validación regulatoria se realiza por referencia y documentación vigente.',
          url: `${pageUrl}#asesoria`,
          provider: orgRef,
          areaServed: { '@type': 'Country', name: 'Colombia' },
        },
      ]
    : [
        {
          '@type': 'Service',
          serviceType: 'Medical device renewal and biomedical equipment sales',
          name: 'Medical device renewal and equipment sales',
          description:
            'Installation, maintenance and technical support for biomedical equipment in Colombia. Device renewal, sales and training are confirmed in the formal proposal.',
          url: `${pageUrl}#venta`,
          provider: orgRef,
          areaServed: { '@type': 'Country', name: 'Colombia' },
        },
        {
          '@type': 'Service',
          serviceType: 'Biomedical equipment technical support',
          name: 'Biomedical equipment technical support',
          description:
            'Preventive and corrective maintenance. Calibration is included with installation. Service times are confirmed for each request.',
          url: `${pageUrl}#soporte`,
          provider: orgRef,
          areaServed: { '@type': 'Country', name: 'Colombia' },
        },
        {
          '@type': 'Service',
          serviceType: 'Medical equipment financing',
          name: 'Flexible medical financing',
          description:
            'Acquisition alternatives for healthcare institutions. Rates, terms, requirements and approval are defined in the quote; the simulator is not a binding offer.',
          url: `${pageUrl}#financiamiento`,
          provider: orgRef,
          areaServed: { '@type': 'Country', name: 'Colombia' },
        },
        {
          '@type': 'Service',
          serviceType: 'Comprehensive biomedical advisory',
          name: 'Comprehensive biomedical advisory',
          description:
            'Commercial and technical guidance for biomedical technology selection, acquisition and management. Regulatory validation is confirmed per reference and current documentation.',
          url: `${pageUrl}#asesoria`,
          provider: orgRef,
          areaServed: { '@type': 'Country', name: 'Colombia' },
        },
      ];

  return {
    '@context': 'https://schema.org',
    '@graph': servicios,
  };
}

/**
 * JSON-LD BreadcrumbList — a partir de una lista ordenada {name, url}.
 */
/**
 * ItemList de URLs. No anida Product: un Product sin precio válido
 * invalida los rich results de la página de listado.
 */
export function buildUrlItemList(input: {
  name: string;
  items: Array<{ name: string; url: string }>;
}): Record<string, unknown> {
  return {
    '@type': 'ItemList',
    name: input.name,
    itemListElement: input.items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: item.url,
    })),
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; url: string }>
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * Combina varios bloques JSON-LD en un único <script type="application/ld+json">
 * usando @graph. Aplana bloques que ya tienen @graph propio.
 */
export function combineJsonLd(
  ...blocks: Array<Record<string, unknown> | null | undefined>
): string {
  const nodes: Record<string, unknown>[] = [];
  for (const block of blocks) {
    if (!block) continue;
    const { '@context': _ctx, '@graph': graph, ...rest } = block;
    if (Array.isArray(graph)) {
      nodes.push(...(graph as Record<string, unknown>[]));
    } else if (Object.keys(rest).length > 0) {
      nodes.push(rest);
    }
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes });
}

function stripJsonLdContext(block: Record<string, unknown>): Record<string, unknown> {
  const { '@context': _ctx, ...rest } = block;
  return rest;
}

/** Quita null, undefined y cadenas vacías para no publicar huecos en JSON-LD. */
export function pruneJsonLd<T>(value: T): T | undefined {
  if (value == null) return undefined;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return (trimmed.length > 0 ? trimmed : undefined) as T | undefined;
  }
  if (typeof value === 'number') {
    return (Number.isFinite(value) ? value : undefined) as T | undefined;
  }
  if (typeof value === 'boolean') return value;
  if (Array.isArray(value)) {
    const items = value
      .map(item => pruneJsonLd(item))
      .filter((item): item is NonNullable<typeof item> => item !== undefined);
    return (items.length > 0 ? items : undefined) as T | undefined;
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      const next = pruneJsonLd(item);
      if (next !== undefined) out[key] = next;
    }
    return (Object.keys(out).length > 0 ? out : undefined) as T | undefined;
  }
  return undefined;
}

function isDefiningOrganization(node: unknown): node is Record<string, unknown> {
  if (!node || typeof node !== 'object' || Array.isArray(node)) return false;
  const record = node as Record<string, unknown>;
  if (record['@id'] !== ORGANIZATION_ID) return false;
  const type = record['@type'];
  if (typeof type === 'string') return type.length > 0;
  return Array.isArray(type) && type.some(item => typeof item === 'string' && item.length > 0);
}

function catalogItemCountFrom(node: Record<string, unknown> | undefined): number | undefined {
  const catalog = node?.['hasOfferCatalog'];
  if (!catalog || typeof catalog !== 'object') return undefined;
  const count = (catalog as { numberOfItems?: unknown }).numberOfItems;
  return typeof count === 'number' && Number.isFinite(count) && count >= 0 ? count : undefined;
}

function graphNodesFromJsonLd(jsonLd: string | null | undefined): Record<string, unknown>[] {
  if (!jsonLd?.trim()) return [];
  try {
    const parsed = JSON.parse(jsonLd) as Record<string, unknown>;
    if (Array.isArray(parsed['@graph'])) {
      return parsed['@graph'].filter(
        (node): node is Record<string, unknown> =>
          Boolean(node) && typeof node === 'object' && !Array.isArray(node)
      );
    }
    const rest = stripJsonLdContext(parsed);
    return Object.keys(rest).length > 0 ? [rest] : [];
  } catch {
    return [];
  }
}

/**
 * Cada página conserva un solo nodo con @id de la organización.
 * Una referencia `{ "@id": "…#organization" }` no cuenta como segundo nodo.
 */
export function ensureSingleOrganizationJsonLd(jsonLd: string | null | undefined): string {
  const nodes = graphNodesFromJsonLd(jsonLd);
  const previous = nodes.find(isDefiningOrganization);
  const org = pruneJsonLd(
    stripJsonLdContext(buildOrganizationJsonLd(catalogItemCountFrom(previous)))
  ) as Record<string, unknown>;
  const rest: Record<string, unknown>[] = [];
  for (const node of nodes) {
    if (isDefiningOrganization(node)) continue;
    const pruned = pruneJsonLd(node);
    if (pruned !== undefined) rest.push(pruned);
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [org, ...rest] });
}

export function buildFamiliaSeo(
  locale: Locale,
  input: { slug: string; name: string; description: string }
): SeoPageMeta {
  const seg = locale === 'en' ? 'families' : 'familias';
  return {
    title: buildPageTitle(input.name),
    description: truncateMetaDescription(input.description),
    canonical: buildCanonical(`/${locale}/${seg}/${input.slug}`),
    ogImage: DEFAULT_OG_IMAGE,
  };
}

export function buildCitySeo(
  locale: Locale,
  input: { slug: string; name: string; description: string }
): SeoPageMeta {
  const seg = locale === 'en' ? 'cities' : 'ciudades';
  return {
    title: buildPageTitle(input.name),
    description: truncateMetaDescription(input.description),
    canonical: buildCanonical(`/${locale}/${seg}/${input.slug}`),
    ogImage: INSTITUTIONAL_OG_IMAGE,
  };
}

/** Service + areaServed City — HQ NAP stays Medellín, CR 43 A 1 50 (no fake local offices). */
export function buildCityServiceJsonLd(
  locale: Locale,
  city: { name: string; slug: string }
): Record<string, unknown> {
  const seg = locale === 'en' ? 'cities' : 'ciudades';
  const pageUrl = buildCanonical(`/${locale}/${seg}/${city.slug}`);
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name:
      locale === 'en'
        ? `Biomedical equipment supply for ${city.name}`
        : `Suministro de equipos biomédicos para ${city.name}`,
    serviceType:
      locale === 'en'
        ? 'Biomedical equipment distribution and technical support'
        : 'Distribución de equipos biomédicos y soporte técnico',
    provider: { '@id': `${SITE}/#organization` },
    areaServed: {
      '@type': 'City',
      name: city.name,
      containedInPlace: { '@type': 'Country', name: 'Colombia' },
    },
    url: pageUrl,
  };
}
