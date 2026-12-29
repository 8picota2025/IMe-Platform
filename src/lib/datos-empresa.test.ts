import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DATOS_EMPRESA, etiquetaDatosEmpresa } from './datos-empresa';

describe('datos de la empresa', () => {
  it('uses the same public facts in Spanish and English', () => {
    expect(DATOS_EMPRESA.legalName).toBe('International Medical Enterprise IME S.A.S.');
    expect(DATOS_EMPRESA.nit).toBe('901871720-1');
    expect(DATOS_EMPRESA.address).toBe('CR 43 A 1 50, Medellín, Antioquia, Colombia');
    expect(DATOS_EMPRESA.phoneDisplay).toBe('+57 313 724 7353');
    expect(DATOS_EMPRESA.phoneTel).toBe('+57-313-724-7353');
    expect(DATOS_EMPRESA.phoneWa).toBe('https://wa.me/573137247353');
    expect(DATOS_EMPRESA.coverage).toBe('Colombia');
    expect(etiquetaDatosEmpresa('es').title).toBe('Datos de la empresa');
    expect(etiquetaDatosEmpresa('en').title).toBe('Company facts');
    expect(DATOS_EMPRESA.profiles).toHaveLength(5);
  });
});

function htmlFiles(directory: string): string[] {
  const files: string[] = [];
  for (const name of readdirSync(directory)) {
    const absolute = join(directory, name);
    if (statSync(absolute).isDirectory()) files.push(...htmlFiles(absolute));
    else if (name.endsWith('.html')) files.push(absolute);
  }
  return files;
}

const nosotros = join(process.cwd(), 'dist/es/nosotros/index.html');
const ready =
  existsSync(nosotros) && readFileSync(nosotros, 'utf8').includes('Datos de la empresa');

describe('built company facts', () => {
  it.skipIf(!ready && process.env.REQUIRE_DIST !== '1')(
    'repeats one phone and the same facts on public pages',
    () => {
      if (!ready) throw new Error('dist/es/nosotros/index.html is required');
      const pages = [
        'dist/es/nosotros/index.html',
        'dist/en/about/index.html',
        'dist/es/contacto/index.html',
        'dist/en/contact/index.html',
        'dist/es/index.html',
      ];
      for (const page of pages) {
        const html = readFileSync(page, 'utf8');
        expect(html, page).toContain(DATOS_EMPRESA.legalName);
        expect(html, page).toContain(DATOS_EMPRESA.nit);
        expect(html, page).toContain('CR 43 A 1 50');
        expect(html, page).toContain(DATOS_EMPRESA.phoneDisplay);
      }
      const article = readFileSync(
        'dist/es/conocimiento/como-elegir-un-monitor-biomedico/index.html',
        'utf8'
      );
      expect(article).toContain('Última actualización');
      expect(article).toContain('datetime="2026-06-01T10:00:00.000Z"');

      const colombia = new Set<string>();
      const whatsapp = new Set<string>();
      for (const file of htmlFiles('dist')) {
        const html = readFileSync(file, 'utf8');
        for (const match of html.matchAll(/\+57[\d\s()-]{6,}/g)) {
          colombia.add(match[0].replace(/\D/g, ''));
        }
        for (const match of html.matchAll(/wa\.me\/(\d+)/g)) whatsapp.add(match[1] ?? '');
      }
      expect([...colombia]).toEqual(['573137247353']);
      expect([...whatsapp]).toEqual(['573137247353']);
    },
    30_000
  );
});
