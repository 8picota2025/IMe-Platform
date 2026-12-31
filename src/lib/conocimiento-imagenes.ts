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
  alt_es?: string;
  alt_en?: string;
}

const EDITORIAL = { width: 1600, height: 900 } as const;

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
    src: '/assets/img/hospital-uci-pasillo.webp',
    width: 1400,
    height: 787,
  },
  'rutina-basica-de-mantenimiento-preventivo': {
    src: '/assets/img/equipamiento-biomedico-vanguardia.webp',
    width: 1200,
    height: 1200,
  },
  'como-preparar-una-solicitud-de-cotizacion': {
    src: '/assets/img/soluciones-biomedicas-opt.webp',
    width: 900,
    height: 506,
  },
  'avances-tecnologicos-diagnostico-tratamiento-institucional': {
    src: '/assets/img/avances-tecnologicos-diagnostico-tratamiento-colombia.webp',
    width: 1168,
    height: 784,
  },
  'robots-asistenciales-atencion-reduccion-carga-personal': {
    src: '/assets/img/conocimiento/robots-asistenciales-atencion-reduccion-carga-personal.webp',
    ...EDITORIAL,
    alt_es:
      'Auxiliar carga ropa de cama y suministros en los cajones de un robot de reparto hospitalario',
    alt_en: 'Hospital orderly loads linen and supplies into the drawers of a delivery robot',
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
  'sisdis-reporte-precios-dispositivos-medicos': {
    src: '/assets/img/conocimiento/sisdis-reporte-precios-dispositivos-medicos.webp',
    ...EDITORIAL,
    alt_es: 'Analista de compras revisa facturas y hoja de cálculo junto a cajas de dispositivos',
    alt_en:
      'Procurement analyst reviews invoices and a spreadsheet beside pulse oximeter and blood pressure monitor boxes',
  },
  'dimensionar-autoclave-central-esterilizacion': {
    src: '/assets/img/conocimiento/dimensionar-autoclave-central-esterilizacion.webp',
    ...EDITORIAL,
    alt_es:
      'Técnicos de central de esterilización organizan paquetes de instrumental envueltos para planear la carga del autoclave',
    alt_en:
      'Sterile processing technicians arrange wrapped instrument packs to plan the steam sterilizer load',
  },
  'sala-rayos-x-licencia-colombia': {
    src: '/assets/img/conocimiento/sala-rayos-x-licencia-colombia.webp',
    ...EDITORIAL,
    alt_es: 'Físico médico mide radiación con detector portátil en la puerta blindada de rayos X',
    alt_en:
      'Medical physicist measures radiation with a handheld survey meter at a shielded X-ray room door',
  },
  'como-elegir-cama-hospitalaria-electrica': {
    src: '/assets/img/conocimiento/como-elegir-cama-hospitalaria-electrica.webp',
    ...EDITORIAL,
    alt_es:
      'Enfermera ajusta con el mando el espaldar de una cama hospitalaria eléctrica en una habitación',
    alt_en: 'Nurse uses the hand control to adjust the backrest of an electric hospital bed',
  },
  'como-elegir-tensiometro-digital': {
    src: '/assets/img/conocimiento/como-elegir-tensiometro-digital.webp',
    ...EDITORIAL,
    alt_es: 'Enfermera coloca el brazalete de un tensiómetro digital de brazo en consulta',
    alt_en:
      "Nurse's hands fit the cuff of a digital upper-arm blood pressure monitor at a consultation desk",
  },
  'analizador-hematologico-para-laboratorio': {
    src: '/assets/img/conocimiento/analizador-hematologico-para-laboratorio.webp',
    ...EDITORIAL,
    alt_es:
      'Bacterióloga carga una gradilla de tubos de sangre en un analizador hematológico de mesa',
    alt_en: 'Laboratory technician loads a rack of blood tubes into a benchtop hematology analyzer',
  },
  'holter-vs-ecg': {
    src: '/assets/img/conocimiento/holter-vs-ecg.webp',
    ...EDITORIAL,
    alt_es:
      'Electrocardiógrafo imprime un trazado de 12 derivaciones junto a una grabadora Holter con sus cables',
    alt_en:
      'Electrocardiograph prints a 12-lead trace next to a Holter recorder with its lead wires',
  },
  'desfibrilador-bifasico-que-incluye': {
    src: '/assets/img/conocimiento/desfibrilador-bifasico-que-incluye.webp',
    ...EDITORIAL,
    alt_es: 'Técnico biomédico revisa un desfibrilador y sus parches sobre el carro de paro',
    alt_en:
      'Biomedical technician checks a defibrillator and its pads on a crash cart with a checklist',
  },
  'robot-recepcion-o-entrega-que-revisar': {
    src: '/assets/img/conocimiento/robot-recepcion-o-entrega-que-revisar.webp',
    ...EDITORIAL,
    alt_es: 'Responsable de servicios generales evalúa un robot de recepción junto al mostrador',
    alt_en:
      'Facilities manager evaluates a reception robot with a screen beside a clinic front desk',
  },
  'robots-en-colombia': {
    src: '/assets/img/conocimiento/robots-en-colombia.webp',
    ...EDITORIAL,
    alt_es: 'Robot de entrega recorre el vestíbulo de un edificio de oficinas en Medellín',
    alt_en:
      'Delivery robot crosses an office building lobby in Medellín with mountains in the background',
  },
  'cama-manual-electrica-o-uci': {
    src: '/assets/img/conocimiento/cama-manual-electrica-o-uci.webp',
    ...EDITORIAL,
    alt_es:
      'Técnicos retiran el plástico protector de camas hospitalarias nuevas durante la dotación de una sala',
    alt_en: 'Technicians remove protective film from new hospital beds while equipping a ward',
  },
  'repuestos-accesorios-monitor-signos-vitales': {
    src: '/assets/img/conocimiento/repuestos-accesorios-monitor-signos-vitales.webp',
    ...EDITORIAL,
    alt_es:
      'Técnico biomédico prueba un monitor de signos vitales con un simulador en su banco de taller',
    alt_en:
      'Biomedical technician tests a vital signs monitor with a simulator at his workshop bench',
  },
};

POR_SLUG['sisdis-medical-device-price-reporting'] =
  POR_SLUG['sisdis-reporte-precios-dispositivos-medicos']!;
POR_SLUG['robots-in-colombia'] = POR_SLUG['robots-en-colombia']!;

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
  if (especifica && esImagenGenerica(cmsUrl)) return especifica;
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

/**
 * Alt de la foto del artículo. Si el slug tiene texto propio y esa es la
 * imagen resuelta, se usa; si no, el título (o H1) que ya mostraba la página.
 */
export function altImagenArticulo(
  articulo: ArticuloImagenInput,
  locale: 'es' | 'en',
  fallback: string
): string {
  const propia = POR_SLUG[articulo.slug];
  if (!propia) return fallback;
  const resuelta = resolverImagenArticulo(articulo, locale);
  if (resuelta.src !== propia.src) return fallback;
  const alt = locale === 'en' ? propia.alt_en : propia.alt_es;
  return alt?.trim() ? alt : fallback;
}
