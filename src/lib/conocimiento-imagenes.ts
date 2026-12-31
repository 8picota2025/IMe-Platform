/**
 * Imágenes de artículos del blog/conocimiento.
 *
 * Prioridad (resolverImagenArticulo):
 * 1. Mirror estático generado en build desde articulos.imagen (CMS)
 * 2. URL CMS articulos.imagen (Supabase)
 * 3. Fallback por slug/palabra SOLO si no hay imagen en CMS
 */
import { imagenMirrorParaArticulo } from './conocimiento-imagen-manifest';

export interface ImagenArticulo {
  src: string;
  width: number;
  height: number;
}

const POR_SLUG: Record<string, ImagenArticulo> = {
  'guia-monitores-multiparametricos-hospitalarios-colombia': {
    src: '/assets/img/monitores-multiparametricos-guia.webp',
    width: 1400,
    height: 788,
  },
  'checklist-recepcion-instalacion-monitor-hospitalario': {
    src: '/assets/img/monitor-recepcion-instalacion.webp',
    width: 1168,
    height: 784,
  },
  'monitores-uci-adulto-pediatrica-neonatal': {
    src: '/assets/img/monitores-uci-adulto-pediatrica-neonatal.webp',
    width: 1168,
    height: 784,
  },
  'registro-sanitario-invima-equipos-biomedicos': {
    src: '/assets/img/registro-sanitario-invima-equipos-biomedicos.webp',
    width: 1168,
    height: 784,
  },
  'checklist-invima-compra-equipos-medicos': {
    src: '/assets/img/checklist-invima-compra-equipos-medicos.webp',
    width: 1168,
    height: 784,
  },
  'central-monitoreo-multicama-o-monitores-independientes': {
    src: '/assets/img/central-monitoreo-multicama.webp',
    width: 1168,
    height: 784,
  },
  'ime-certificaciones-calidad': {
    src: '/assets/img/equipos-biomedicos-vanguardia-opt.webp',
    width: 900,
    height: 900,
  },
  'ime-quienes-somos': {
    src: '/assets/img/tienda-material-biomedico-opt.webp',
    width: 1200,
    height: 800,
  },
  'ime-proceso-compra': {
    src: '/assets/img/venta-distribucion-equipos-biomedicos-opt.webp',
    width: 1100,
    height: 1375,
  },
  'ime-servicios': {
    src: '/assets/img/soporte-tecnico-especializado-opt.webp',
    width: 1200,
    height: 675,
  },
  'ime-financiamiento': {
    src: '/assets/img/asesoramiento-tecnico-especializado-opt.webp',
    width: 1100,
    height: 1375,
  },
  'como-elegir-un-monitor-biomedico': {
    src: '/assets/img/blog-como-elegir-un-monitor-biomedico.webp',
    width: 1400,
    height: 788,
  },
  'sisdis-reporte-precios-dispositivos-medicos': {
    src: '/assets/img/blog-sisdis-reporte-precios-dispositivos-medicos.webp',
    width: 1400,
    height: 788,
  },
  'dimensionar-autoclave-central-esterilizacion': {
    src: '/assets/img/blog-dimensionar-autoclave-central-esterilizacion.webp',
    width: 1400,
    height: 788,
  },
  'sala-rayos-x-licencia-colombia': {
    src: '/assets/img/blog-sala-rayos-x-licencia-colombia.webp',
    width: 1400,
    height: 788,
  },
  'como-elegir-cama-hospitalaria-electrica': {
    src: '/assets/img/blog-como-elegir-cama-hospitalaria-electrica.webp',
    width: 1400,
    height: 788,
  },
  'como-elegir-tensiometro-digital': {
    src: '/assets/img/blog-como-elegir-tensiometro-digital.webp',
    width: 1400,
    height: 788,
  },
  'analizador-hematologico-para-laboratorio': {
    src: '/assets/img/blog-analizador-hematologico-para-laboratorio.webp',
    width: 1400,
    height: 788,
  },
  'holter-vs-ecg': {
    src: '/assets/img/blog-holter-vs-ecg.webp',
    width: 1400,
    height: 788,
  },
  'desfibrilador-bifasico-que-incluye': {
    src: '/assets/img/blog-desfibrilador-bifasico-que-incluye.webp',
    width: 1400,
    height: 788,
  },
  'como-preparar-una-solicitud-de-cotizacion': {
    src: '/assets/img/blog-como-preparar-una-solicitud-de-cotizacion.webp',
    width: 1400,
    height: 788,
  },
  'robot-recepcion-o-entrega-que-revisar': {
    src: '/assets/img/blog-robot-recepcion-o-entrega-que-revisar.webp',
    width: 1400,
    height: 788,
  },
  'robots-en-colombia': {
    src: '/assets/img/blog-robots-en-colombia.webp',
    width: 1400,
    height: 788,
  },
  'cama-manual-electrica-o-uci': {
    src: '/assets/img/blog-cama-manual-electrica-o-uci.webp',
    width: 1400,
    height: 788,
  },
  'repuestos-accesorios-monitor-signos-vitales': {
    src: '/assets/img/blog-repuestos-accesorios-monitor-signos-vitales.webp',
    width: 1400,
    height: 788,
  },
  'rutina-basica-de-mantenimiento-preventivo': {
    src: '/assets/img/equipamiento-biomedico-vanguardia.webp',
    width: 1200,
    height: 1200,
  },
  'avances-tecnologicos-diagnostico-tratamiento-institucional': {
    src: '/assets/img/avances-tecnologicos-diagnostico-tratamiento-colombia.webp',
    width: 1168,
    height: 784,
  },
  'robots-asistenciales-atencion-reduccion-carga-personal': {
    src: '/assets/img/robots-asistenciales-atencion-institucional-colombia.webp',
    width: 1168,
    height: 784,
  },
  'caminadores-para-adultos-guia-compra-colombia': {
    src: '/assets/img/guia-compra-caminadores-es.webp',
    width: 900,
    height: 1041,
  },
  'guia-monitores-multiparametricos-uci': {
    src: '/assets/img/hospital-uci-pasillo.webp',
    width: 1400,
    height: 787,
  },
  'robots-in-colombia': {
    src: '/assets/img/blog-robots-en-colombia.webp',
    width: 1400,
    height: 788,
  },
  'sisdis-medical-device-price-reporting': {
    src: '/assets/img/blog-sisdis-reporte-precios-dispositivos-medicos.webp',
    width: 1400,
    height: 788,
  },
};

const POR_PALABRA: Array<{ patron: RegExp; imagen: ImagenArticulo }> = [
  {
    patron: /certificacion|calidad|invima/,
    imagen: POR_SLUG['ime-certificaciones-calidad']!,
  },
  { patron: /servicio|soporte|mantenimiento/, imagen: POR_SLUG['ime-servicios']! },
  { patron: /financia/, imagen: POR_SLUG['ime-financiamiento']! },
  { patron: /compra|cotizacion|proceso/, imagen: POR_SLUG['ime-proceso-compra']! },
  {
    patron: /caminador|rollator|andador|movilidad/,
    imagen: POR_SLUG['caminadores-para-adultos-guia-compra-colombia']!,
  },
  { patron: /monitor|uci/, imagen: POR_SLUG['como-elegir-un-monitor-biomedico']! },
  {
    patron: /avance|tecnolog|diagnost|tratamiento/,
    imagen: POR_SLUG['avances-tecnologicos-diagnostico-tratamiento-institucional']!,
  },
  {
    patron: /robot|asistencial|padbot/,
    imagen: POR_SLUG['robots-asistenciales-atencion-reduccion-carga-personal']!,
  },
];

const POR_DEFECTO: ImagenArticulo = {
  src: '/assets/img/soluciones-biomedicas-opt.webp',
  width: 800,
  height: 479,
};

const GUIA_CAMINADORES_EN: ImagenArticulo = {
  src: '/assets/img/buying-guide-adult-walkers-en.webp',
  width: 900,
  height: 1041,
};

/** Fallback sin CMS (mock / artículo sin imagen). */
export function imagenParaArticulo(slug: string, locale: 'es' | 'en' = 'es'): ImagenArticulo {
  if (slug === 'caminadores-para-adultos-guia-compra-colombia') {
    return locale === 'en'
      ? GUIA_CAMINADORES_EN
      : POR_SLUG['caminadores-para-adultos-guia-compra-colombia']!;
  }
  const directa = POR_SLUG[slug];
  if (directa) return directa;
  const porPalabra = POR_PALABRA.find(({ patron }) => patron.test(slug));
  return porPalabra?.imagen ?? POR_DEFECTO;
}

export interface ArticuloImagenInput {
  slug: string;
  imagen?: string | null;
}

/**
 * Fuente de verdad: imagen CMS. El mirror solo sirve esa misma imagen
 * optimizada; nunca se sustituye por un fallback de slug/keyword si hay CMS.
 * Excepción: guía caminadores GSC usa assets editoriales ES/EN.
 */
/** Imágenes de relleno compartidas por varios artículos: si el CMS solo tiene una de estas, gana la imagen propia del slug. */
const IMAGENES_GENERICAS = [
  '/assets/img/hospital-uci-pasillo.webp',
  '/assets/img/equipos-biomedicos-vanguardia-opt.webp',
  '/assets/img/soluciones-biomedicas-opt.webp',
  '/assets/img/robots-asistenciales-atencion-institucional-colombia.webp',
  '/assets/img/soporte-tecnico-especializado-opt.webp',
];

function esImagenGenerica(url: string): boolean {
  return IMAGENES_GENERICAS.some(generica => url.endsWith(generica));
}

export function resolverImagenArticulo(
  articulo: ArticuloImagenInput,
  locale: 'es' | 'en' = 'es'
): ImagenArticulo {
  if (articulo.slug === 'caminadores-para-adultos-guia-compra-colombia') {
    return imagenParaArticulo(articulo.slug, locale);
  }
  const cmsUrl = typeof articulo.imagen === 'string' ? articulo.imagen.trim() : '';
  const especifica = POR_SLUG[articulo.slug];
  // Si el artículo tiene portada propia, gana frente a un relleno compartido del CMS.
  if (especifica && (!cmsUrl || esImagenGenerica(cmsUrl))) return especifica;
  if (cmsUrl) {
    const mirrored = imagenMirrorParaArticulo(articulo.slug);
    if (mirrored) return mirrored;
    return { src: cmsUrl, width: 1200, height: 675 };
  }
  const mirrored = imagenMirrorParaArticulo(articulo.slug);
  if (mirrored) return mirrored;
  return imagenParaArticulo(articulo.slug, locale);
}

/** Absolute URL for JSON-LD / OG (handles already-absolute Supabase URLs). */
export function absoluteImagenUrl(src: string, site = 'https://i-me.com.co'): string {
  if (/^https?:\/\//i.test(src)) return src;
  const path = src.startsWith('/') ? src : `/${src}`;
  return `${site.replace(/\/$/, '')}${path}`;
}

const OG_SOCIAL_SIZE = { width: 1200, height: 630 } as const;

/**
 * Imagen para compartir en redes: prioriza variante OG del mirror (1200×630 crop).
 */
export function resolverOgImagenArticulo(
  articulo: ArticuloImagenInput,
  locale: 'es' | 'en' = 'es'
): ImagenArticulo {
  if (articulo.slug === 'caminadores-para-adultos-guia-compra-colombia') {
    return { ...resolverImagenArticulo(articulo, locale), ...OG_SOCIAL_SIZE };
  }
  const mirrored = imagenMirrorParaArticulo(articulo.slug);
  if (mirrored?.og_src) {
    return {
      src: mirrored.og_src,
      width: mirrored.og_width ?? OG_SOCIAL_SIZE.width,
      height: mirrored.og_height ?? OG_SOCIAL_SIZE.height,
    };
  }
  const hero = resolverImagenArticulo(articulo, locale);
  if (/^https?:\/\//i.test(hero.src)) {
    return { ...hero, ...OG_SOCIAL_SIZE };
  }
  return { ...hero, ...OG_SOCIAL_SIZE };
}
