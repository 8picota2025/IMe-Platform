import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import mock from '../data/mock-productos.json';
import { getProductoSeoCopy } from '../data/producto-seo-copy';
import { fichaSinMencionPrecio } from './ficha-sin-precio';

const MENCION =
  /\bprecios?\b|\bprices?\b|\bpriced\b|\bcotiz|\bquot|\bCOP\b|\bIVA\b|\bVAT\b|\bcostos?\b|\$\s?\d/i;
const filas = (mock as Array<Record<string, unknown>>).filter(fila =>
  fichaSinMencionPrecio(String(fila['slug']))
);

describe('lámparas cielíticas sin precio', () => {
  it('cubre las cinco fichas y ninguna otra lámpara', () => {
    expect(filas).toHaveLength(5);
    expect(fichaSinMencionPrecio('lampara-rodable-ref-led-rx36-ilumitec')).toBe(false);
    expect(fichaSinMencionPrecio(null)).toBe(false);
  });

  it.each(filas.map(fila => [String(fila['slug']), fila] as const))(
    '%s: ni precio ni menciones',
    (slug, fila) => {
      expect(fila['precio']).toBeNull();
      expect(fila['fulfillment_mode']).toBe('cotizacion');
      expect(
        JSON.stringify(fila).replace(/"(?:precio\w*|fulfillment_mode|moneda)":[^,}]+/g, '')
      ).not.toMatch(MENCION);
      for (const locale of ['es', 'en'] as const) {
        const copy = getProductoSeoCopy(slug, locale);
        expect(copy).toBeDefined();
        expect(JSON.stringify(copy)).not.toMatch(MENCION);
        expect(copy!.title.length).toBeLessThanOrEqual(60);
        expect(copy!.description.length).toBeLessThanOrEqual(155);
      }
    }
  );

  it.each(['es/lampara-cialitica', 'en/surgical-light'])('la guía %s no habla de precio', ruta => {
    const fuente = readFileSync(new URL(`../pages/${ruta}.astro`, import.meta.url), 'utf8');
    expect(fuente.replace(/sinPrecio/g, '')).not.toMatch(MENCION);
  });
});
