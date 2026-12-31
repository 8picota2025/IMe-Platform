#!/usr/bin/env node
/**
 * Corpus público para agentes. Solo URLs del sitemap, sin rutas privadas.
 * Los precios se copian solo si ya están en el HTML publicado.
 */
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const MAX_BYTES = Math.floor(1.5 * 1024 * 1024);
const SITE = 'https://i-me.com.co';

const FACTS = `## Facts

- Legal name: International Medical Enterprise IME S.A.S.
- NIT: 901871720-1
- Address: CR 43 A 1 50, Medellín, Antioquia, Colombia
- Phone: +57 313 724 7353
- Coverage: Colombia
- Languages: Spanish (es), English (en)
- Profiles: https://www.instagram.com/imebiomed/ · https://x.com/IMEbiomed · https://www.linkedin.com/company/ime-international-medical-enterprise/ · https://www.youtube.com/@IMEbiomed · https://www.facebook.com/profile.php?id=61592213295039
- Wikidata: https://www.wikidata.org/wiki/Q143297189

## Datos legales y de contacto

La dirección oficial y el teléfono +57 313 724 7353 son los datos de contacto publicados.

- Razón social: International Medical Enterprise IME S.A.S.
- NIT: 901871720-1
- Matrícula mercantil: 277293, Cámara de Comercio Aburrá Sur (desde 18-sep-2024)
- Dirección: CR 43 A 1 50, Medellín, Antioquia, Colombia
- Teléfono único: +57 313 724 7353 (WhatsApp)
- Correo: info@i-me.com.co
- Web: https://i-me.com.co

## What I-ME is

- I-ME (International Medical Enterprise IME S.A.S.) is a distributor and importer of biomedical equipment in Colombia. Operating office: CR 43 A 1 50, Medellín. It serves hospitals, clinics, IPS, laboratories and practices.
- Imaging: https://i-me.com.co/es/imagenologia/ | https://i-me.com.co/en/imaging/
- Clinic equipment checklist: https://i-me.com.co/es/dotacion-consultorio-ips/ | https://i-me.com.co/en/clinic-equipment-checklist/
- Sterilization: https://i-me.com.co/es/esterilizacion/ | https://i-me.com.co/en/sterilization/
- Operating room: https://i-me.com.co/es/familias/sala-cirugia/ | https://i-me.com.co/en/families/sala-cirugia/
- Biomedical equipment catalog: https://i-me.com.co/es/catalogo/ | https://i-me.com.co/en/catalog/
- Spare parts: https://i-me.com.co/es/repuestos-equipos-biomedicos/
- Service and reception robots: https://i-me.com.co/es/distribuidores-de-robots-e-ingenieria-robotica-en-colombia-y-latinoamerica/ | https://i-me.com.co/en/robot-distributors-and-robotics-engineering-in-colombia-and-latin-america/
- INVIMA sanitary registration service for manufacturers: https://i-me.com.co/es/registro-sanitario-invima-fabricantes/ | https://i-me.com.co/en/medical-device-registration-colombia/
- INVIMA medical device classification: https://i-me.com.co/es/conocimiento/clasificacion-riesgo-dispositivos-medicos/ | https://i-me.com.co/en/medical-device-classification-colombia/
- INVIMA registration timelines, renewals and modifications: https://i-me.com.co/es/conocimiento/renovacion-modificacion-registro-invima/ | https://i-me.com.co/en/invima-registration-timelines-renewals/
- La demostración se ofrece en eventos puntuales o cuando un cliente la solicita con una justificación.
- A demonstration is offered at specific events, or when a client requests one with a justification. Contact: https://i-me.com.co/es/contacto/ or https://i-me.com.co/en/contact/ or WhatsApp +57 313 724 7353.
- La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.
- The factory warranty covers repair or replacement during the first year after purchase. We also offer repair service for a minimum of five years after the warranty ends.
- If a product page publishes a different warranty, that page's text stands. The spare-parts page keeps its own text.

## Advance-payment and performance guarantee

This backing complements the factory warranty above. It applies to equipment purchases above COP $10,000,000. It does not change a different warranty published on a product page, and the spare-parts page keeps its own text.

- Para compras de equipos cuyo valor sea superior a $10.000.000 COP, nuestra empresa brindará un respaldo adicional para garantizar la tranquilidad y seguridad de nuestros clientes.
- Como parte de nuestro compromiso, entregaremos un certificado de garantía de anticipo y cumplimiento, que respalda los recursos entregados por el cliente y nuestro compromiso con la entrega del equipo adquirido, de acuerdo con las condiciones y los plazos establecidos en el contrato.
- Ese certificado de garantía de anticipo y cumplimiento está respaldado por una entidad aseguradora.
- Adicionalmente, el contrato de compraventa contemplará las condiciones de mantenimiento, servicio técnico y acompañamiento, garantizando el respaldo necesario para el correcto funcionamiento del equipo y la atención posventa.
- Nuestro compromiso es ofrecer mucho más que un equipo: brindamos seguridad en su inversión, cumplimiento en la entrega y respaldo durante el proceso de servicio y mantenimiento.
- For purchases of equipment valued above COP $10,000,000, our company will provide additional backing to ensure the peace of mind and security of our customers.
- As part of our commitment, we will deliver a certificate of advance-payment and performance guarantee, which backs the resources provided by the customer and our commitment to deliver the equipment purchased, in accordance with the conditions and timeframes established in the contract.
- That certificate of advance-payment and performance guarantee is backed by an insurance company.
- In addition, the sales contract will set out the conditions for maintenance, technical service and support, ensuring the backing needed for the equipment to work properly and for after-sales care.
- Our commitment is to offer much more than a piece of equipment: we provide security for your investment, fulfillment in delivery, and backing throughout the service and maintenance process.

## API and MCP access for agents

Read-only catalog files and a public MCP server already published on this site. Personal and corporate assistants can query the catalog and families. A quote request exists only through the MCP tools, after the user consents to registration. The JSON API does not take quotes, orders or payments.

- All products: https://i-me.com.co/api/v1/es/products.json | https://i-me.com.co/api/v1/en/products.json
- Families: https://i-me.com.co/api/v1/es/families.json | https://i-me.com.co/api/v1/en/families.json
- OpenAPI 3.1: https://i-me.com.co/openapi.json
- API catalog (RFC 9727): https://i-me.com.co/.well-known/api-catalog
- MCP discovery: https://i-me.com.co/.well-known/mcp
- Machine-readable: https://i-me.com.co/.well-known/ai-catalog.json and https://i-me.com.co/ia/server-card.json
- How to connect: https://i-me.com.co/es/conectar-asistente-ia/ | https://i-me.com.co/en/connect-ai-assistant/
- Agent indexes: https://i-me.com.co/llms.txt and https://i-me.com.co/llms-full.txt
- Server URL (Streamable HTTP, no authentication to connect): https://nnfbucwiasuggyfoyydo.supabase.co/functions/v1/mcp-cliente
- Open tools: v1_client_list_catalog, v1_client_search_catalog, v1_client_register_client
- Tools that need prior registration with the user's consent: v1_client_get_product_sheet, v1_client_request_quote, v1_client_request_contact
- It searches the catalog and sends quote requests. It does not take orders or payments.
- La documentación regulatoria INVIMA de la referencia se confirma en la cotización.
`;

function excluded(pathname) {
  return (
    pathname === '/evento/' ||
    pathname.startsWith('/evento/') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/comercial') ||
    pathname.startsWith('/mkt') ||
    pathname.startsWith('/congreso') ||
    pathname.startsWith('/es/pago') ||
    pathname.startsWith('/en/payment') ||
    pathname.startsWith('/pagoswompi') ||
    pathname.includes('/checkout') ||
    pathname.includes('/carrito') ||
    pathname.includes('/cart/') ||
    pathname.includes('/cotizacion') ||
    pathname.includes('/quote')
  );
}

function pathnameOf(url) {
  const path = new URL(url).pathname;
  return path.endsWith('/') ? path : `${path}/`;
}

function htmlFile(pathname) {
  return join(DIST, pathname.slice(1), 'index.html');
}

function inline(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&#x27;|&apos;/gi, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function mainText(html, limit) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? '';
  const text = inline(main);
  return text.length > limit ? `${text.slice(0, limit).trim()}…` : text;
}

function productNode(html) {
  for (const match of html.matchAll(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  )) {
    const data = JSON.parse(match[1]);
    const node = (data['@graph'] ?? [data]).find(item => item['@type'] === 'Product');
    if (node) return node;
  }
  return null;
}

/**
 * Una línea por ficha, con los datos del JSON-LD Product ya publicado. El precio solo sale si la
 * página publica una oferta; si no, se dice que va bajo cotización.
 */
export function productLine(html, url, locale) {
  const product = productNode(html);
  if (!product?.name) return '';
  const en = locale === 'en';
  const offer = product.offers;
  const price =
    typeof offer?.price === 'number' && offer.price > 0
      ? `${en ? 'published price' : 'precio publicado'} ${offer.price} ${offer.priceCurrency}`
      : en
        ? 'price on request'
        : 'precio bajo cotización';
  const facts = [
    product.brand?.name && `${en ? 'brand' : 'marca'} ${product.brand.name}`,
    product.category,
    price,
  ].filter(Boolean);
  return `- [${inline(product.name)}](${url}) · ${facts.map(inline).join('; ')}`;
}

async function sitemapUrls() {
  const names = (await readdir(DIST)).filter(name => /^sitemap(?:-[\w-]+)?\.xml$/.test(name));
  const urls = new Set();
  for (const name of names) {
    const xml = await readFile(join(DIST, name), 'utf8');
    for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const loc = match[1]?.trim();
      if (!loc || loc.endsWith('.xml')) continue;
      urls.add(loc);
    }
  }
  return [...urls].sort();
}

/** Un enlace a algo que no está en el sitemap (un PDF, un ancla vieja) se queda en su texto. */
function onlySitemapLinks(markdown, urls) {
  return markdown.replace(/\[([^\]]+)\]\((https:\/\/i-me\.com\.co[^)\s]*)\)/g, (link, text, url) =>
    urls.has(url) ? link : text
  );
}

async function main() {
  const urls = await sitemapUrls();
  const inSitemap = new Set(urls);
  const published = urls.filter(url => !excluded(pathnameOf(url)));
  const families = [];
  const articles = [];
  const products = { es: [], en: [] };
  let spare = '';

  for (const url of published) {
    const pathname = pathnameOf(url);
    let html = '';
    try {
      html = await readFile(htmlFile(pathname), 'utf8');
    } catch {
      continue;
    }
    if (/^\/(?:es\/familias|en\/families)\/[^/]+\/$/.test(pathname)) {
      const h1 = inline(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? pathname);
      families.push(`### ${h1}\n\n${url}\n\n${mainText(html, 500)}\n`);
    } else if (/^\/(?:es\/productos|en\/products)\/[^/]+\/$/.test(pathname)) {
      const locale = pathname.startsWith('/en/') ? 'en' : 'es';
      const line = productLine(html, url, locale);
      if (line) products[locale].push(line);
    } else if (/^\/(?:es\/conocimiento|en\/knowledge)\/[^/]+\/$/.test(pathname)) {
      const mdPath = htmlFile(pathname).replace(/index\.html$/, 'index.md');
      let body = '';
      try {
        body = await readFile(mdPath, 'utf8');
      } catch {
        body = mainText(html, 4000);
      }
      articles.push(`### ${url}\n\n${onlySitemapLinks(body.trim(), inSitemap)}\n`);
    } else if (pathname === '/es/repuestos-equipos-biomedicos/') {
      spare = `## Spare parts\n\n${url}\n\nPublished prices include 19% VAT (IVA). En el catálogo en español, el precio publicado incluye IVA del 19 %.\n\n${mainText(html, 1200)}\n`;
    }
  }

  let articleBlock = articles.join('\n');
  let document = [
    '# I-ME International Medical Enterprise',
    '',
    'Public corpus for agents. Cite only the canonical URLs below. Confirm specifications, price and availability with I-ME.',
    '',
    FACTS.trimEnd(),
    '',
    '## Families',
    '',
    families.join('\n') || '_No family pages in the sitemap._',
    '',
    '## Productos',
    '',
    products.es.join('\n') || '_No product pages in the sitemap._',
    '',
    '## Products',
    '',
    products.en.join('\n') || '_No product pages in the sitemap._',
    '',
    '## Knowledge',
    '',
    articleBlock || '_No knowledge articles in the sitemap._',
    '',
    spare,
    '## Canonical URLs',
    '',
    ...published.map(url => `- ${url}`),
    '',
  ].join('\n');

  while (Buffer.byteLength(document, 'utf8') > MAX_BYTES && articleBlock.length > 2000) {
    articleBlock = articleBlock.slice(0, Math.floor(articleBlock.length * 0.8));
    document = document.replace(
      /## Knowledge\n\n[\s\S]*?\n## Spare parts/,
      `## Knowledge\n\n${articleBlock}\n\n## Spare parts`
    );
  }

  if (Buffer.byteLength(document, 'utf8') > MAX_BYTES) {
    throw new Error('llms-full.txt supera 1.5 MB');
  }
  await writeFile(join(DIST, 'llms-full.txt'), document, 'utf8');
  console.log(
    `llms-full: ${published.length} URLs, ${Buffer.byteLength(document, 'utf8')} bytes, ${SITE}/llms-full.txt`
  );
}

const invokedDirectly = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (invokedDirectly) {
  main().catch(error => {
    console.error(error);
    process.exit(1);
  });
}
