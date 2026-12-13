import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROBOTS, UNIX_ROBOTS } from '../data/robotica-ingenieria';
import { ZUOWEI_PRODUCTOS } from '../data/zuowei-catalogo';
import {
  DEMO_PROPIETARIO,
  DESCRIPCION_ORGANIZACION,
  GARANTIA_PROPIETARIO,
  OFERTA_PUBLICA,
  faqDemo,
  faqGarantia,
} from '../data/identidad-publica';
import { resumenLinea } from './resumen-linea';

function textoProhibido(texto: string): boolean {
  return /equitronic|northern|monnal|crius|\bT75\b|telepresen/i.test(texto);
}

const POLITICA_AJENA = /refund|devoluci[oó]n|reembolso|cancelaci[oó]n|\bcancellation\b/i;

describe('resumen de línea', () => {
  const slugs = [
    ...ROBOTS.map(robot => robot.slug),
    ...UNIX_ROBOTS.map(robot => robot.slug),
    ...ZUOWEI_PRODUCTOS.map(producto => producto.slug),
  ];

  it('cubre PadBot, Cruzr, UniX, C3 y Zuowei sin la ruta histórica en el texto', () => {
    expect(slugs.length).toBe(ROBOTS.length + UNIX_ROBOTS.length + ZUOWEI_PRODUCTOS.length);
    for (const locale of ['es', 'en'] as const) {
      for (const slug of slugs) {
        const resumen = resumenLinea(slug, locale);
        expect(resumen, slug).not.toBeNull();
        if (!resumen) continue;
        expect(resumen.hace.length).toBeGreaterThan(0);
        expect(resumen.hace.length).toBeLessThanOrEqual(3);
        expect(resumen.paraQuien.length).toBeGreaterThan(0);
        expect(resumen.paraQuien.length).toBeLessThanOrEqual(3);
        expect(resumen.beneficios.length).toBeLessThanOrEqual(3);
        const texto = [
          ...resumen.hace,
          ...resumen.paraQuien,
          ...resumen.beneficios,
          resumen.precio,
          resumen.invima ?? '',
        ].join(' ');
        expect(textoProhibido(texto)).toBe(false);
        expect(texto).not.toMatch(POLITICA_AJENA);
      }
    }
  });

  it('deja Zuowei sin número de registro y el resto bajo cotización', () => {
    for (const producto of ZUOWEI_PRODUCTOS) {
      const resumen = resumenLinea(producto.slug, 'es');
      const en = resumenLinea(producto.slug, 'en');
      const tramite = ['ZW568', 'ZW598', 'ZW518'].includes(producto.sku);
      if (tramite) {
        expect(resumen?.precio).toBe('Registro sanitario INVIMA en trámite.');
        expect(en?.precio).toBe('INVIMA sanitary registration in process.');
        expect(resumen?.invima).toBeNull();
      } else {
        expect(resumen?.invima).toBe('Registro sanitario INVIMA en trámite.');
        expect(resumen?.precio).toBe('No está a la venta.');
      }
      expect(`${resumen?.invima ?? ''} ${resumen?.precio ?? ''}`).not.toMatch(/\d/);
    }
    const padbot = resumenLinea(ROBOTS[0]!.slug, 'es');
    expect(padbot?.precio).toBe('Precio: bajo cotización.');
    expect(padbot?.invima).toBeNull();
    const unix = resumenLinea(UNIX_ROBOTS[0]!.slug, 'en');
    expect(unix?.precio).toBe('Price: on quote.');
  });
});

describe('identidad pública', () => {
  it('repite la demostración y la garantía del propietario, sin devoluciones', () => {
    expect(DEMO_PROPIETARIO.es).toBe(
      'La demostración se ofrece en eventos puntuales o cuando un cliente la solicita con una justificación.'
    );
    expect(GARANTIA_PROPIETARIO.es).toContain('primer año después de la compra');
    expect(GARANTIA_PROPIETARIO.es).toContain('mínimo de cinco años');
    expect(faqDemo('es').a).toContain(DEMO_PROPIETARIO.es);
    expect(faqGarantia('en').a).toContain(GARANTIA_PROPIETARIO.en);
    expect(DESCRIPCION_ORGANIZACION).toMatch(/se confirma por referencia/);
    const corpus = [
      DESCRIPCION_ORGANIZACION,
      ...Object.values(DEMO_PROPIETARIO),
      ...Object.values(GARANTIA_PROPIETARIO),
      faqDemo('es').a,
      faqGarantia('es').a,
      ...OFERTA_PUBLICA.es.map(item => `${item.label} ${item.href}`),
      ...OFERTA_PUBLICA.en.map(item => `${item.label} ${item.href}`),
    ].join('\n');
    expect(textoProhibido(corpus)).toBe(false);
    expect(corpus).not.toMatch(POLITICA_AJENA);
    expect(corpus).not.toContain('MerchantReturnPolicy');
  });

  it('deja la demostración y la garantía en llms.txt y en el corpus completo', () => {
    const llms = readFileSync(join(process.cwd(), 'public', 'llms.txt'), 'utf8');
    const full = readFileSync(join(process.cwd(), 'scripts', 'generate-llms-full.mjs'), 'utf8');
    for (const file of [llms, full]) {
      expect(file).toContain(DEMO_PROPIETARIO.es);
      expect(file).toContain(GARANTIA_PROPIETARIO.es);
      expect(file).toContain(GARANTIA_PROPIETARIO.en);
      expect(file).not.toContain('https://i-me.com.co/evento/');
      expect(file).not.toMatch(POLITICA_AJENA);
    }
  });
});
