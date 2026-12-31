import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { pageMarkdownFromHtml } from '../../scripts/generate-agent-markdown.mjs';
import { productLine } from '../../scripts/generate-llms-full.mjs';
import { QUE_ES_IME } from '../data/identidad-publica';

const html = `<!doctype html>
<html lang="es">
<head>
  <title>Ignored title | I-ME</title>
  <meta name="description" content="Texto de la ficha." />
  <link rel="canonical" href="https://i-me.com.co/es/nosotros/" />
  <script type="application/ld+json">{"dateModified":"2026-08-30T01:00:00.000Z"}</script>
</head>
<body>
  <a href="#main-content">Saltar al contenido principal</a>
  <div class="consent">Aceptar cookies</div>
  <header><nav>Catálogo</nav></header>
  <main id="main-content">
    <h1>Quiénes somos</h1>
    <p>I-ME distribuye equipos biomédicos en Colombia.</p>
    <table><tr><th>Parámetro</th><th>Detalle</th></tr><tr><td>Pantalla</td><td>12 pulgadas</td></tr></table>
    <details><summary>¿Hay envío?</summary><p>Se confirma en la cotización.</p></details>
  </main>
  <div class="carrito">3 productos en el carrito</div>
  <footer>Pie institucional</footer>
</body>
</html>`;

describe('markdown for agents', () => {
  it('keeps citable links and drops page controls', () => {
    const page = `<html lang="en"><head><link rel="canonical" href="https://i-me.com.co/en/families/monitores/" /></head><main>
      <h1>Monitors</h1>
      <h3><button type="button">Intensive care</button></h3>
      <p>See <a href="/en/products/m12/?utm=x">Biolight M12</a>.</p>
      <li class="card"><a href="/en/products/s12/"><h3>Biolight S12</h3></a><p>12.1 inch</p><button>Add to quote</button></li>
      <a href="/en/cart/">Cart</a><a href="#top">Top</a>
      <form><select><option>Germany (+49)</option></select></form>
      <p>It doesn&#39;t replace the manual.</p>
    </main></html>`;
    const md = pageMarkdownFromHtml(page, '/en/families/monitores/');
    expect(md).toContain('Contact: +57 313 724 7353 · https://i-me.com.co/en/contact/');
    expect(md).toContain('### Intensive care');
    expect(md).toContain('See [Biolight M12](https://i-me.com.co/en/products/m12/).');
    expect(md).toMatch(
      /^- Biolight S12 .*https:\/\/i-me\.com\.co\/en\/products\/s12\/ 12\.1 inch$/m
    );
    expect(md).toContain("It doesn't replace the manual.");
    expect(md).not.toMatch(/Germany|Add to quote|\/en\/cart\/|#top|utm/);
  });

  it('describes a product with its published structured data only', () => {
    const ld = (product: object) =>
      `<script type="application/ld+json">${JSON.stringify({ '@graph': [{ '@type': 'Organization' }, { '@type': 'Product', ...product }] })}</script>`;
    const url = 'https://i-me.com.co/es/productos/x/';
    expect(
      productLine(
        ld({
          name: 'Silla X',
          brand: { name: 'KP' },
          category: 'Movilidad',
          offers: { price: 119000, priceCurrency: 'COP' },
        }),
        url,
        'es'
      )
    ).toBe(`- [Silla X](${url}) · marca KP; Movilidad; precio publicado 119000 COP`);
    expect(productLine(ld({ name: 'Lamp' }), url, 'en')).toBe(
      `- [Lamp](${url}) · price on request`
    );
    expect(productLine('<html></html>', url, 'es')).toBe('');
  });

  it('keeps the main content and drops chrome', () => {
    const md = pageMarkdownFromHtml(html, '/es/nosotros/');
    expect(md.startsWith('# Quiénes somos')).toBe(true);
    expect(md).toContain('Texto de la ficha.');
    expect(md).toContain('Canonical: https://i-me.com.co/es/nosotros/');
    expect(md).toContain('Language: es');
    expect(md).toContain('Updated: 2026-08-30');
    expect(md).toContain('Contact: +57 313 724 7353 · https://i-me.com.co/es/contacto/');
    expect(md).toContain('| Parámetro | Detalle |');
    expect(md).toContain('| Pantalla | 12 pulgadas |');
    expect(md).toContain('¿Hay envío?');
    expect(md.toLowerCase()).not.toContain('cookies');
    expect(md).not.toContain('Saltar al contenido');
    expect(md).not.toContain('productos en el carrito');
    expect(md).not.toContain('Pie institucional');
  });
});

describe('llms.txt matches the published identity', () => {
  const llms = readFileSync(join(process.cwd(), 'public', 'llms.txt'), 'utf8');

  it('uses the same description as the site', () => {
    expect(llms).toContain(QUE_ES_IME.es);
    expect(llms).toContain(QUE_ES_IME.en.replace(/, with its operating office.*$/, ''));
  });

  it('publishes only the official Medellín address and claims no certification', () => {
    expect(llms).toContain('CR 43 A 1 50, Medellín');
    expect(llms).not.toContain('Envigado');
    expect(llms).not.toContain('Calle 28 Sur 29 83');
    expect(llms).not.toMatch(/^- Domicilio registrado:/m);
    expect(llms).not.toMatch(/certified (?:devices|biomedical)/i);
    expect(llms).toContain('## API and MCP access for agents');
    expect(llms).toContain('https://www.wikidata.org/wiki/Q143297189');
  });
});

const dist = join(process.cwd(), 'dist');
const corpus = join(dist, 'llms-full.txt');
const must = process.env.REQUIRE_DIST === '1';

describe('built agent corpus', () => {
  it.skipIf(!existsSync(corpus) && !must)('llms-full, sitemap dates and image alts', () => {
    if (!existsSync(corpus)) throw new Error('dist/llms-full.txt is required');
    const full = readFileSync(join(dist, 'llms-full.txt'), 'utf8');
    expect(Buffer.byteLength(full, 'utf8')).toBeLessThan(1.5 * 1024 * 1024);
    const facts = full.split('## Families')[0] ?? '';
    expect(facts).toContain('901871720-1');
    expect(facts).toContain('CR 43 A 1 50');
    expect(facts).toContain('+57 313 724 7353');
    expect(facts).toContain('info@i-me.com.co');
    expect(facts).toContain('https://www.wikidata.org/wiki/Q143297189');
    expect(facts).not.toContain('Envigado');
    expect(facts).not.toContain('Calle 28 Sur 29 83');
    expect(full).toContain('## API and MCP access for agents');

    // Todas las fichas del sitemap, y ninguna otra, salen en el corpus.
    const listed = new Set(
      [...full.matchAll(/^- \[[^\n]+\]\((https:[^)]+)\) · /gm)].map(match => match[1])
    );
    const productUrls = [
      ...full.matchAll(/^- (https:\S+\/(?:es\/productos|en\/products)\/[^/\s]+\/)$/gm),
    ].map(match => match[1]);
    expect(productUrls.length).toBeGreaterThan(100);
    expect(productUrls.filter(url => !listed.has(url))).toEqual([]);
    expect(full).not.toMatch(/cielítica[^\n]*precio publicado/i);
    const phones = facts.match(/\+\d[\d ]{8,}\d/g) ?? [];
    expect(new Set(phones)).toEqual(new Set(['+57 313 724 7353']));
    expect(full).not.toMatch(/\+57(?! 313 724 7353)\s*\d/);
    expect(full).not.toContain('/evento/');

    const sitemapUrls = new Set<string>();
    const lastmods = new Set<string>();
    for (const name of readdirSync(dist)) {
      if (!name.endsWith('.xml') || !name.startsWith('sitemap')) continue;
      const xml = readFileSync(join(dist, name), 'utf8');
      for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
        const loc = match[1] ?? '';
        if (!loc.endsWith('.xml')) sitemapUrls.add(loc);
      }
      if (name !== 'sitemap-index.xml' && name !== 'sitemap.xml') {
        for (const block of xml.split('<url>').slice(1)) {
          const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? '';
          const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
          if (lastmod) {
            expect(Date.parse(lastmod), loc).toBeLessThanOrEqual(Date.now());
            lastmods.add(lastmod.slice(0, 10));
          }
        }
      }
    }
    expect(lastmods.size).toBeGreaterThanOrEqual(5);
    expect([...sitemapUrls].some(url => url.includes('/evento/'))).toBe(false);
    for (const line of full.match(/https:\/\/i-me\.com\.co[^\s)]+/g) ?? []) {
      const url = line.replace(/[)>.,]+$/, '');
      if (url.endsWith('.xml') || url.endsWith('llms-full.txt') || url.endsWith('llms.txt'))
        continue;
      if (
        url.includes('/api/v1/') ||
        url.endsWith('/openapi.json') ||
        url.includes('/.well-known/') ||
        url.endsWith('/ia/server-card.json')
      )
        continue;
      if (
        url.includes('instagram.com') ||
        url.includes('facebook.com') ||
        url.includes('linkedin.com') ||
        url.includes('youtube.com') ||
        url.includes('x.com')
      )
        continue;
      expect(sitemapUrls.has(url), url).toBe(true);
    }

    const pages = [
      'es/nosotros/index.md',
      'es/index.md',
      'es/familias/monitores/index.md',
      'es/conocimiento/monitor-signos-vitales-por-servicio/index.md',
      'es/repuestos-equipos-biomedicos/index.md',
      'es/productos/lampara-cielitica-ref-led-x36-ilumitec/index.md',
    ];
    for (const page of pages) {
      const md = readFileSync(join(dist, page), 'utf8');
      expect(md.startsWith('# '), page).toBe(true);
      expect(md, page).toContain('Language: es');
      expect(md.toLowerCase(), page).not.toContain('cookies');
      expect(md, page).not.toContain('Saltar al contenido');
      expect(md, page).not.toContain('productos en el carrito');
    }

    const productHtml = readdirSync(join(dist, 'es/productos'));
    const sample = productHtml.filter((_, index) => index % 20 === 0).slice(0, 30);
    const pillar = readFileSync(join(dist, 'es/repuestos-equipos-biomedicos/index.html'), 'utf8');
    const missingAlt = [
      ...sample.map(slug => join(dist, 'es/productos', slug, 'index.html')),
      join(dist, 'es/repuestos-equipos-biomedicos/index.html'),
    ].flatMap(file => {
      const tags = readFileSync(file, 'utf8').match(/<img\b[^>]*>/gi) ?? [];
      return tags.filter(tag => !/\balt\b/.test(tag)).map(tag => `${file} ${tag.slice(0, 80)}`);
    });
    expect(sample.length).toBeGreaterThanOrEqual(30);
    expect(missingAlt).toEqual([]);
    expect(pillar).toContain('alt=');
  });
});
