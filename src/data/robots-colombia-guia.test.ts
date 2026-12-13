import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { extraerPreguntasFrecuentes } from '../lib/conocimiento-articulo';
import { parseBorrador } from '../lib/conocimiento-clusters';
import { getLocalizedPath } from '../i18n/utils';
import { snippetConocimiento } from './conocimiento-snippets';
import { SLUGS_ROBOTS_GUIA } from './robots-colombia-guia';

describe('guía robots en Colombia', () => {
  const raw = readFileSync(
    new URL('./conocimiento-borradores/robots-en-colombia.md', import.meta.url),
    'utf8'
  );
  const borrador = parseBorrador(raw);

  it('tiene 9 preguntas en cada idioma y no usa el término retirado', () => {
    expect(borrador?.publicado).toBe(true);
    expect(extraerPreguntasFrecuentes(borrador?.cuerpo_es ?? '')).toHaveLength(9);
    expect(extraerPreguntasFrecuentes(borrador?.cuerpo_en ?? '')).toHaveLength(9);
    const texto = `${borrador?.cuerpo_es} ${borrador?.cuerpo_en}`;
    expect(texto).not.toMatch(/telepresencia|telepresence/i);
    expect(SLUGS_ROBOTS_GUIA).toHaveLength(11);
  });

  it('traduce el slug y mantiene title y meta dentro del límite', () => {
    expect(getLocalizedPath('/es/conocimiento/robots-en-colombia/', 'en')).toBe(
      '/en/knowledge/robots-in-colombia/'
    );
    expect(getLocalizedPath('/en/knowledge/robots-in-colombia/', 'es')).toBe(
      '/es/conocimiento/robots-en-colombia/'
    );
    for (const [slug, locale] of [
      ['robots-en-colombia', 'es'],
      ['robots-in-colombia', 'en'],
    ] as const) {
      const snippet = snippetConocimiento(slug, locale);
      expect(snippet?.title.length).toBeLessThanOrEqual(60);
      expect(snippet?.description.length).toBeLessThanOrEqual(155);
    }
  });
});
