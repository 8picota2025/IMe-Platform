import { REPUESTO_PRECIO_PUBLICO, pvpRepuestoCop, tablaPreciosRepuesto } from './repuestos-precio';
import tabla from './repuestos-precios.json';
import { existsSync, readFileSync } from 'node:fs';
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

  it('publica el PVP con IVA y BackOrder, y deja sin precio a DOM-001', () => {
    const sensor = catalogo.find(item => item.partNumber === 'M1191BL');
    const sinPrecio = catalogo.find(item => item.codigo === 'DOM-001');
    const adaptador = catalogo.find(item => item.codigo === 'DOM-002');
    expect(sensor?.ancla).toBe('Sensor SpO2 Philips M1191BL');
    expect(sensor?.precioCop).toBe(1338000);
    expect(adaptador?.precioCop).toBe(451000);
    expect(sinPrecio?.precioCop).toBeNull();
    expect(catalogo.filter(item => item.precioCop !== null)).toHaveLength(75);
    const jsonLd = buildRepuestoProductJsonLd(sensor!);
    const offers = jsonLd['offers'] as Record<string, unknown>;
    expect(offers['price']).toBe(1338000);
    expect(offers['priceCurrency']).toBe('COP');
    expect(offers['valueAddedTaxIncluded']).toBe(true);
    expect(offers['availability']).toBe('https://schema.org/BackOrder');
    expect(offers['seller']).toEqual({ '@id': 'https://i-me.com.co/#organization' });
    expect(jsonLd['@id']).toBe(`https://i-me.com.co/es/productos/${sensor?.slug}/#product`);
    expect(buildRepuestoProductJsonLd(sinPrecio!)).not.toHaveProperty('offers');
    expect(sensor?.descripcion).toContain(
      'Plazo de entrega sujeto a disponibilidad tras el pedido'
    );
    expect(sensor?.descripcion).not.toContain('Disponibilidad bajo cotización');
    expect(sinPrecio?.descripcion).toContain('Disponibilidad bajo cotización');
    const imagen = jsonLd['image'];
    expect(imagen).toBe('https://i-me.com.co/assets/repuestos/fotos/DOM-027_1.webp');
    expect(referenciasDestacadas(catalogo).some(item => item.slug === sensor?.slug)).toBe(true);
  });

  it('asigna una fotografía real a cada ficha y no publica DOM-069', () => {
    expect(existsSync('public/assets/repuestos/fotos/DOM-069_1.webp')).toBe(false);
    for (const item of catalogo) {
      expect(item.imagen.endsWith('.svg'), item.codigo).toBe(false);
      expect(item.imagen.startsWith('/assets/repuestos/fotos/'), item.codigo).toBe(true);
      expect(existsSync(`public${item.imagen}`), item.codigo).toBe(true);
      expect(item.alt, item.codigo).toContain('compatible con');
      expect(item.imagenAncho, item.codigo).toBeGreaterThan(0);
      expect(item.imagenAlto, item.codigo).toBeGreaterThan(0);
      for (const foto of item.galeria) {
        expect(existsSync(`public${foto.src}`), item.codigo).toBe(true);
      }
    }
    const pantalla = catalogo.find(item => item.codigo === 'DOM-033');
    expect(pantalla?.imagen).toBe('/assets/repuestos/fotos/DOM-033-avalon-fm30.webp');
    expect(pantalla?.creditoFoto).toMatch(/CC BY-SA 4.0/);
    expect(pantalla?.alt).toBe(
      'Pantalla Philips 453564435191 compatible con Philips Avalon FM20/FM30 (monitor fetal)'
    );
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

describe('precio público de repuestos', () => {
  it('usa una sola constante de TRM y factor, y el PVP coincide con la tabla', () => {
    expect(tabla.trmCopPorUsd).toBe(REPUESTO_PRECIO_PUBLICO.trmCopPorUsd);
    expect(tabla.factorMargen).toBe(REPUESTO_PRECIO_PUBLICO.factorMargen);
    expect(tabla.iva).toBe(REPUESTO_PRECIO_PUBLICO.iva);
    expect(pvpRepuestoCop(70)).toBe(451000);
    expect(pvpRepuestoCop(208)).toBe(1338000);
    for (const fila of tablaPreciosRepuesto()) {
      const esperado = fila.precioUsd === null ? null : pvpRepuestoCop(fila.precioUsd);
      expect(fila.pvpCop, fila.codigo).toBe(esperado);
      const publicado = catalogo.find(item => item.codigo === fila.codigo);
      expect(publicado?.precioCop, fila.codigo).toBe(fila.pvpCop);
      if (fila.pvpCop !== null) {
        expect(publicado?.descripcion, fila.codigo).not.toContain('Disponibilidad bajo cotización');
        expect(publicado?.metaDescription, fila.codigo).not.toContain('10 días');
      }
    }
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
