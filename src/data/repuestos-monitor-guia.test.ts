import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { catalogoRepuestosLocal } from './repuestos-biomedicos';
import { precioCopDe } from './repuestos-precio';
import { CODIGOS_TABLA_MONITOR, filasTablaMonitor } from './repuestos-monitor-guia';
import { snippetConocimiento } from './conocimiento-snippets';
import { extraerPreguntasFrecuentes } from '../lib/conocimiento-articulo';
import { parseBorrador } from '../lib/conocimiento-clusters';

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
  });
});
