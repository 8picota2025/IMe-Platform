import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Lista codificada a propósito. El texto plano no se escribe en el repositorio.
 * El orden es estable: un fallo informa el índice, no el término.
 */
const ENCODED_TERMS = [
  'ZXF1aXRyb25pYw==',
  'bm9ydGhlcm4=',
  'bW9ubmFs',
  'Y3JpdXM=',
  'dDc1',
  'dGVsZXByZXNlbmNpYQ==',
  'dGVsZXByZXNlbmNl',
] as const;

const ORG_ID = 'https://i-me.com.co/#organization';
const DIST = join(process.cwd(), 'dist');
const distReady = existsSync(DIST);
const mustScanDist = process.env.REQUIRE_DIST === '1';

function decodedTerms(): string[] {
  return ENCODED_TERMS.map(item => Buffer.from(item, 'base64').toString('utf8'));
}

/**
 * Los dos últimos términos solo se toleran dentro del patrón de una
 * RewriteRule (origen del 301). En HTML, JSON, textos y slugs públicos fallan.
 */
const WARN_ONLY_INDEXES = new Set([ENCODED_TERMS.length - 2, ENCODED_TERMS.length - 1]);

function termOccurs(text: string, term: string): boolean {
  if (term.length <= 3) return new RegExp(`\\b${term}\\b`, 'i').test(text);
  return text.toLowerCase().includes(term.toLowerCase());
}

function isAllowlistedUse(text: string, at: number, term: string): boolean {
  const lineStart = text.lastIndexOf('\n', at - 1) + 1;
  const lineEnd = text.indexOf('\n', at);
  const line = text.slice(lineStart, lineEnd < 0 ? text.length : lineEnd);
  const match = line.match(/^RewriteRule\s+(\S+)/i);
  if (!match?.[1]) return false;
  const patternStart = lineStart + line.indexOf(match[1]);
  const patternEnd = patternStart + match[1].length;
  return at >= patternStart && at + term.length <= patternEnd;
}

/** Índices que deben fallar el test. El 4 exige límite de palabra. */
export function bannedTermIndexes(text: string): number[] {
  const hits: number[] = [];
  decodedTerms().forEach((term, index) => {
    if (WARN_ONLY_INDEXES.has(index)) {
      const lower = text.toLowerCase();
      const needle = term.toLowerCase();
      let from = 0;
      while (from < lower.length) {
        const at = lower.indexOf(needle, from);
        if (at < 0) break;
        if (!isAllowlistedUse(text, at, term)) {
          hits.push(index);
          return;
        }
        from = at + needle.length;
      }
      return;
    }
    if (termOccurs(text, term)) hits.push(index);
  });
  return hits;
}

function filesUnder(directory: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(directory)) {
    const absolute = join(directory, entry);
    const stat = statSync(absolute);
    if (stat.isDirectory()) files.push(...filesUnder(absolute));
    else files.push(absolute);
  }
  return files;
}

function walk(node: unknown, visit: (record: Record<string, unknown>) => void): void {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) walk(item, visit);
    return;
  }
  const record = node as Record<string, unknown>;
  visit(record);
  for (const value of Object.values(record)) walk(value, visit);
}

function jsonLdBlocks(html: string): unknown[] {
  const blocks: unknown[] = [];
  const pattern = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  for (const match of html.matchAll(pattern)) {
    const raw = match[1]?.trim();
    if (!raw) continue;
    blocks.push(JSON.parse(raw) as unknown);
  }
  return blocks;
}

function isProductType(type: unknown): boolean {
  if (type === 'Product') return true;
  return Array.isArray(type) && type.includes('Product');
}

function priceAppears(html: string, price: number): boolean {
  const raw = String(Math.round(price));
  if (new RegExp(`(?<![0-9])${raw}(?![0-9])`).test(html)) return true;
  const grouped = raw.replace(/\B(?=(\d{3})+(?!\d))/g, '[.\\s\\u00a0]?');
  return new RegExp(`(?<![0-9])${grouped}(?![0-9])`).test(html);
}

function hasEmptyJsonLd(value: unknown): boolean {
  if (value == null) return true;
  if (typeof value === 'string') return value.trim().length === 0;
  if (typeof value === 'number') return !Number.isFinite(value);
  if (typeof value === 'boolean') return false;
  if (Array.isArray(value)) return value.some(item => hasEmptyJsonLd(item));
  if (typeof value === 'object') return Object.values(value).some(item => hasEmptyJsonLd(item));
  return false;
}

describe('llm visibility guards', () => {
  it('detects an encoded term and ignores clean copy', () => {
    const sample = Buffer.from(ENCODED_TERMS[0]!, 'base64').toString('utf8');
    expect(bannedTermIndexes(`nota ${sample} publicada`).length).toBeGreaterThan(0);
    expect(bannedTermIndexes('I-ME distribuye equipos biomédicos en Medellín.')).toEqual([]);
    expect(bannedTermIndexes('referencia interna sin el token corto')).toEqual([]);
  });

  it('allows the term only inside a redirect source rule', () => {
    const term = Buffer.from(ENCODED_TERMS[ENCODED_TERMS.length - 2]!, 'base64').toString('utf8');
    const warnIndex = ENCODED_TERMS.length - 2;
    const rule = `RewriteRule ^es/robotica-rehabilitacion/${term}/?$ /es/robotica-rehabilitacion/comunicacion-videollamada/ [R=301,L]`;
    expect(bannedTermIndexes(rule)).toEqual([]);
    expect(bannedTermIndexes(`<a href="/es/robotica-rehabilitacion/${term}/">ficha</a>`)).toEqual([
      warnIndex,
    ]);
    expect(bannedTermIndexes(`data-tipo="robots-${term}"`)).toEqual([warnIndex]);
    expect(bannedTermIndexes(`id="rv-${term}"`)).toEqual([warnIndex]);
    expect(bannedTermIndexes(`nota ${term} suelta`)).toEqual([warnIndex]);
  });

  it('lists the Facebook profile already present in Organization.sameAs', () => {
    const llms = readFileSync(join(process.cwd(), 'public', 'llms.txt'), 'utf8');
    const profiles = llms.split('\n').find(line => line.startsWith('- Profiles:'));
    expect(profiles).toContain('https://www.facebook.com/profile.php?id=61592213295039');
    expect(profiles).toContain('https://www.instagram.com/imebiomed/');
    expect(profiles).toContain('https://x.com/IMEbiomed');
    expect(profiles).toContain(
      'https://www.linkedin.com/company/ime-international-medical-enterprise/'
    );
    expect(profiles).toContain('https://www.youtube.com/@IMEbiomed');
    expect(llms).toContain('https://www.wikidata.org/wiki/Q143297189');
  });

  it.skipIf(!distReady && !mustScanDist)(
    'built product pages expose one Product and one organization node',
    () => {
      if (!distReady) throw new Error('dist/ is required');
      const htmlFiles = filesUnder(DIST).filter(file => {
        if (!file.endsWith('.html')) return false;
        const rel = relative(DIST, file).replaceAll('\\', '/');
        // Shells privados noindex y el limpiador de service worker no son páginas públicas.
        if (rel === 'clear-sw.html') return false;
        return !/^(?:admin|comercial|mkt|congreso)(?:\/|$)/.test(rel);
      });
      const productFiles = htmlFiles.filter(file =>
        /\/(?:es\/productos|en\/products)\/[^/]+\/index\.html$/.test(file)
      );
      expect(productFiles.length).toBeGreaterThan(100);

      let withOneProduct = 0;
      const offerWithoutPrice: string[] = [];
      const emptyJsonLd: string[] = [];
      const ratings: string[] = [];
      const orgProblems: string[] = [];

      for (const file of htmlFiles) {
        const html = readFileSync(file, 'utf8');
        const blocks = jsonLdBlocks(html);
        let products = 0;
        let definingOrgs = 0;
        for (const block of blocks) {
          if (hasEmptyJsonLd(block)) emptyJsonLd.push(relative(DIST, file));
          walk(block, record => {
            if (record['@id'] === ORG_ID && record['@type'] != null) definingOrgs += 1;
            if (isProductType(record['@type'])) products += 1;
            if ('aggregateRating' in record || 'review' in record) {
              ratings.push(relative(DIST, file));
            }
            const offer = record['offers'];
            if (offer && typeof offer === 'object' && !Array.isArray(offer)) {
              const price = (offer as { price?: unknown }).price;
              if (typeof price !== 'number' || !priceAppears(html, price)) {
                offerWithoutPrice.push(relative(DIST, file));
              }
            }
          });
        }
        if (definingOrgs !== 1) orgProblems.push(`${relative(DIST, file)}:${definingOrgs}`);
        if (/\/(?:es\/productos|en\/products)\/[^/]+\/index\.html$/.test(file) && products === 1) {
          withOneProduct += 1;
        }
      }

      expect(withOneProduct / productFiles.length).toBeGreaterThanOrEqual(0.95);
      expect(offerWithoutPrice).toEqual([]);
      expect(emptyJsonLd).toEqual([]);
      expect(ratings).toEqual([]);
      expect(orgProblems).toEqual([]);
    },
    30_000
  );

  it.skipIf(!distReady && !mustScanDist)(
    'built public files omit the encoded term list',
    () => {
      if (!distReady) throw new Error('dist/ is required');
      const scanned = filesUnder(DIST).filter(file => /\.(html|txt|md|xml|json)$/i.test(file));
      const hits: string[] = [];
      for (const file of scanned) {
        const indexes = bannedTermIndexes(readFileSync(file, 'utf8'));
        if (indexes.length > 0) hits.push(`${relative(DIST, file)} [${indexes.join(',')}]`);
      }
      expect(hits).toEqual([]);
    },
    60_000
  );
});
