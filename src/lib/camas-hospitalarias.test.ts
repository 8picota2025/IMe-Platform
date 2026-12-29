import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import mockProductos from '../data/mock-productos.json';
import { snippetConocimiento } from '../data/conocimiento-snippets';
import { buildPageTitle } from './seo';
import { extraerPreguntasFrecuentes } from './conocimiento-articulo';
import { parseBorrador } from './conocimiento-clusters';
import {
  esCamaHospitalariaElectrica,
  FAQ_CAMAS,
  grupoCama,
  medidasCama,
  MIN_CAMAS_LANDING,
  SEO_CAMAS,
} from './camas-hospitalarias';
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
    const titleEs = buildPageTitle(SEO_CAMAS.es.title);
    const titleEn = buildPageTitle(SEO_CAMAS.en.title);
    expect(titleEs.length).toBeLessThanOrEqual(60);
    expect(titleEn.length).toBeLessThanOrEqual(60);
    expect(SEO_CAMAS.es.description.length).toBeLessThanOrEqual(155);
    expect(SEO_CAMAS.en.description.length).toBeLessThanOrEqual(155);
  });

  it('separa hospitalización, UCI y casa, y deja fuera las mesas de terapia espinal', () => {
    expect(grupoCama('cama-electrica-3-funciones-ref-kpc-bd02')).toBe('hospitalizacion');
    expect(grupoCama('cama-hospitalaria-electrica-ref-v6k-saikang')).toBe('hospitalizacion');
    expect(grupoCama('cama-uci-electrica-ref-y8t-saikang')).toBe('uci');
    expect(grupoCama('cama-electrica-para-cuidado-domiciliario-ref-sk-hd01-saikang')).toBe('casa');
    expect(grupoCama('cama-hospitalaria-electrica-ref-sk-pb021-saikang')).toBeNull();
    expect(grupoCama('cama-hospitalaria-manual-ref-b-2000-advanced')).toBeNull();
    expect(grupoCama('cama-pediatrica-ref-cr0q-saikang')).toBeNull();
    expect(grupoCama('cama-de-atencion-domiciliaria-ref-hb422-saikang')).toBeNull();
  });

  it('lee las medidas publicadas y no completa las que faltan', () => {
    expect(
      medidasCama([
        { clave: 'Parámetro técnico 1', valor: 'External size (LxW): 2085x995 mm' },
        { clave: 'Parámetro técnico 2', valor: 'Safe working load: 200 kg' },
        { clave: 'Parámetro técnico 3', valor: 'Height adjustment: 420-730mm' },
        { clave: 'Parámetro técnico 4', valor: 'Back-rest adjustment: 0-75° (±5°)' },
      ])
    ).toEqual({
      carga: '200 kg',
      medidas: '2085 × 995 mm',
      altura: '420 a 730 mm',
      respaldo: '0 a 75°',
    });
    expect(
      medidasCama([
        { clave: 'Tamaño externo (L×W×H)', valor: '2280×1090×435-725 mm±10' },
        { clave: 'Respaldo', valor: '75°±10°' },
      ])
    ).toEqual({ carga: null, medidas: '2280 × 1090 mm', altura: '435 a 725 mm', respaldo: '75°' });
    expect(
      medidasCama([
        { clave: 'Dimensiones totales', valor: '2133 mm x 1041 mm (84" x 41")' },
        { clave: 'Característica', valor: 'Altura: 7.2-30" (modelo 1)' },
      ])
    ).toEqual({ carga: null, medidas: '2133 × 1041 mm', altura: null, respaldo: null });
    expect(medidasCama([{ clave: 'Modelo', valor: 'GB8E' }])).toEqual({
      carga: null,
      medidas: null,
      altura: null,
      respaldo: null,
    });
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
