/**
 * lastmod honesto para el sitemap.
 * Productos y artículos: updated_at del CMS (o created_at). Sin CMS, los
 * repuestos usan la fecha del commit de su fichero. Páginas: fecha del
 * último commit del .astro que las genera. Nunca la hora del build.
 * Un clon superficial (CI) lee scripts/sitemap-page-dates.json, generado
 * con el historial completo (`node scripts/sitemap-lastmod.mjs --write`).
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGE_DATES_PATH = join(ROOT, 'scripts/sitemap-page-dates.json');
const SPARE_KEY = 'file:repuestos-publicos.json';

const repuestosPublicos = JSON.parse(
  readFileSync(join(ROOT, 'src/data/repuestos-publicos.json'), 'utf8')
);
const spareSlugs = new Set(
  repuestosPublicos
    .map(item => (typeof item?.slug === 'string' ? item.slug : ''))
    .filter(Boolean)
);

/** @param {unknown} value @param {number} [now] */
export function honestIso(value, now = Date.now()) {
  if (typeof value !== 'string' || value.trim() === '') return undefined;
  const time = Date.parse(value);
  if (Number.isNaN(time) || time > now) return undefined;
  return new Date(time).toISOString();
}

function gitCommitIso(file) {
  const result = spawnSync('git', ['log', '-1', '--format=%cI', '--', file], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  if (result.status !== 0) return undefined;
  return honestIso(result.stdout.trim());
}

function isShallowRepo() {
  const result = spawnSync('git', ['rev-parse', '--is-shallow-repository'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  return result.stdout.trim() === 'true';
}

function walkAstro(dir, acc = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walkAstro(full, acc);
    else if (entry.name.endsWith('.astro')) acc.push(full);
  }
  return acc;
}

/** @param {string} absPath */
export function patternFromPageFile(absPath) {
  const rel = relative(join(ROOT, 'src/pages'), absPath).replace(/\\/g, '/');
  const noExt = rel.replace(/\.astro$/, '');
  const segments = noExt.split('/');
  if (segments[segments.length - 1] === 'index') segments.pop();
  const urlSegments = segments
    .filter(segment => segment !== '')
    .map(segment => (segment.startsWith('[') && segment.endsWith(']') ? '*' : segment));
  return `/${urlSegments.join('/')}/`.replace(/\/{2,}/g, '/');
}

/** @returns {Record<string, string>} */
export function collectPageDatesFromGit() {
  if (isShallowRepo()) {
    throw new Error('El historial git es superficial: no reescribas sitemap-page-dates.json');
  }
  /** @type {Record<string, string>} */
  const dates = {};
  for (const file of walkAstro(join(ROOT, 'src/pages'))) {
    const iso = gitCommitIso(file);
    if (iso) dates[patternFromPageFile(file)] = iso;
  }
  const spare = gitCommitIso(join(ROOT, 'src/data/repuestos-publicos.json'));
  if (spare) dates[SPARE_KEY] = spare;
  return dates;
}

function loadPageDates() {
  /** @type {Map<string, string>} */
  const map = new Map();
  if (!isShallowRepo()) {
    try {
      for (const [key, value] of Object.entries(collectPageDatesFromGit())) {
        const iso = honestIso(value);
        if (iso) map.set(key, iso);
      }
    } catch {
      map.clear();
    }
  }
  if (map.size > 0) return map;
  const committed = JSON.parse(readFileSync(PAGE_DATES_PATH, 'utf8'));
  for (const [key, value] of Object.entries(committed)) {
    const iso = honestIso(value);
    if (iso) map.set(key, iso);
  }
  return map;
}

const pageDates = loadPageDates();

/** Fechas de contenido (CMS o mock), por pathname. */
const contentDates = new Map();

const articulosPublicados = JSON.parse(
  readFileSync(join(ROOT, 'src/data/mock-articulos.json'), 'utf8')
);
for (const articulo of articulosPublicados) {
  if (!articulo?.publicado || typeof articulo.slug !== 'string') continue;
  const iso = honestIso(articulo.updated_at) ?? honestIso(articulo.created_at);
  if (!iso) continue;
  contentDates.set(`/es/conocimiento/${articulo.slug}/`, iso);
  contentDates.set(`/en/knowledge/${articulo.slug}/`, iso);
}

/** @param {string} pathname @param {unknown} value */
export function setContentLastmod(pathname, value) {
  const iso = honestIso(value);
  if (!iso) {
    contentDates.delete(pathname);
    return;
  }
  contentDates.set(pathname, iso);
}

function isProductPath(pathname) {
  return /^\/(?:es\/productos|en\/products)\/[^/]+\/$/.test(pathname);
}

function productLocales(slug) {
  return [`/es/productos/${slug}/`, `/en/products/${slug}/`];
}

function articleLocales(slug) {
  return [`/es/conocimiento/${slug}/`, `/en/knowledge/${slug}/`];
}

function matchPagePattern(pathname) {
  const parts = pathname.split('/').filter(Boolean);
  let best;
  let bestScore = -1;
  for (const [pattern, iso] of pageDates) {
    if (pattern.startsWith('file:')) continue;
    const patternParts = pattern.split('/').filter(Boolean);
    if (patternParts.length !== parts.length) continue;
    let score = 0;
    let ok = true;
    for (let i = 0; i < parts.length; i += 1) {
      if (patternParts[i] === '*') continue;
      if (patternParts[i] !== parts[i]) {
        ok = false;
        break;
      }
      score += 1;
    }
    if (ok && score > bestScore) {
      best = iso;
      bestScore = score;
    }
  }
  return best;
}

/** @param {string} pathname */
export function lastmodForPathname(pathname) {
  const content = contentDates.get(pathname);
  if (content) return content;
  if (isProductPath(pathname)) {
    const slug = pathname.split('/').filter(Boolean).at(-1);
    if (slug && spareSlugs.has(slug)) return pageDates.get(SPARE_KEY);
    return undefined;
  }
  return matchPagePattern(pathname);
}

/**
 * Artículos publicados solo en el repo no tienen fila en el CMS.
 * Su lastmod sale de la fecha del markdown, no del comodín del índice.
 */
function stampRepoArticles() {
  const dir = join(ROOT, 'src/data/conocimiento-borradores');
  for (const name of readdirSync(dir)) {
    if (!name.endsWith('.md')) continue;
    const raw = readFileSync(join(dir, name), 'utf8');
    if (!/^publicado:\s*si\s*$/m.test(raw)) continue;
    const slug = raw.match(/^slug:\s*(\S+)\s*$/m)?.[1];
    const fecha = raw.match(/^fecha:\s*(\d{4}-\d{2}-\d{2})\s*$/m)?.[1];
    const iso = honestIso(fecha ? `${fecha}T12:00:00.000Z` : undefined);
    if (!slug || !iso) continue;
    const enSlug =
      slug === 'sisdis-reporte-precios-dispositivos-medicos'
        ? 'sisdis-medical-device-price-reporting'
        : slug === 'robots-en-colombia'
          ? 'robots-in-colombia'
          : slug;
    const esPath = `/es/conocimiento/${slug}/`;
    const enPath = `/en/knowledge/${enSlug}/`;
    if (!contentDates.has(esPath)) contentDates.set(esPath, iso);
    if (!contentDates.has(enPath)) contentDates.set(enPath, iso);
  }
}

stampRepoArticles();

async function fetchAll(base, key, table, select, filters) {
  const rows = [];
  const size = 1000;
  for (let start = 0; start < 20000; start += size) {
    const url = new URL(`/rest/v1/${table}`, base);
    url.searchParams.set('select', select);
    for (const [name, value] of Object.entries(filters)) url.searchParams.set(name, value);
    const response = await fetch(url, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        Range: `${start}-${start + size - 1}`,
      },
    });
    if (!response.ok) {
      throw new Error(`${table} HTTP ${response.status}`);
    }
    const batch = await response.json();
    if (!Array.isArray(batch)) throw new Error(`${table} no devolvió una lista`);
    rows.push(...batch);
    if (batch.length < size) break;
  }
  return rows;
}

function stamp(pathnames, row) {
  const iso = honestIso(row.updated_at) ?? honestIso(row.created_at);
  if (!iso) return false;
  for (const pathname of pathnames) contentDates.set(pathname, iso);
  return true;
}

/**
 * Rellena productos y artículos desde Supabase cuando la build tiene
 * PUBLIC_SUPABASE_URL y PUBLIC_SUPABASE_ANON_KEY. Si no hay credenciales,
 * se quedan las fechas locales.
 */
export async function loadCmsLastmod() {
  const base = (process.env.PUBLIC_SUPABASE_URL ?? '').trim().replace(/\/$/, '');
  const key = (process.env.PUBLIC_SUPABASE_ANON_KEY ?? '').trim();
  if (!base || !key) return { products: 0, articles: 0, source: 'local' };
  let products = 0;
  let articles = 0;
  try {
    const productRows = await fetchAll(base, key, 'productos', 'slug,updated_at,created_at', {
      activo: 'eq.true',
    });
    for (const row of productRows) {
      if (typeof row.slug !== 'string' || row.slug === '') continue;
      if (stamp(productLocales(row.slug), row)) products += 1;
    }
    const articleRows = await fetchAll(base, key, 'articulos', 'slug,updated_at,created_at', {
      publicado: 'eq.true',
    });
    for (const row of articleRows) {
      if (typeof row.slug !== 'string' || row.slug === '') continue;
      if (stamp(articleLocales(row.slug), row)) articles += 1;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'error desconocido';
    console.warn(`[sitemap] lastmod CMS no disponible: ${message}`);
    return { products, articles, source: 'error' };
  }
  return { products, articles, source: 'supabase' };
}

const isWrite = process.argv[1]?.endsWith('sitemap-lastmod.mjs') && process.argv[2] === '--write';
const cmsEnvReady = Boolean(
  (process.env.PUBLIC_SUPABASE_URL ?? '').trim() && (process.env.PUBLIC_SUPABASE_ANON_KEY ?? '').trim()
);
if (!isWrite && cmsEnvReady) {
  const cmsLastmod = await loadCmsLastmod();
  console.log(
    `[sitemap] lastmod ${cmsLastmod.source}: productos=${cmsLastmod.products} articulos=${cmsLastmod.articles}`
  );
}
if (isWrite) {
  const dates = collectPageDatesFromGit();
  const sorted = Object.fromEntries(Object.entries(dates).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(PAGE_DATES_PATH, `${JSON.stringify(sorted, null, 2)}\n`);
  console.log(`sitemap-page-dates.json: ${Object.keys(sorted).length} entradas`);
}
