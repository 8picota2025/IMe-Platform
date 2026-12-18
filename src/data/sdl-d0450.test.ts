import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildFaqJsonLd, buildProductJsonLd, buildProductoSeo } from '../lib/seo';
import { getProductoSeoCopy } from './producto-seo-copy';

const PROHIBIDO = /carro inform[aá]tico|clinical trolley/i;
const SLUG = 'esterilizador-de-mesa-ref-sdl-d0450-saikang';
const SLUG_ANTERIOR = 'carro-informatico-clinico-ref-sdl-d0450-saikang';
const SLUG_LEGACY = 'saikang-sdl-d0450';
const NOMBRE = {
  es: 'Esterilizador de mesa SDL-D0450 Saikang',
  en: 'Tabletop Sterilizer SDL-D0450 Saikang',
} as const;
const FAMILIA = {
  es: 'Esterilización y control de infecciones',
  en: 'Sterilization and Infection Control',
} as const;

type Faq = { q: string; a: string };
type Fila = {
  slug: string;
  sku: string;
  nombre_es: string;
  nombre_en: string;
  descripcion_corta_es: string;
  descripcion_corta_en: string;
  descripcion_larga_es: string;
  descripcion_larga_en: string;
  aplicaciones_es: string[];
  aplicaciones_en: string[];
  beneficios_es: string[];
  beneficios_en: string[];
  valor_es: string;
  valor_en: string;
  preguntas_frecuentes_es: Faq[];
  preguntas_frecuentes_en: Faq[];
  seo_keywords_es: string[];
  seo_keywords_en: string[];
  atributos: {
    preguntas_frecuentes_es: Faq[];
    preguntas_frecuentes_en: Faq[];
    seo_keywords_es: string[];
    seo_keywords_en: string[];
    beneficios_es: string[];
    beneficios_en: string[];
    valor_es: string;
    valor_en: string;
    legacy_slugs: string[];
  };
};

function productoMock(): Fila {
  const productos = JSON.parse(
    readFileSync(join(process.cwd(), 'src/data/mock-productos.json'), 'utf8')
  ) as Fila[];
  const fila = productos.find(item => item.sku === 'SDL-D0450');
  if (!fila) throw new Error('SDL-D0450 no está en el mock');
  return fila;
}

function texto(value: unknown): string {
  return JSON.stringify(value);
}

describe('SDL-D0450 esterilizador de mesa', () => {
  const fila = productoMock();

  it('guarda el slug descriptivo y los slugs anteriores solo como legado', () => {
    expect(fila.slug).toBe(SLUG);
    expect(fila.atributos.legacy_slugs).toEqual(
      expect.arrayContaining([SLUG_ANTERIOR, SLUG_LEGACY])
    );
    expect(fila.atributos.legacy_slugs).not.toContain(SLUG);
  });

  it.each(['es', 'en'] as const)(
    'no pinta carro ni clinical trolley en %s (título, H1, meta, FAQ, JSON-LD, tarjeta)',
    locale => {
      const desdeColumnas = campos(fila, locale, 'columnas');
      const desdeAtributos = campos(fila, locale, 'atributos');
      for (const camposFicha of [desdeColumnas, desdeAtributos]) {
        expect(getProductoSeoCopy(fila.slug, locale)).toBeUndefined();
        const seo = buildProductoSeo(
          {
            nombre: camposFicha.nombre,
            descripcion_corta: camposFicha.descripcion_corta,
            imagen_principal: null,
            slug: fila.slug,
            seo_keywords: camposFicha.seo_keywords,
            precio: null,
            moneda: 'COP',
            referencia: 'SDL-D0450',
          },
          locale,
          FAMILIA[locale],
          'Saikang'
        );
        const faq = buildFaqJsonLd(camposFicha.preguntas);
        const jsonLd = buildProductJsonLd(
          {
            nombre: camposFicha.nombre,
            descripcion_corta: camposFicha.descripcion_corta,
            descripcion_larga: camposFicha.descripcion_larga,
            imagen_principal: null,
            slug: fila.slug,
            precio: null,
            moneda: 'COP',
            sku: fila.sku,
          },
          locale,
          FAMILIA[locale],
          'Saikang',
          { model: 'SDL-D0450' }
        );
        const tarjeta = `${camposFicha.nombre} ${camposFicha.descripcion_corta}`;
        const superficies = [
          seo.title,
          seo.description,
          camposFicha.nombre,
          camposFicha.descripcion_corta,
          camposFicha.descripcion_larga,
          tarjeta,
          ...camposFicha.preguntas.flatMap(item => [item.q, item.a]),
          ...camposFicha.beneficios,
          camposFicha.valor,
          texto(faq),
          texto(jsonLd),
        ];
        for (const superficie of superficies) {
          expect(superficie).not.toMatch(PROHIBIDO);
          expect(superficie).not.toMatch(/equipo de esterilizaci[oó]n/i);
          expect(superficie).not.toMatch(
            /en esta corrección|in this correction|esta corrección|this correction/i
          );
        }
        expect(seo.title).toContain('SDL-D0450');
        expect(seo.title).toContain('Saikang');
        expect(seo.title).toContain(
          locale === 'es' ? 'Esterilizador de mesa' : 'Tabletop Sterilizer'
        );
        if (locale === 'es') {
          expect(seo.title).toBe('Esterilizador de mesa SDL-D0450 Saikang | I-ME');
        }
        expect(camposFicha.nombre).toBe(NOMBRE[locale]);
        expect(jsonLd?.['name']).toBe(NOMBRE[locale]);
        expect(String(jsonLd?.['description'])).toContain(
          locale === 'es' ? 'Esterilizador de mesa' : 'Tabletop Sterilizer'
        );
        const preguntas = JSON.stringify(faq);
        expect(preguntas).toContain(
          locale === 'es' ? '¿Qué es el SDL-D0450?' : 'What is the SDL-D0450?'
        );
        expect(tarjeta).toContain(
          locale === 'es' ? 'central de esterilización' : 'sterile processing'
        );
      }
    }
  );
});

function campos(fila: Fila, locale: 'es' | 'en', origen: 'columnas' | 'atributos') {
  const en = locale === 'en';
  if (origen === 'atributos') {
    return {
      nombre: en ? fila.nombre_en : fila.nombre_es,
      descripcion_corta: en ? fila.descripcion_corta_en : fila.descripcion_corta_es,
      descripcion_larga: en ? fila.descripcion_larga_en : fila.descripcion_larga_es,
      preguntas: en
        ? fila.atributos.preguntas_frecuentes_en
        : fila.atributos.preguntas_frecuentes_es,
      seo_keywords: en ? fila.atributos.seo_keywords_en : fila.atributos.seo_keywords_es,
      beneficios: en ? fila.atributos.beneficios_en : fila.atributos.beneficios_es,
      valor: en ? fila.atributos.valor_en : fila.atributos.valor_es,
    };
  }
  return {
    nombre: en ? fila.nombre_en : fila.nombre_es,
    descripcion_corta: en ? fila.descripcion_corta_en : fila.descripcion_corta_es,
    descripcion_larga: en ? fila.descripcion_larga_en : fila.descripcion_larga_es,
    preguntas: en ? fila.preguntas_frecuentes_en : fila.preguntas_frecuentes_es,
    seo_keywords: en ? fila.seo_keywords_en : fila.seo_keywords_es,
    beneficios: en ? fila.beneficios_en : fila.beneficios_es,
    valor: en ? fila.valor_en : fila.valor_es,
  };
}

describe('migración y 301 de SDL-D0450', () => {
  const sql = readFileSync(
    join(process.cwd(), 'supabase/migrations/20261217160000_sdl_d0450_copy_por_slug.sql'),
    'utf8'
  );
  const htaccess = readFileSync(join(process.cwd(), 'public/.htaccess'), 'utf8');

  it('actualiza por slug, incluye atributos y no depende de sku', () => {
    const cuerpo = sql
      .split('\n')
      .filter(line => !line.trim().startsWith('--'))
      .join('\n');
    expect(cuerpo).not.toMatch(/sku\s*=\s*'SDL-D0450'/);
    expect(cuerpo).toMatch(/WHERE slug IN/);
    expect(cuerpo).toContain(SLUG);
    expect(cuerpo).toContain(SLUG_ANTERIOR);
    expect(cuerpo).toContain(NOMBRE.es);
    expect(cuerpo).toContain(NOMBRE.en);
    expect(cuerpo).toContain('preguntas_frecuentes_es');
    expect(cuerpo).toContain('seo_keywords_en');
    expect(cuerpo).not.toMatch(PROHIBIDO);
    expect(cuerpo).not.toMatch(/equipo de esterilizaci[oó]n/i);
  });

  it('el pulido posterior quita las notas internas y no reescribe otras filas', () => {
    const pulido = readFileSync(
      join(process.cwd(), 'supabase/migrations/20261217190000_sdl_d0450_pulido_copy.sql'),
      'utf8'
    );
    const cuerpo = pulido
      .split('\n')
      .filter(line => !line.trim().startsWith('--'))
      .join('\n');
    expect(cuerpo).toContain("slug = 'esterilizador-de-mesa-ref-sdl-d0450-saikang'");
    expect(cuerpo).not.toMatch(/WHERE slug IN/);
    expect(cuerpo).toContain(
      'El volumen de cámara se confirma en la ficha del fabricante antes de cotizar.'
    );
    expect(cuerpo).toContain(
      'Chamber volume is confirmed on the manufacturer datasheet before quoting.'
    );
    expect(cuerpo).toContain('El volumen en litros y la clase se confirman en esa ficha.');
    expect(cuerpo).toContain(
      'Volume in liters and the sterilizer class are confirmed on that datasheet.'
    );
    expect(cuerpo).toMatch(/LIKE '%en esta corrección%'/);
    expect(cuerpo).toMatch(/LIKE '%in this correction%'/);
    expect(cuerpo).not.toMatch(/\b(DELETE|DROP|TRUNCATE|INSERT)\b/i);
    expect(cuerpo).not.toMatch(/\d+\s*l(itros)?\b/i);
    const fila = productoMock();
    const copy = [
      fila.descripcion_larga_es,
      fila.descripcion_larga_en,
      ...fila.preguntas_frecuentes_es.flatMap(item => [item.q, item.a]),
      ...fila.preguntas_frecuentes_en.flatMap(item => [item.q, item.a]),
      ...fila.atributos.preguntas_frecuentes_es.flatMap(item => [item.q, item.a]),
      ...fila.atributos.preguntas_frecuentes_en.flatMap(item => [item.q, item.a]),
    ].join('\n');
    expect(copy).not.toMatch(
      /en esta corrección|in this correction|esta corrección|this correction/i
    );
    expect(copy).toContain(
      'El volumen de cámara se confirma en la ficha del fabricante antes de cotizar.'
    );
    expect(copy).toContain('Precio bajo cotización');
    expect(copy).toContain('Price on quotation');
  });

  it('redirige el slug viejo y el legacy en un solo salto, en ES y EN', () => {
    const reglas = new Map<string, string>();
    for (const line of htaccess.split('\n')) {
      const match = line.match(
        /^RewriteRule \^(es\/productos|en\/products)\/([a-z0-9-]+)\/\?\$ (\/(?:es\/productos|en\/products)\/[a-z0-9-]+\/) \[R=301,L\]$/
      );
      if (!match) continue;
      reglas.set(`${match[1]}/${match[2]}`, match[3]!);
    }
    const pares = [
      ['es/productos', SLUG_ANTERIOR],
      ['es/productos', SLUG_LEGACY],
      ['en/products', SLUG_ANTERIOR],
      ['en/products', SLUG_LEGACY],
    ] as const;
    for (const [section, slug] of pares) {
      const destino = reglas.get(`${section}/${slug}`);
      expect(destino).toBe(`/${section}/${SLUG}/`);
      expect(reglas.has(`${section}/${SLUG}`)).toBe(false);
    }
  });
});
