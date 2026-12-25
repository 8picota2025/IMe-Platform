import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import es from '../i18n/es.json';
import en from '../i18n/en.json';
import { getLocalizedPath } from '../i18n/utils';
import { seoZuowei, ZUOWEI_PRODUCTOS } from '../data/zuowei-catalogo';
import { notaRegulatoriaZuowei, textoSinPromesaDeVenta } from './zuowei-sin-venta';

const htaccess = readFileSync(new URL('../../public/.htaccess', import.meta.url), 'utf8');

describe('cumplimiento SEO diciembre 2026', () => {
  it('redirige el PDF y las páginas antiguas del PadBot P2', () => {
    expect(htaccess).toContain(
      'RewriteRule ^assets/productos/importados/padbot-p2-robot-telepresencia/ficha-padbot-p2-robot-telepresencia\\.pdf$ /assets/productos/fichas/ficha-padbot-p2-robot-comunicacion.pdf [R=301,L]'
    );
    expect(htaccess).toContain(
      'RewriteRule ^assets/productos/importados/padbot-p2-robot-comunicacion/ficha-padbot-p2-robot-comunicacion\\.pdf$ /assets/productos/fichas/ficha-padbot-p2-robot-comunicacion.pdf [R=301,L]'
    );
    expect(
      existsSync(
        new URL(
          '../../public/assets/productos/fichas/ficha-padbot-p2-robot-comunicacion.pdf',
          import.meta.url
        )
      )
    ).toBe(true);
    expect(htaccess).toContain(
      'RewriteRule ^es/robotica-rehabilitacion/telepresencia/?$ /es/robotica-rehabilitacion/comunicacion-videollamada/ [R=301,L]'
    );
    expect(htaccess).toContain(
      'RewriteRule ^en/robotics-rehabilitation/telepresencia/?$ /en/robotics-rehabilitation/communication-video-calling/ [R=301,L]'
    );
  });

  it('traduce el slug de la página de comunicación entre ES y EN', () => {
    expect(getLocalizedPath('/es/robotica-rehabilitacion/comunicacion-videollamada/', 'en')).toBe(
      '/en/robotics-rehabilitation/communication-video-calling/'
    );
    expect(getLocalizedPath('/en/robotics-rehabilitation/communication-video-calling/', 'es')).toBe(
      '/es/robotica-rehabilitacion/comunicacion-videollamada/'
    );
  });

  it('cambia el sello del pie sin afirmar certificados INVIMA', () => {
    expect(es.footer.certif).toBe('Distribuidor de equipos biomédicos en Colombia');
    expect(en.footer.certif).toBe('Medical equipment distributor in Colombia');
    expect(es.footer.certif).not.toMatch(/Certificados INVIMA/i);
    expect(en.footer.certif).not.toMatch(/INVIMA Certified/i);
  });

  it('alinea ZW568, ZW598 y ZW518 al trámite, sin número', () => {
    for (const sku of ['ZW568', 'ZW598', 'ZW518']) {
      const producto = ZUOWEI_PRODUCTOS.find(item => item.sku === sku);
      expect(producto).toBeTruthy();
      expect(notaRegulatoriaZuowei('es')).toBe('Registro sanitario INVIMA en trámite');
      expect(notaRegulatoriaZuowei('en')).toBe('INVIMA sanitary registration in process');
      const seoEs = seoZuowei(producto!.slug, 'es');
      const seoEn = seoZuowei(producto!.slug, 'en');
      expect(seoEs?.description.length).toBeLessThanOrEqual(155);
      expect(seoEn?.description.length).toBeLessThanOrEqual(155);
      expect(seoEs?.description).toContain('Registro sanitario INVIMA en trámite');
      expect(seoEn?.description).toContain('INVIMA sanitary registration in process');
      expect(seoEs?.description).not.toMatch(/No está a la venta|INVIMA\s+\d/i);
      expect(producto?.descripcion_larga_es).toContain('Registro sanitario INVIMA en trámite');
      expect(producto?.descripcion_larga_es).not.toMatch(/no disponible para venta/i);
    }
  });

  it('ninguna ficha Zuowei contradice el trámite', () => {
    for (const producto of ZUOWEI_PRODUCTOS) {
      const ficha = JSON.stringify(producto);
      expect(ficha).toContain('Registro sanitario INVIMA en trámite');
      expect(ficha).toContain('INVIMA sanitary registration in process');
      expect(ficha).not.toMatch(/sin registro sanitario|no INVIMA health registration/i);
    }
    const cuerpo = textoSinPromesaDeVenta(
      'Texto. Producto sin registro sanitario INVIMA en Colombia; no disponible para venta.',
      notaRegulatoriaZuowei('es')
    );
    expect(cuerpo).toBe('Texto. Registro sanitario INVIMA en trámite.');
    expect(cuerpo).not.toMatch(/no disponible para venta/i);
  });
});
