import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { catalogoRepuestosLocal } from './repuestos-biomedicos';
import { precioCopDe } from './repuestos-precio';
import { CODIGOS_TABLA_MONITOR, filasTablaMonitor } from './repuestos-monitor-guia';
import { snippetConocimiento } from './conocimiento-snippets';
import { extraerPreguntasFrecuentes } from '../lib/conocimiento-articulo';
import { parseBorrador } from '../lib/conocimiento-clusters';
import { cuerpoArticuloPublico } from '../lib/datos';
import { getArticulosConocimiento } from '../lib/conocimiento-borradores';

describe('guía de repuestos de monitor', () => {
  it('arma la tabla desde el catálogo, con el precio de los datos', () => {
    const filas = filasTablaMonitor(catalogoRepuestosLocal());
    expect(filas.map(fila => fila.codigo)).toEqual([...CODIGOS_TABLA_MONITOR]);
    for (const fila of filas) {
      expect(fila.precioCop).toBe(precioCopDe(fila.codigo));
      expect(fila.slug.length).toBeGreaterThan(0);
    }
  });

  it('publica 8 preguntas y un title de 60 caracteres o menos', () => {
    const raw = readFileSync(
      new URL(
        './conocimiento-borradores/repuestos-accesorios-monitor-signos-vitales.md',
        import.meta.url
      ),
      'utf8'
    );
    const borrador = parseBorrador(raw);
    expect(borrador?.publicado).toBe(true);
    expect(extraerPreguntasFrecuentes(borrador?.cuerpo_es ?? '')).toHaveLength(8);
    const snippet = snippetConocimiento('repuestos-accesorios-monitor-signos-vitales', 'es');
    expect(snippet?.title.length).toBeLessThanOrEqual(60);
    expect(snippet?.description.length).toBeLessThanOrEqual(155);
    expect(snippet?.h1).toContain('cómo identificar el que necesita');
    expect(borrador?.cuerpo_en).toBe('');
    expect(cuerpoArticuloPublico('en', borrador?.cuerpo_es ?? '', '')).toBeNull();
    expect(cuerpoArticuloPublico('es', borrador?.cuerpo_es ?? '', '')).toContain('monitor');
  });

  it('no publica la guía en inglés y conserva camas y robots', async () => {
    const en = await getArticulosConocimiento('en');
    const es = await getArticulosConocimiento('es');
    const slugsEn = en.map(articulo => articulo.slug);
    const slugsEs = es.map(articulo => articulo.slug);
    expect(slugsEs).toContain('repuestos-accesorios-monitor-signos-vitales');
    expect(slugsEn).not.toContain('repuestos-accesorios-monitor-signos-vitales');
    expect(slugsEn).toContain('como-elegir-cama-hospitalaria-electrica');
    expect(slugsEn).toContain('robots-in-colombia');
    const htaccess = readFileSync(new URL('../../public/.htaccess', import.meta.url), 'utf8');
    expect(htaccess).toContain(
      'RewriteRule ^en/knowledge/repuestos-accesorios-monitor-signos-vitales/?$ /es/conocimiento/repuestos-accesorios-monitor-signos-vitales/ [R=301,L]'
    );
    const llms = readFileSync(new URL('../../public/llms.txt', import.meta.url), 'utf8');
    expect(llms).toContain('/es/conocimiento/repuestos-accesorios-monitor-signos-vitales/');
    expect(llms).not.toContain('/en/knowledge/repuestos-accesorios-monitor-signos-vitales/');
  });
});
