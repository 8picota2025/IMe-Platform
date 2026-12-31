import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  serializeSitemapItem,
  chunkProducts,
  chunkKnowledge,
  lastmodForPathname,
  honestIso,
  setContentLastmod,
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
      '/es/dotacion-consultorio-ips/',
      '/en/clinic-equipment-checklist/',
      '/es/conocimiento/publicar/',
      '/es/monitores-biolight-uci/',
      '/es/bastones/',
      '/en/canes/',
      '/es/tensiometros-digitales/',
      '/en/digital-blood-pressure-monitors/',
      '/es/lampara-cialitica/',
      '/en/surgical-light/',
      '/es/conocimiento/robots-en-colombia/',
      '/en/knowledge/robots-in-colombia/',
      '/es/conocimiento/clasificacion-riesgo-dispositivos-medicos/',
      '/en/medical-device-classification-colombia/',
      '/es/conocimiento/renovacion-modificacion-registro-invima/',
      '/en/invima-registration-timelines-renewals/',
      '/es/conocimiento/sisdis-reporte-precios-dispositivos-medicos/',
      '/en/knowledge/sisdis-medical-device-price-reporting/',
      '/es/robotica-rehabilitacion/comunicacion-videollamada/',
      '/en/robotics-rehabilitation/communication-video-calling/',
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
    expect(typeof item.lastmod).toBe('string');
    expect(Date.parse(String(item.lastmod))).toBeLessThanOrEqual(Date.now());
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

  it('no indexa la guía de repuestos en inglés ni le pone hreflang EN', () => {
    const en = 'https://i-me.com.co/en/knowledge/repuestos-accesorios-monitor-signos-vitales/';
    expect(isIndexableSitemapUrl(en)).toBe(false);
    const es = serializeSitemapItem({
      url: 'https://i-me.com.co/es/conocimiento/repuestos-accesorios-monitor-signos-vitales/',
    });
    const langs = (es.links ?? []).map(link => link.lang);
    expect(langs).toContain('es');
    expect(langs).not.toContain('en');
    expect(
      isIndexableSitemapUrl(
        'https://i-me.com.co/en/knowledge/como-elegir-cama-hospitalaria-electrica/'
      )
    ).toBe(true);
    expect(isIndexableSitemapUrl('https://i-me.com.co/en/knowledge/robots-in-colombia/')).toBe(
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

  it('fecha de página desde el commit del archivo, y de producto desde el CMS o la ficha', () => {
    const dates = JSON.parse(
      readFileSync(new URL('../../scripts/sitemap-page-dates.json', import.meta.url), 'utf8')
    ) as Record<string, string>;
    const days = new Set(Object.values(dates).map(value => value.slice(0, 10)));
    expect(days.size).toBeGreaterThanOrEqual(10);
    for (const value of Object.values(dates)) {
      expect(Date.parse(value)).toBeLessThanOrEqual(Date.now());
    }
    expect(lastmodForPathname('/es/monitores-biolight-uci/')).toBe(
      dates['/es/monitores-biolight-uci/']
    );
    expect(honestIso('2099-01-01T00:00:00.000Z')).toBeUndefined();
    setContentLastmod('/es/productos/con-fecha-cms/', '2026-10-18T12:00:00.000Z');
    setContentLastmod('/en/products/con-fecha-cms/', '2026-10-18T12:00:00.000Z');
    expect(lastmodForPathname('/es/productos/con-fecha-cms/')).toBe('2026-10-18T12:00:00.000Z');
    expect(
      serializeSitemapItem({ url: 'https://i-me.com.co/en/products/con-fecha-cms/' }).lastmod
    ).toBe('2026-10-18T12:00:00.000Z');
    const spare = lastmodForPathname('/es/productos/adaptador-mindray-ref-115-068235-00/');
    expect(spare).toBe(dates['file:repuestos-publicos.json']);
    expect(Date.parse(spare ?? '')).toBeLessThanOrEqual(Date.now());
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
