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
    altEs:
      'Portátil con gráficos, oxímetro de pulso, tensiómetro y documentos sobre un escritorio, en alusión al reporte de precios de dispositivos médicos',
    altEn:
      'Laptop with charts, pulse oximeter, blood pressure monitor and documents on a desk, representing medical device price reporting',
  },
  {
    slugEs: 'dimensionar-autoclave-central-esterilizacion',
    slugEn: 'dimensionar-autoclave-central-esterilizacion',
    archivo: 'dimensionar-autoclave-central-esterilizacion.webp',
    altEs:
      'Autoclave de vapor de acero inoxidable con la puerta abierta y un carro con cestas de instrumental envuelto en una central de esterilización',
    altEn:
      'Stainless steel steam autoclave with open door and a cart with baskets of wrapped instruments in a sterile processing department',
  },
  {
    slugEs: 'sala-rayos-x-licencia-colombia',
    slugEn: 'sala-rayos-x-licencia-colombia',
    archivo: 'sala-rayos-x-licencia-colombia.webp',
    altEs:
      'Sala de rayos X vacía con equipo suspendido del techo, mesa de exploración y ventana de vidrio plomado hacia la zona de control',
    altEn:
      'Empty X-ray room with ceiling-suspended unit, examination table and lead-glass window to the control area',
  },
  {
    slugEs: 'como-elegir-cama-hospitalaria-electrica',
    slugEn: 'como-elegir-cama-hospitalaria-electrica',
    archivo: 'como-elegir-cama-hospitalaria-electrica.webp',
    altEs: 'Cama hospitalaria eléctrica con barandas y mando de control en una habitación luminosa',
    altEn: 'Electric hospital bed with side rails and hand control in a bright room',
  },
  {
    slugEs: 'como-elegir-tensiometro-digital',
    slugEn: 'como-elegir-tensiometro-digital',
    archivo: 'como-elegir-tensiometro-digital.webp',
    altEs:
      'Tensiómetro digital de brazo con brazalete y fonendoscopio sobre una mesa de consultorio',
    altEn:
      'Digital upper-arm blood pressure monitor with cuff and stethoscope on a consultation room table',
  },
  {
    slugEs: 'analizador-hematologico-para-laboratorio',
    slugEn: 'analizador-hematologico-para-laboratorio',
    archivo: 'analizador-hematologico-para-laboratorio.webp',
    altEs:
      'Analizador hematológico de mesa junto a gradillas con tubos de muestras de sangre en un laboratorio clínico',
    altEn:
      'Benchtop hematology analyzer next to racks of blood sample tubes in a clinical laboratory',
  },
  {
    slugEs: 'holter-vs-ecg',
    slugEn: 'holter-vs-ecg',
    archivo: 'holter-vs-ecg.webp',
    altEs:
      'Grabadora Holter portátil con electrodos junto a un electrocardiógrafo que imprime un trazado de ECG',
    altEn:
      'Portable Holter recorder with electrodes next to an electrocardiograph printing an ECG trace',
  },
  {
    slugEs: 'desfibrilador-bifasico-que-incluye',
    slugEn: 'desfibrilador-bifasico-que-incluye',
    archivo: 'desfibrilador-bifasico-que-incluye.webp',
    altEs: 'Desfibrilador con palas laterales y parches adhesivos sobre un carro de emergencias',
    altEn: 'Defibrillator with side paddles and adhesive pads on an emergency cart',
  },
  {
    slugEs: 'robot-recepcion-o-entrega-que-revisar',
    slugEn: 'robot-recepcion-o-entrega-que-revisar',
    archivo: 'robot-recepcion-o-entrega-que-revisar.webp',
    altEs:
      'Robot de recepción con pantalla en el vestíbulo de una clínica, junto al mostrador y frente a un ascensor',
    altEn:
      'Reception robot with a screen in a clinic lobby, next to the front desk and facing an elevator',
  },
  {
    slugEs: 'robots-en-colombia',
    slugEn: 'robots-in-colombia',
    archivo: 'robots-en-colombia.webp',
    altEs:
      'Tres tipos de robots de servicio en un vestíbulo: robot de recepción con pantalla, robot de entrega con estantes y robot móvil autónomo',
    altEn:
      'Three types of service robots in a lobby: reception robot with screen, shelf delivery robot and autonomous mobile robot',
  },
  {
    slugEs: 'robots-asistenciales-atencion-reduccion-carga-personal',
    slugEn: 'robots-asistenciales-atencion-reduccion-carga-personal',
    archivo: 'robots-asistenciales-atencion-reduccion-carga-personal.webp',
    altEs:
      'Robot autónomo de reparto con contenedores de suministros en el pasillo de un hospital, junto a un puesto de enfermería',
    altEn:
      'Autonomous delivery robot carrying supply bins along a hospital corridor, next to a nursing station',
  },
  {
    slugEs: 'cama-manual-electrica-o-uci',
    slugEn: 'cama-manual-electrica-o-uci',
    archivo: 'cama-manual-electrica-o-uci.webp',
    altEs:
      'Tres camas hospitalarias en una sala de exhibición: manual con manivelas, eléctrica con mando y de UCI con monitor',
    altEn:
      'Three hospital beds in a showroom: manual crank bed, electric bed with hand control and ICU bed with monitor',
  },
  {
    slugEs: 'repuestos-accesorios-monitor-signos-vitales',
    slugEn: null,
    archivo: 'repuestos-accesorios-monitor-signos-vitales.webp',
    altEs:
      'Repuestos y accesorios de un monitor de signos vitales: brazalete, oxímetro de dedo, latiguillos de ECG, sonda de temperatura y adaptador de corriente',
    altEn:
      'Spare parts and accessories for a vital signs monitor: cuff, finger pulse oximeter, ECG leads, temperature probe and power adapter',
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
