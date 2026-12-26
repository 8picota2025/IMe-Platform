/**
 * IndexNow: la clave es pública a propósito (el archivo vive en el docroot).
 * El ping a api.indexnow.org solo sale del CLI con INDEXNOW_SEND=1 (el despliegue de producción).
 * Se avisan las URLs nuevas, retiradas o con otro lastmod entre el sitemap publicado antes y el
 * nuevo. INDEXNOW_PRIORITY_PATHS queda de reserva por si no se pudo leer el sitemap anterior.
 * Esta lista no incluye borradores ni páginas noindex.
 */
export const INDEXNOW_HOST = 'i-me.com.co';
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

export const INDEXNOW_PRIORITY_PATHS = [
  '/llms.txt',
  '/es/',
  '/en/',
  '/es/catalogo/',
  '/en/catalog/',
  '/es/contacto/',
  '/en/knowledge/como-elegir-tensiometro-digital/',
  '/es/conocimiento/como-elegir-tensiometro-digital/',
  '/es/familias/mobiliario/',
  '/en/families/mobiliario/',
  '/es/productos/lampara-cielitica-ref-led-x36-ilumitec/',
  '/es/lampara-cialitica/',
  '/en/surgical-light/',
  '/es/camillas-medicas/',
  '/en/knowledge/central-monitoreo-multicama-o-monitores-independientes/',
  '/es/tensiometros-digitales/',
  '/es/esterilizacion/autoclaves-hospitalarios/',
  '/es/familias/ultrasonido/',
  '/es/caminadores-para-adultos/',
  '/es/nosotros/',
  '/es/conocimiento/registro-sanitario-invima-equipos-biomedicos/',
  '/es/conocimiento/tema/invima-regulacion/',
  '/es/productos/aspirador-de-secreciones-portatil-ads100-ref-gmr-sm181/',
  '/es/distribuidores-de-robots-e-ingenieria-robotica-en-colombia-y-latinoamerica/',
  '/es/familias/robots/',
  '/es/repuestos-equipos-biomedicos/',
  '/es/conocimiento/desfibrilador-bifasico-que-incluye/',
];

/** Máximo de URLs por petición que admite el protocolo. */
export const INDEXNOW_MAX_URLS = 10_000;

/** @param {string} xml @returns {Record<string, string>} URL → lastmod ('' si no lo publica) */
export function parseSitemap(xml) {
  /** @type {Record<string, string>} */
  const urls = {};
  for (const [, block = ''] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim();
    if (loc) urls[loc] = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim() ?? '';
  }
  return urls;
}

/** @param {string} xml @returns {string[]} */
export function parseSitemapIndex(xml) {
  return [...xml.matchAll(/<sitemap>[\s\S]*?<loc>([^<]+)<\/loc>/g)].map(match =>
    (match[1] ?? '').trim()
  );
}

/**
 * URLs que cambiaron entre dos sitemaps. Las retiradas también se avisan: el buscador vuelve a
 * pedirlas y ve el 301 o el 404.
 * @param {Record<string, string>} before @param {Record<string, string>} after
 */
export function changedUrls(before, after) {
  const changed = Object.keys(after).filter(url => before[url] !== after[url]);
  const removed = Object.keys(before).filter(url => !(url in after));
  return [...changed, ...removed].sort();
}

export function indexNowKeyLocation(key) {
  return `https://${INDEXNOW_HOST}/${key}.txt`;
}

export function assertIndexNowKey(key) {
  if (!/^[a-f0-9]{8,128}$/.test(key)) {
    throw new Error('Clave IndexNow inválida: se esperan 8 a 128 hexadecimales.');
  }
}

export function buildIndexNowPayload(key, paths) {
  assertIndexNowKey(key);
  const urlList = paths.slice(0, INDEXNOW_MAX_URLS).map(path => {
    if (path.startsWith(`https://${INDEXNOW_HOST}/`)) return path;
    const normalized = path.startsWith('/') ? path : `/${path}`;
    return `https://${INDEXNOW_HOST}${normalized}`;
  });
  return {
    host: INDEXNOW_HOST,
    key,
    keyLocation: indexNowKeyLocation(key),
    urlList,
  };
}
