import { describe, expect, it } from 'vitest';
import {
  serializeSitemapItem,
  chunkProducts,
  chunkKnowledge,
  lastmodForPathname,
} from '../../scripts/sitemap-seo.mjs';
import { goneProductSlugs, isIndexableSitemapUrl } from '../../scripts/sitemap-indexability.mjs';
import { getLocalizedPath } from '../i18n/utils';

describe('sitemap-seo', () => {
  it('da las mismas alternas que la web (getLocalizedPath) en rutas con par de sección o anidado', () => {
    const rutas = [
      '/es/conocimiento/tema/monitoreo-uci/',
      '/en/knowledge/topic/monitoreo-uci/',
      '/es/recursos/checklist-recepcion-monitor/',
      '/en/resources/monitor-receiving-checklist/',
      '/es/dotacion-monitoreo-uci/',
      '/en/icu-monitoring-projects/',
      '/es/conocimiento/publicar/',
      '/es/monitores-biolight-uci/',
      '/es/bastones/',
      '/en/canes/',
      '/es/tensiometros-digitales/',
      '/en/digital-blood-pressure-monitors/',
      '/es/lampara-cialitica/',
      '/en/surgical-light/',
    ];
    for (const ruta of rutas) {
      const links = serializeSitemapItem({ url: `https://i-me.com.co${ruta}` }).links ?? [];
      const es = links.find(l => l.lang === 'es')?.url;
      const en = links.find(l => l.lang === 'en')?.url;
      expect(es, ruta).toBe(`https://i-me.com.co${getLocalizedPath(ruta, 'es')}`);
      expect(en, ruta).toBe(`https://i-me.com.co${getLocalizedPath(ruta, 'en')}`);
    }
  });

  it('assigns high priority and hreflang to GSC campaign landings', () => {
    const item = serializeSitemapItem({
      url: 'https://i-me.com.co/es/monitores-biolight-uci/',
    });
    expect(item.priority).toBe(0.9);
    expect(item.changefreq).toBe('weekly');
    expect(item.lastmod).toBeUndefined();
    expect(item.links?.some(l => l.lang === 'en' && l.url.includes('biolight-icu-monitors'))).toBe(
      true
    );
  });

  it('links EN campaign URL back to ES hreflang', () => {
    const item = serializeSitemapItem({
      url: 'https://i-me.com.co/en/fisher-paykel-high-flow/',
    });
    expect(
      item.links?.some(l => l.lang === 'es' && l.url.includes('alto-flujo-fisher-paykel'))
    ).toBe(true);
  });

  it('maps conocimiento/publicar ↔ knowledge/publish for hreflang', () => {
    const item = serializeSitemapItem({
      url: 'https://i-me.com.co/es/conocimiento/publicar/',
    });
    expect(item.links?.some(l => l.lang === 'en' && l.url.endsWith('/en/knowledge/publish/'))).toBe(
      true
    );
  });

  it('no anuncia hreflang en inglés para el catálogo de repuestos', () => {
    const pilar = serializeSitemapItem({
      url: 'https://i-me.com.co/es/repuestos-equipos-biomedicos/',
    });
    expect(pilar.links).toBeUndefined();
    expect(pilar.priority).toBe(0.9);
    const ficha = serializeSitemapItem({
      url: 'https://i-me.com.co/es/productos/sensor-spo2-philips-ref-m1191bl/',
    });
    expect(ficha.links).toBeUndefined();
  });

  it('usa updated_at del artículo y omite lastmod cuando no hay fecha', () => {
    expect(lastmodForPathname('/es/conocimiento/como-elegir-un-monitor-biomedico/')).toBe(
      '2026-06-01T10:00:00.000Z'
    );
    const article = serializeSitemapItem({
      url: 'https://i-me.com.co/es/conocimiento/como-elegir-un-monitor-biomedico/',
    });
    const lastmod = article.lastmod;
    expect(lastmod).toBe('2026-06-01T10:00:00.000Z');
    if (typeof lastmod !== 'string') throw new Error('lastmod ausente');
    expect(Date.parse(lastmod)).toBeLessThanOrEqual(Date.now());
    const product = serializeSitemapItem({
      url: 'https://i-me.com.co/es/productos/sin-fecha/',
    });
    expect(product.lastmod).toBeUndefined();
  });

  it('chunks products and knowledge separately', () => {
    const product = chunkProducts({ url: 'https://i-me.com.co/es/productos/foo/' });
    const article = chunkKnowledge({
      url: 'https://i-me.com.co/es/conocimiento/caminadores-para-adultos-guia-compra-colombia/',
    });
    const page = chunkProducts({ url: 'https://i-me.com.co/es/servicios/' });
    expect(product?.url).toContain('/productos/');
    expect(article?.url).toContain('/conocimiento/');
    expect(page).toBeUndefined();
  });
});

describe('sitemap-indexability', () => {
  it('excludes private and legacy prefixes without substring false positives', () => {
    expect(isIndexableSitemapUrl('https://i-me.com.co/es/conocimiento/')).toBe(true);
    expect(isIndexableSitemapUrl('https://i-me.com.co/es/catalogo/')).toBe(true);
    expect(
      isIndexableSitemapUrl('https://i-me.com.co/es/registro-sanitario-invima-fabricantes/')
    ).toBe(true);
    expect(
      isIndexableSitemapUrl('https://i-me.com.co/en/medical-device-registration-colombia/')
    ).toBe(true);
    expect(isIndexableSitemapUrl('https://i-me.com.co/admin/')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/es/pago/xyz/')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/en/payment/xyz/')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/77/catalogo.html')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/1old/')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/blog/')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/es/conocimiento/publicar/')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/es/cotizacion/')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/es/productos/test/')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/es/productos/g-kp1-8160l/')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/en/products/g-kp1-8160l/')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/es/familias/terapia-de-infusion/')).toBe(
      false
    );
    expect(isIndexableSitemapUrl('https://i-me.com.co/en/families/terapia-de-infusion/')).toBe(
      false
    );
    expect(isIndexableSitemapUrl('https://i-me.com.co/es/familias/soluciones-iv/')).toBe(true);
    expect(isIndexableSitemapUrl('https://i-me.com.co/en/products/test/')).toBe(false);
    expect(
      isIndexableSitemapUrl('https://i-me.com.co/es/productos/test-de-pasarela-de-pagos/')
    ).toBe(false);
    expect(
      isIndexableSitemapUrl(
        'https://i-me.com.co/es/productos/lampara-quirurgica-ref-ainno-saikang/'
      )
    ).toBe(false);
    expect(
      isIndexableSitemapUrl('https://i-me.com.co/en/products/lampara-quirurgica-ref-ainno-saikang/')
    ).toBe(false);
    expect(
      isIndexableSitemapUrl('https://i-me.com.co/es/productos/monitor-administrativo-demo/')
    ).toBe(true);
    expect(isIndexableSitemapUrl('https://i-me.com.co/es/lib/analytics')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/assets/productos/x/ficha.pdf')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/evento/')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/es/catalogo/pagina/2/')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/es/familias/mobiliario/pagina/2/')).toBe(
      false
    );
    expect(isIndexableSitemapUrl('https://i-me.com.co/en/catalog/pagina/2/')).toBe(false);
    expect(isIndexableSitemapUrl('https://i-me.com.co/en/families/mobiliario/pagina/2/')).toBe(
      false
    );
    expect(isIndexableSitemapUrl('https://i-me.com.co/es/catalogo/')).toBe(true);
    expect(isIndexableSitemapUrl('https://i-me.com.co/es/familias/')).toBe(true);
    expect(isIndexableSitemapUrl('https://i-me.com.co/en/families/')).toBe(true);
    expect(
      isIndexableSitemapUrl('https://i-me.com.co/es/productos/mesita-de-noche-ref-sks008-saikang/')
    ).toBe(true);
  });

  it('omite del sitemap los productos que .htaccess responde con 410', () => {
    const gone = goneProductSlugs();
    expect(gone.has('test')).toBe(true);
    expect(gone.has('ejemplo-producto')).toBe(true);
    expect(gone.has('monitor-de-paciente-ref-m12-biolight')).toBe(false);
    expect(gone.has('monitor-de-paciente-ref-s12-biolight')).toBe(false);
    expect(gone.has('lampara-auxiliar-tipo-led-ref-110-dr-mach')).toBe(true);
    expect(
      isIndexableSitemapUrl(
        'https://i-me.com.co/es/productos/monitor-de-paciente-ref-s12-biolight/'
      )
    ).toBe(true);
  });
});
