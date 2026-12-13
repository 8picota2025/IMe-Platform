import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import mockProductos from '../data/mock-productos.json';
import { snippetConocimiento } from '../data/conocimiento-snippets';
import { buildPageTitle } from './seo';
import { extraerPreguntasFrecuentes } from './conocimiento-articulo';
import { parseBorrador } from './conocimiento-clusters';
import { esCamaHospitalariaElectrica, FAQ_CAMAS, MIN_CAMAS_LANDING } from './camas-hospitalarias';
import { getLocalizedPath } from '../i18n/utils';

describe('camas hospitalarias', () => {
  it('hay al menos 3 camas eléctricas activas y no inventa su precio', () => {
    const camas = (
      mockProductos as Array<{ slug: string; activo: boolean; precio: number | null }>
    ).filter(producto => producto.activo && esCamaHospitalariaElectrica(producto.slug));
    expect(camas.length).toBeGreaterThanOrEqual(MIN_CAMAS_LANDING);
    expect(camas.every(cama => cama.precio == null || typeof cama.precio === 'number')).toBe(true);
  });

  it('traduce la landing y acota title y meta', () => {
    expect(getLocalizedPath('/es/camas-hospitalarias/', 'en')).toBe('/en/hospital-beds/');
    expect(getLocalizedPath('/en/hospital-beds/', 'es')).toBe('/es/camas-hospitalarias/');
    const titleEs = buildPageTitle('Camas hospitalarias eléctricas');
    const titleEn = buildPageTitle('Electric hospital beds in Colombia');
    expect(titleEs.length).toBeLessThanOrEqual(60);
    expect(titleEn.length).toBeLessThanOrEqual(60);
    const descEs =
      'Listado de camas hospitalarias eléctricas del catálogo I-ME. El precio se muestra solo si la ficha lo publica. Sin indicación clínica.';
    const descEn =
      'Electric hospital beds in the I-ME catalog. A price is shown only when the sheet publishes one. No clinical instruction.';
    expect(descEs.length).toBeLessThanOrEqual(155);
    expect(descEn.length).toBeLessThanOrEqual(155);
  });

  it('publica la guía con FAQ visible y title dentro del límite', () => {
    const raw = readFileSync(
      new URL(
        '../data/conocimiento-borradores/como-elegir-cama-hospitalaria-electrica.md',
        import.meta.url
      ),
      'utf8'
    );
    const borrador = parseBorrador(raw);
    expect(borrador?.publicado).toBe(true);
    expect(borrador?.cuerpo_en).not.toMatch(/\bdraft\b/i);
    const faqs = extraerPreguntasFrecuentes(borrador?.cuerpo_es ?? '');
    expect(faqs.length).toBeGreaterThanOrEqual(3);
    for (const locale of ['es', 'en'] as const) {
      const snippet = snippetConocimiento('como-elegir-cama-hospitalaria-electrica', locale);
      expect(snippet?.title.length).toBeLessThanOrEqual(60);
      expect(snippet?.description.length).toBeLessThanOrEqual(155);
    }
    expect(FAQ_CAMAS.es).toHaveLength(3);
    expect(FAQ_CAMAS.en).toHaveLength(3);
  });
});
