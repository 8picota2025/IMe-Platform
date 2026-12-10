import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  FAQ_EXTRA_REPUESTOS,
  PILAR_H1,
  PILAR_META,
  PILAR_TITLE,
  RESPUESTAS_PILAR,
  aplicarFilasCms,
  buildRepuestoProductJsonLd,
  catalogoRepuestosLocal,
  palabras,
  referenciasDestacadas,
  textoProhibido,
  type FilaCmsRepuesto,
} from './repuestos-biomedicos';

const catalogo = catalogoRepuestosLocal();

describe('catálogo de repuestos biomédicos', () => {
  it('publica 76 fichas y excluye el equipo completo DOM-069', () => {
    expect(catalogo).toHaveLength(76);
    expect(catalogo.some(item => item.codigo === 'DOM-069')).toBe(false);
    expect(new Set(catalogo.map(item => item.slug)).size).toBe(76);
  });

  it('mantiene title, meta y número de parte dentro de las reglas', () => {
    expect(PILAR_TITLE.length).toBeLessThanOrEqual(60);
    expect(PILAR_META.length).toBeLessThanOrEqual(155);
    expect(PILAR_H1).toBe('Repuestos de equipos biomédicos en Colombia');
    for (const item of catalogo) {
      expect(item.title.length, item.codigo).toBeLessThanOrEqual(60);
      expect(item.metaDescription.length, item.codigo).toBeLessThanOrEqual(155);
      expect(item.metaDescription.endsWith('Medellín.'), item.codigo).toBe(true);
      if (!item.partNumber) {
        expect(item.h1.includes('Ref.'), item.codigo).toBe(false);
        expect(item.slug.endsWith(item.codigo.toLowerCase()), item.codigo).toBe(true);
      }
      expect(textoProhibido(JSON.stringify(item)), item.codigo).toBeNull();
    }
  });

  it('responde las ocho preguntas de la pilar en 40 a 60 palabras, sin afirmar registro ni plazo', () => {
    expect(RESPUESTAS_PILAR).toHaveLength(8);
    for (const pregunta of RESPUESTAS_PILAR) {
      const total = palabras(pregunta.a);
      expect(total, pregunta.q).toBeGreaterThanOrEqual(40);
      expect(total, pregunta.q).toBeLessThanOrEqual(60);
      expect(textoProhibido(pregunta.a), pregunta.q).toBeNull();
    }
    expect(RESPUESTAS_PILAR[5]?.a).toMatch(/no publica/);
    expect(RESPUESTAS_PILAR[3]?.a).toMatch(/no publica un plazo/);
    expect(FAQ_EXTRA_REPUESTOS.map(item => item.q)).toEqual([
      '¿Puedo cotizar solo con el número de parte?',
      '¿Venden piezas para bombas de infusión Medcaptain?',
      '¿Cómo sé si una batería es compatible?',
    ]);
  });

  it('emite Product sin offers ni precio y destaca el sensor SpO2 Philips M1191BL', () => {
    const sensor = catalogo.find(item => item.partNumber === 'M1191BL');
    expect(sensor?.ancla).toBe('Sensor SpO2 Philips M1191BL');
    const jsonLd = buildRepuestoProductJsonLd(sensor!);
    expect(jsonLd['@type']).toBe('Product');
    expect(jsonLd).not.toHaveProperty('offers');
    expect(JSON.stringify(jsonLd)).not.toMatch(/"price"/);
    expect(referenciasDestacadas(catalogo).some(item => item.slug === sensor?.slug)).toBe(true);
  });

  it('rechaza un número de parte distinto al de la lista', () => {
    const local = catalogo.slice(0, 1);
    const base = local[0]!;
    const fila: FilaCmsRepuesto = {
      codigo: base.codigo,
      slug: base.slug,
      marca: base.marca,
      part_number: base.partNumber ? `${base.partNumber}-OTRO` : 'INVENTADO',
      nombre: base.nombre,
      tipo: base.tipo,
      grupo: base.grupo,
      grupo_label: base.grupoLabel,
      descripcion: base.descripcion,
      equipo_compatible: base.equipoCompatible,
      title: base.title,
      meta_description: base.metaDescription,
      h1: base.h1,
      imagen: base.imagen,
      imagen_ancho: base.imagenAncho,
      imagen_alto: base.imagenAlto,
      alt_imagen: base.alt,
      familia_href: base.familiaHref,
      familia_label: base.familiaLabel,
      ancla: base.ancla,
      orden: base.orden,
    };
    expect(() => aplicarFilasCms([fila], local)).toThrow(/número de parte/);
  });
});

describe('migración de repuestos', () => {
  it('siembra los mismos códigos que el catálogo y no crea columnas de precio', () => {
    const sql = readFileSync(
      'supabase/migrations/20261210120000_repuestos_biomedicos_catalogo.sql',
      'utf8'
    );
    expect(sql).not.toMatch(/precio_costo|precio_compra|precio_regular|\bUSD\b/i);
    expect(sql).toMatch(
      /GRANT SELECT ON TABLE public\.repuestos_biomedicos TO anon, authenticated/
    );
    for (const item of catalogo) {
      expect(sql).toContain(item.codigo);
      expect(sql).toContain(item.slug);
    }
    expect(sql).not.toMatch(/DOM-069\$\$/);
  });
});
