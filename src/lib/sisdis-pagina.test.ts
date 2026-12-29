import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const paginaEs = readFileSync('src/pages/es/conocimiento/[slug].astro', 'utf8');
const paginaEn = readFileSync('src/pages/en/knowledge/[slug].astro', 'utf8');
const articulo = readFileSync(
  'src/data/conocimiento-borradores/sisdis-reporte-precios-dispositivos-medicos.md',
  'utf8'
);

describe('página SISDIS', () => {
  it('enlaza el CTA principal a contacto y no muestra el prediagnóstico', () => {
    expect(paginaEs).toContain("const ctaHref = esSisdis\n  ? '/es/contacto/'");
    expect(paginaEn).toContain("const ctaHref = esSisdis\n  ? '/en/contact/'");
    expect(paginaEs).toContain('esClusterInvima && !esSisdis && <InvimaConversion');
    expect(paginaEn).toContain('esClusterInvima && !esSisdis && <InvimaConversion');
    expect(articulo).toMatch(/^cluster: invima-regulacion$/m);
    expect(articulo).not.toContain('Esta nota recoge solo esos datos');
    expect(articulo).not.toContain('This note uses only those facts');
  });

  it('en el HTML publicado el CTA va a contacto y no aparece el bloque de prediagnóstico', () => {
    const es = 'dist/es/conocimiento/sisdis-reporte-precios-dispositivos-medicos/index.html';
    const en = 'dist/en/knowledge/sisdis-medical-device-price-reporting/index.html';
    if (!existsSync('dist')) return;
    expect(existsSync(es)).toBe(true);
    expect(existsSync(en)).toBe(true);
    const htmlEs = readFileSync(es, 'utf8');
    const htmlEn = readFileSync(en, 'utf8');
    expect(htmlEs).toContain(
      'href="/es/contacto/" class="btn btn-primary"'
    );
    expect(htmlEs).toContain('Hable con nuestro equipo regulatorio');
    expect(htmlEs).not.toContain('id="invima-prediagnostico"');
    expect(htmlEs).not.toContain('data-invima-prediagnostico');
    expect(htmlEn).toContain('href="/en/contact/" class="btn btn-primary"');
    expect(htmlEn).toContain('Talk to our regulatory team');
    expect(htmlEn).not.toContain('id="invima-prediagnostico"');
    expect(htmlEn).not.toContain('data-invima-prediagnostico');
  });
});
