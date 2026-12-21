import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * CatalogoExplorer's module script runs once under <ClientRouter />.
 * Without astro:page-load re-init, catalog → PDP → catalog leaves the
 * guided search and filters unbound on the fresh DOM.
 */
describe('CatalogoExplorer survives View Transitions', () => {
  const source = readFileSync(
    new URL('../components/CatalogoExplorer.astro', import.meta.url),
    'utf8'
  );

  it('re-boots initCatalogo on every astro:page-load', () => {
    expect(source).toContain("document.addEventListener('astro:page-load', bootCatalogo)");
    expect(source).toContain('bootCatalogo()');
    expect(source).toContain('__imeCatalogoCleanup');
    expect(source).toContain('initCatalogo(locale)');
  });

  it('reads locale inside boot so ES↔EN swaps stay correct', () => {
    const bootStart = source.indexOf('function bootCatalogo()');
    expect(bootStart).toBeGreaterThanOrEqual(0);
    const bootBody = source.slice(
      bootStart,
      source.indexOf('document.addEventListener', bootStart)
    );
    expect(bootBody).toContain("document.documentElement.lang === 'en' ? 'en' : 'es'");
  });
});
