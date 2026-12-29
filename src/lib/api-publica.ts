/**
 * API pública de lectura (`/api/v1/`): archivos JSON estáticos generados en la build.
 *
 * Solo publica lo que ya se ve en la web. `productoApi` es una lista blanca: un campo
 * nuevo del catálogo no sale por aquí si no se añade a mano.
 */
import { t, type Locale } from '../i18n/utils';
import type { CatalogoIndexItem } from './catalogo';
import type { Familia } from './datos';
import { nivelDisponibilidad, type NivelDisponibilidad } from './disponibilidad-producto';

const SITIO = 'https://i-me.com.co';
export const API_VERSION = '1.0.0';
export const API_BASE = `${SITIO}/api/v1`;
export const OPENAPI_URL = `${SITIO}/openapi.json`;

const DOCS = {
  es: `${SITIO}/es/conectar-asistente-ia/`,
  en: `${SITIO}/en/connect-ai-assistant/`,
} as const;
const AVISO = {
  es: 'Información comercial, no clínica. Precio, disponibilidad y especificaciones se confirman en la cotización formal de I-ME.',
  en: 'Commercial information, not clinical advice. Price, availability and specifications are confirmed in the formal I-ME quote.',
} as const;

const MODALIDAD = {
  dropship: 'online_purchase',
  cotizacion: 'quote_required',
  individualizado: 'personalized_attention',
} as const;

/** Mismos niveles que la ficha: la web enseña «Bajo pedido» en los dos primeros. */
const DISPONIBILIDAD: Record<NivelDisponibilidad, 'available_to_order' | 'in_stock' | 'ask'> = {
  no_disponible: 'available_to_order',
  bajo_cotizacion: 'available_to_order',
  stock_documentado: 'in_stock',
  consultar: 'ask',
};
const TEXTO_DISPONIBILIDAD = {
  available_to_order: 'producto.ficha_bajo_cotizacion',
  in_stock: null,
  ask: 'producto.cta_consultar_disponibilidad',
} as const;

function urlAbsoluta(ruta: string | null): string | null {
  if (!ruta) return null;
  if (ruta.startsWith('/') && !ruta.startsWith('//')) return `${SITIO}${ruta}`;
  return ruta.startsWith('https://') ? ruta : null;
}

/** Una familia inactiva en la base llega con el slug como nombre: se deja legible. */
function nombreFamilia(familia: { slug: string; nombre: string }): string {
  if (familia.nombre !== familia.slug) return familia.nombre;
  const texto = familia.slug.replaceAll('-', ' ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function productoApi(item: CatalogoIndexItem, locale: Locale) {
  const url = `${SITIO}/${locale}/${locale === 'en' ? 'products' : 'productos'}/${item.slug}/`;
  const availability = DISPONIBILIDAD[nivelDisponibilidad(item)];
  const claveTexto = TEXTO_DISPONIBILIDAD[availability];
  const precio = typeof item.precio === 'number' && item.precio > 0 ? item.precio : null;
  return {
    slug: item.slug,
    sku: item.sku ?? null,
    name: item.nombre,
    brand: item.marca ?? null,
    summary: item.descripcion_corta || null,
    family: { slug: item.familia.slug, name: nombreFamilia(item.familia) },
    type: item.tipo ? { slug: item.tipo.slug, name: item.tipo.nombre } : null,
    purchase_mode: MODALIDAD[item.fulfillment_mode] ?? 'quote_required',
    price:
      precio === null
        ? null
        : { amount: precio, currency: item.moneda || 'COP', vat_included: true },
    availability,
    availability_label: claveTexto ? t(locale, claveTexto) : null,
    specifications: Object.entries(item.especificaciones_reducidas).map(([name, value]) => ({
      name,
      value,
    })),
    url,
    markdown_url: `${url}index.md`,
    image_url: urlAbsoluta(item.imagen_principal),
  };
}

function sobre(locale: Locale) {
  return {
    api_version: API_VERSION,
    locale,
    documentation: DOCS[locale],
    openapi: OPENAPI_URL,
    notice: AVISO[locale],
  };
}

export function respuestaProductos(items: CatalogoIndexItem[], locale: Locale) {
  const products = items
    .map(item => productoApi(item, locale))
    .sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
  return { ...sobre(locale), total: products.length, products };
}

export function respuestaFamilias(familias: Familia[], items: CatalogoIndexItem[], locale: Locale) {
  const cuenta = new Map<string, number>();
  for (const item of items) cuenta.set(item.familia.slug, (cuenta.get(item.familia.slug) ?? 0) + 1);
  // Familias inactivas en la base que aún tienen productos y página publicados.
  const conocidas = new Set(familias.map(f => f.slug));
  const sueltas = new Map(
    items.filter(i => !conocidas.has(i.familia.slug)).map(i => [i.familia.slug, i.familia] as const)
  );
  const families = [...familias, ...sueltas.values()]
    .filter(f => (cuenta.get(f.slug) ?? 0) > 0)
    .map(f => ({
      slug: f.slug,
      name: nombreFamilia(f),
      product_count: cuenta.get(f.slug) ?? 0,
      url: `${SITIO}/${locale}/${locale === 'en' ? 'families' : 'familias'}/${f.slug}/`,
    }));
  return { ...sobre(locale), total: families.length, families };
}

export function respuestaJson(cuerpo: unknown): Response {
  return new Response(JSON.stringify(cuerpo), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

const texto = { type: 'string' } as const;
const uri = { type: 'string', format: 'uri' } as const;
const objeto = (properties: Record<string, unknown>) => ({
  type: 'object',
  required: Object.keys(properties),
  properties,
});
const oNulo = (schema: Record<string, unknown>) => ({ anyOf: [schema, { type: 'null' }] });
const ref = (nombre: string) => ({ $ref: `#/components/schemas/${nombre}` });
const campoSobre = {
  api_version: texto,
  locale: { type: 'string', enum: ['es', 'en'] },
  documentation: uri,
  openapi: uri,
  notice: texto,
  total: { type: 'integer', minimum: 0 },
};

function operacion(operationId: string, summary: string, description: string, schema: string) {
  return {
    get: {
      operationId,
      summary,
      description,
      parameters: [
        {
          name: 'locale',
          in: 'path',
          required: true,
          description: 'Content language.',
          schema: { type: 'string', enum: ['es', 'en'] },
        },
      ],
      responses: {
        '200': {
          description: 'OK. Sends ETag: repeat with If-None-Match to get 304 when unchanged.',
          content: { 'application/json': { schema: ref(schema) } },
        },
        '304': { description: 'Not modified since the given ETag.' },
      },
    },
  };
}

export const OPENAPI = {
  openapi: '3.1.0',
  info: {
    title: 'I-ME public catalog API',
    version: API_VERSION,
    description:
      'Read-only catalog of I-ME (International Medical Enterprise), a biomedical equipment distributor in Colombia. Static JSON on the public website: no key, no registration, GET only. Files change when the website is published. Filter on your side: query strings are ignored. Orders, payments, accounts and quotes are not part of this API. To request a quote use the contact page or the public MCP server described in the documentation.',
    contact: { name: 'I-ME', email: 'info@i-me.com.co', url: `${SITIO}/en/contact/` },
  },
  externalDocs: { description: 'Documentation', url: DOCS.en },
  servers: [{ url: API_BASE }],
  security: [],
  paths: {
    '/{locale}/products.json': operacion(
      'listProducts',
      'Full active catalog',
      'Every product published on the website, sorted by slug, in one file.',
      'ProductList'
    ),
    '/{locale}/families.json': operacion(
      'listFamilies',
      'Product families',
      'Families with at least one published product.',
      'FamilyList'
    ),
  },
  components: {
    schemas: {
      Reference: objeto({ slug: texto, name: texto }),
      Product: objeto({
        slug: { ...texto, description: 'Stable identifier, the same in both languages.' },
        sku: { type: ['string', 'null'] },
        name: texto,
        brand: { type: ['string', 'null'] },
        summary: { type: ['string', 'null'] },
        family: ref('Reference'),
        type: oNulo(ref('Reference')),
        purchase_mode: { type: 'string', enum: Object.values(MODALIDAD) },
        price: {
          ...oNulo(
            objeto({
              amount: { type: 'number', exclusiveMinimum: 0 },
              currency: { type: 'string', pattern: '^[A-Z]{3}$' },
              vat_included: { type: 'boolean' },
            })
          ),
          description: 'Price shown on the website. null means a quote is required.',
        },
        availability: {
          type: 'string',
          enum: ['available_to_order', 'in_stock', 'ask'],
          description: 'Same rule as the product page. Not a stock or delivery commitment.',
        },
        availability_label: { type: ['string', 'null'] },
        specifications: { type: 'array', items: objeto({ name: texto, value: texto }) },
        url: uri,
        markdown_url: { ...uri, description: 'Full product page as Markdown.' },
        image_url: oNulo(uri),
      }),
      Family: objeto({
        slug: texto,
        name: texto,
        product_count: { type: 'integer', minimum: 1 },
        url: uri,
      }),
      ProductList: objeto({
        ...campoSobre,
        products: { type: 'array', items: ref('Product') },
      }),
      FamilyList: objeto({
        ...campoSobre,
        families: { type: 'array', items: ref('Family') },
      }),
    },
  },
};
