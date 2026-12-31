import { describe, expect, it, vi } from 'vitest';

vi.mock('./conocimiento-imagen-manifest', () => ({
  imagenMirrorParaArticulo: (slug: string) => {
    if (slug === 'con-mirror') {
      return {
        src: '/assets/img/conocimiento/con-mirror.webp',
        width: 800,
        height: 450,
        og_src: '/assets/img/conocimiento/con-mirror-og-red-social-equipos-biomedicos-ime.webp',
        og_width: 1200,
        og_height: 630,
      };
    }
    return undefined;
  },
}));

import {
  absoluteImagenUrl,
  imagenParaArticulo,
  resolverImagenArticulo,
  resolverOgImagenArticulo,
} from './conocimiento-imagenes';

describe('resolverImagenArticulo', () => {
  it('prioriza mirror cuando hay imagen CMS', () => {
    const img = resolverImagenArticulo({
      slug: 'con-mirror',
      imagen: 'https://cdn.example/storage/foto.jpg',
    });
    expect(img.src).toBe('/assets/img/conocimiento/con-mirror.webp');
  });

  it('usa URL CMS si hay imagen y no hay mirror (nunca fallback keyword)', () => {
    const img = resolverImagenArticulo({
      slug: 'guia-monitores-multiparametricos-uci',
      imagen: 'https://cdn.example/storage/nueva-uci.jpg',
    });
    expect(img.src).toBe('https://cdn.example/storage/nueva-uci.jpg');
    expect(img.src).not.toContain('hospital-uci-pasillo');
  });

  it('sustituye la imagen genérica del CMS por la propia del slug', () => {
    const img = resolverImagenArticulo({
      slug: 'central-monitoreo-multicama-o-monitores-independientes',
      imagen: 'https://i-me.com.co/assets/img/hospital-uci-pasillo.webp',
    });
    expect(img.src).toBe('/assets/img/central-monitoreo-multicama.webp');
  });

  it('cada artículo de monitoreo tiene imagen propia distinta', () => {
    const slugs = [
      'guia-monitores-multiparametricos-hospitalarios-colombia',
      'checklist-recepcion-instalacion-monitor-hospitalario',
      'monitores-uci-adulto-pediatrica-neonatal',
      'central-monitoreo-multicama-o-monitores-independientes',
    ];
    const srcs = slugs.map(slug => resolverImagenArticulo({ slug, imagen: null }).src);
    expect(new Set(srcs).size).toBe(4);
    expect(srcs.some(src => src.includes('hospital-uci-pasillo'))).toBe(false);
  });

  it('solo usa fallback por slug si no hay imagen CMS', () => {
    const img = resolverImagenArticulo({
      slug: 'guia-monitores-multiparametricos-uci',
      imagen: null,
    });
    expect(img.src).toBe(imagenParaArticulo('guia-monitores-multiparametricos-uci').src);
  });

  it('guía caminadores usa assets editoriales ES/EN', () => {
    const es = resolverImagenArticulo(
      {
        slug: 'caminadores-para-adultos-guia-compra-colombia',
        imagen: 'https://cdn.example/x.jpg',
      },
      'es'
    );
    const en = resolverImagenArticulo(
      {
        slug: 'caminadores-para-adultos-guia-compra-colombia',
        imagen: 'https://cdn.example/x.jpg',
      },
      'en'
    );
    expect(es.src).toBe('/assets/img/guia-compra-caminadores-es.webp');
    expect(en.src).toBe('/assets/img/buying-guide-adult-walkers-en.webp');
  });
});

describe('resolverOgImagenArticulo', () => {
  it('prioriza variante OG del mirror', () => {
    const og = resolverOgImagenArticulo({
      slug: 'con-mirror',
      imagen: 'https://cdn.example/storage/foto.jpg',
    });
    expect(og.src).toContain('og-red-social');
    expect(og.width).toBe(1200);
    expect(og.height).toBe(630);
  });
});

describe('absoluteImagenUrl', () => {
  it('deja absolutas intactas', () => {
    expect(absoluteImagenUrl('https://cdn.example/a.webp')).toBe('https://cdn.example/a.webp');
  });

  it('prefija sitio en rutas relativas', () => {
    expect(absoluteImagenUrl('/assets/img/x.webp')).toBe('https://i-me.com.co/assets/img/x.webp');
  });

  it('los artículos que compartían portada tienen imagen propia distinta', () => {
    const slugs = [
      'sisdis-reporte-precios-dispositivos-medicos',
      'sisdis-medical-device-price-reporting',
      'dimensionar-autoclave-central-esterilizacion',
      'sala-rayos-x-licencia-colombia',
      'como-elegir-cama-hospitalaria-electrica',
      'como-elegir-tensiometro-digital',
      'analizador-hematologico-para-laboratorio',
      'holter-vs-ecg',
      'desfibrilador-bifasico-que-incluye',
      'como-preparar-una-solicitud-de-cotizacion',
      'robot-recepcion-o-entrega-que-revisar',
      'robots-en-colombia',
      'robots-in-colombia',
      'cama-manual-electrica-o-uci',
      'repuestos-accesorios-monitor-signos-vitales',
      'como-elegir-un-monitor-biomedico',
    ];
    const srcs = slugs.map(
      slug =>
        resolverImagenArticulo({
          slug,
          imagen: 'https://i-me.com.co/assets/img/soluciones-biomedicas-opt.webp',
        }).src
    );
    // SISDIS y la guía de robots reutilizan el mismo arte en ES y EN.
    expect(new Set(srcs).size).toBe(srcs.length - 2);
    expect(srcs.every(src => !src.includes('soluciones-biomedicas-opt'))).toBe(true);
  });

  it('los artículos INVIMA usan su imagen propia, no la genérica de calidad', () => {
    for (const slug of [
      'registro-sanitario-invima-equipos-biomedicos',
      'checklist-invima-compra-equipos-medicos',
    ]) {
      const img = resolverImagenArticulo({ slug, imagen: null });
      expect(img.src, slug).toBe(`/assets/img/${slug}.webp`);
      const conGenerica = resolverImagenArticulo({
        slug,
        imagen: 'https://i-me.com.co/assets/img/equipos-biomedicos-vanguardia-opt.webp',
      });
      expect(conGenerica.src, slug).toBe(`/assets/img/${slug}.webp`);
    }
  });
});
