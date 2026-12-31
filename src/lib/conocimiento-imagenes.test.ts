import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { getArticulosConocimiento } from './conocimiento-borradores';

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
  altImagenArticulo,
  imagenParaArticulo,
  resolverImagenArticulo,
  resolverOgImagenArticulo,
} from './conocimiento-imagenes';

/** 13 temas que antes compartían foto de respaldo. Pares ES/EN incluidos. */
const IMAGENES_EDITORIALES: Array<{
  slugEs: string;
  slugEn: string | null;
  archivo: string;
  altEs: string;
  altEn: string;
}> = [
  {
    slugEs: 'sisdis-reporte-precios-dispositivos-medicos',
    slugEn: 'sisdis-medical-device-price-reporting',
    archivo: 'sisdis-reporte-precios-dispositivos-medicos.webp',
    altEs: 'Analista de compras revisa facturas y hoja de cálculo junto a cajas de dispositivos',
    altEn:
      'Procurement analyst reviews invoices and a spreadsheet beside pulse oximeter and blood pressure monitor boxes',
  },
  {
    slugEs: 'dimensionar-autoclave-central-esterilizacion',
    slugEn: 'dimensionar-autoclave-central-esterilizacion',
    archivo: 'dimensionar-autoclave-central-esterilizacion.webp',
    altEs:
      'Técnicos de central de esterilización organizan paquetes de instrumental envueltos para planear la carga del autoclave',
    altEn:
      'Sterile processing technicians arrange wrapped instrument packs to plan the steam sterilizer load',
  },
  {
    slugEs: 'sala-rayos-x-licencia-colombia',
    slugEn: 'sala-rayos-x-licencia-colombia',
    archivo: 'sala-rayos-x-licencia-colombia.webp',
    altEs: 'Físico médico mide radiación con detector portátil en la puerta blindada de rayos X',
    altEn:
      'Medical physicist measures radiation with a handheld survey meter at a shielded X-ray room door',
  },
  {
    slugEs: 'como-elegir-cama-hospitalaria-electrica',
    slugEn: 'como-elegir-cama-hospitalaria-electrica',
    archivo: 'como-elegir-cama-hospitalaria-electrica.webp',
    altEs:
      'Enfermera ajusta con el mando el espaldar de una cama hospitalaria eléctrica en una habitación',
    altEn: 'Nurse uses the hand control to adjust the backrest of an electric hospital bed',
  },
  {
    slugEs: 'como-elegir-tensiometro-digital',
    slugEn: 'como-elegir-tensiometro-digital',
    archivo: 'como-elegir-tensiometro-digital.webp',
    altEs: 'Enfermera coloca el brazalete de un tensiómetro digital de brazo en consulta',
    altEn:
      "Nurse's hands fit the cuff of a digital upper-arm blood pressure monitor at a consultation desk",
  },
  {
    slugEs: 'analizador-hematologico-para-laboratorio',
    slugEn: 'analizador-hematologico-para-laboratorio',
    archivo: 'analizador-hematologico-para-laboratorio.webp',
    altEs:
      'Bacterióloga carga una gradilla de tubos de sangre en un analizador hematológico de mesa',
    altEn: 'Laboratory technician loads a rack of blood tubes into a benchtop hematology analyzer',
  },
  {
    slugEs: 'holter-vs-ecg',
    slugEn: 'holter-vs-ecg',
    archivo: 'holter-vs-ecg.webp',
    altEs:
      'Electrocardiógrafo imprime un trazado de 12 derivaciones junto a una grabadora Holter con sus cables',
    altEn:
      'Electrocardiograph prints a 12-lead trace next to a Holter recorder with its lead wires',
  },
  {
    slugEs: 'desfibrilador-bifasico-que-incluye',
    slugEn: 'desfibrilador-bifasico-que-incluye',
    archivo: 'desfibrilador-bifasico-que-incluye.webp',
    altEs: 'Técnico biomédico revisa un desfibrilador y sus parches sobre el carro de paro',
    altEn:
      'Biomedical technician checks a defibrillator and its pads on a crash cart with a checklist',
  },
  {
    slugEs: 'robot-recepcion-o-entrega-que-revisar',
    slugEn: 'robot-recepcion-o-entrega-que-revisar',
    archivo: 'robot-recepcion-o-entrega-que-revisar.webp',
    altEs: 'Responsable de servicios generales evalúa un robot de recepción junto al mostrador',
    altEn:
      'Facilities manager evaluates a reception robot with a screen beside a clinic front desk',
  },
  {
    slugEs: 'robots-en-colombia',
    slugEn: 'robots-in-colombia',
    archivo: 'robots-en-colombia.webp',
    altEs: 'Robot de entrega recorre el vestíbulo de un edificio de oficinas en Medellín',
    altEn:
      'Delivery robot crosses an office building lobby in Medellín with mountains in the background',
  },
  {
    slugEs: 'robots-asistenciales-atencion-reduccion-carga-personal',
    slugEn: 'robots-asistenciales-atencion-reduccion-carga-personal',
    archivo: 'robots-asistenciales-atencion-reduccion-carga-personal.webp',
    altEs:
      'Auxiliar carga ropa de cama y suministros en los cajones de un robot de reparto hospitalario',
    altEn: 'Hospital orderly loads linen and supplies into the drawers of a delivery robot',
  },
  {
    slugEs: 'cama-manual-electrica-o-uci',
    slugEn: 'cama-manual-electrica-o-uci',
    archivo: 'cama-manual-electrica-o-uci.webp',
    altEs:
      'Técnicos retiran el plástico protector de camas hospitalarias nuevas durante la dotación de una sala',
    altEn: 'Technicians remove protective film from new hospital beds while equipping a ward',
  },
  {
    slugEs: 'repuestos-accesorios-monitor-signos-vitales',
    slugEn: null,
    archivo: 'repuestos-accesorios-monitor-signos-vitales.webp',
    altEs:
      'Técnico biomédico prueba un monitor de signos vitales con un simulador en su banco de taller',
    altEn:
      'Biomedical technician tests a vital signs monitor with a simulator at his workshop bench',
  },
];

const SLUG_EN_A_ES: Record<string, string> = {
  'robots-in-colombia': 'robots-en-colombia',
  'sisdis-medical-device-price-reporting': 'sisdis-reporte-precios-dispositivos-medicos',
};

function temaCanonico(slug: string): string {
  return SLUG_EN_A_ES[slug] ?? slug;
}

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

describe('imágenes editoriales por slug', () => {
  it('cada tema nuevo resuelve a su WebP propio, también en el slug EN', () => {
    for (const item of IMAGENES_EDITORIALES) {
      const src = `/assets/img/conocimiento/${item.archivo}`;
      expect(resolverImagenArticulo({ slug: item.slugEs, imagen: null }).src, item.slugEs).toBe(
        src
      );
      if (item.slugEn) {
        expect(
          resolverImagenArticulo({ slug: item.slugEn, imagen: null }, 'en').src,
          item.slugEn
        ).toBe(src);
      }
    }
  });

  it('articulos.imagen rellena sigue mandando sobre la foto por slug', () => {
    const img = resolverImagenArticulo({
      slug: 'holter-vs-ecg',
      imagen: 'https://cdn.example/storage/holter-cms.jpg',
    });
    expect(img.src).toBe('https://cdn.example/storage/holter-cms.jpg');
  });

  it('SISDIS y robots ganan a la regla por palabra y a la imagen por defecto', () => {
    expect(
      resolverImagenArticulo({
        slug: 'sisdis-reporte-precios-dispositivos-medicos',
        imagen: null,
      }).src
    ).toBe('/assets/img/conocimiento/sisdis-reporte-precios-dispositivos-medicos.webp');
    expect(resolverImagenArticulo({ slug: 'robots-en-colombia', imagen: null }).src).not.toContain(
      'robots-asistenciales-atencion-institucional-colombia'
    );
    expect(
      resolverImagenArticulo({ slug: 'cama-manual-electrica-o-uci', imagen: null }).src
    ).not.toContain('hospital-uci-pasillo');
  });

  it('og:image de cada tema nuevo usa la misma foto editorial', () => {
    for (const item of IMAGENES_EDITORIALES) {
      const src = `/assets/img/conocimiento/${item.archivo}`;
      const ogEs = resolverOgImagenArticulo({ slug: item.slugEs, imagen: null }, 'es');
      expect(ogEs.src, item.slugEs).toBe(src);
      if (item.slugEn) {
        const ogEn = resolverOgImagenArticulo({ slug: item.slugEn, imagen: null }, 'en');
        expect(ogEn.src, item.slugEn).toBe(src);
      }
    }
  });

  it('usa el alt del mapa y, si no hay, el título de respaldo', () => {
    for (const item of IMAGENES_EDITORIALES) {
      expect(
        altImagenArticulo({ slug: item.slugEs, imagen: null }, 'es', 'Título ES'),
        item.slugEs
      ).toBe(item.altEs);
      if (item.slugEn) {
        expect(
          altImagenArticulo({ slug: item.slugEn, imagen: null }, 'en', 'Title EN'),
          item.slugEn
        ).toBe(item.altEn);
      }
    }
    expect(
      altImagenArticulo(
        { slug: 'holter-vs-ecg', imagen: 'https://cdn.example/otra.jpg' },
        'es',
        'Holter y ECG de 12 derivaciones'
      )
    ).toBe('Holter y ECG de 12 derivaciones');
    expect(
      altImagenArticulo({ slug: 'ime-quienes-somos', imagen: null }, 'es', 'Quiénes somos')
    ).toBe('Quiénes somos');
  });

  it('cada imagen nueva existe en public/', () => {
    for (const item of IMAGENES_EDITORIALES) {
      const ruta = path.resolve('public/assets/img/conocimiento', item.archivo);
      expect(existsSync(ruta), ruta).toBe(true);
    }
  });

  it('dos artículos distintos no resuelven a la misma imagen', async () => {
    const porImagen = new Map<string, Set<string>>();
    for (const locale of ['es', 'en'] as const) {
      const articulos = await getArticulosConocimiento(locale);
      for (const articulo of articulos) {
        const src = resolverImagenArticulo(articulo, locale).src;
        const tema = temaCanonico(articulo.slug);
        const temas = porImagen.get(src) ?? new Set<string>();
        temas.add(tema);
        porImagen.set(src, temas);
      }
    }
    expect(porImagen.size).toBeGreaterThan(10);
    const repetidas = [...porImagen.entries()]
      .filter(([, temas]) => temas.size > 1)
      .map(([src, temas]) => `${src} ← ${[...temas].sort().join(', ')}`);
    expect(repetidas).toEqual([]);
  });
});
