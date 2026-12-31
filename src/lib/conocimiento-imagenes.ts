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
      'Robot autónomo de reparto con contenedores de suministros en el pasillo de un hospital, junto a un puesto de enfermería',
    alt_en:
      'Autonomous delivery robot carrying supply bins along a hospital corridor, next to a nursing station',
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
    alt_es:
      'Portátil con gráficos, oxímetro de pulso, tensiómetro y documentos sobre un escritorio, en alusión al reporte de precios de dispositivos médicos',
    alt_en:
      'Laptop with charts, pulse oximeter, blood pressure monitor and documents on a desk, representing medical device price reporting',
  },
  'dimensionar-autoclave-central-esterilizacion': {
    src: '/assets/img/conocimiento/dimensionar-autoclave-central-esterilizacion.webp',
    ...EDITORIAL,
    alt_es:
      'Autoclave de vapor de acero inoxidable con la puerta abierta y un carro con cestas de instrumental envuelto en una central de esterilización',
    alt_en:
      'Stainless steel steam autoclave with open door and a cart with baskets of wrapped instruments in a sterile processing department',
  },
  'sala-rayos-x-licencia-colombia': {
    src: '/assets/img/conocimiento/sala-rayos-x-licencia-colombia.webp',
    ...EDITORIAL,
    alt_es:
      'Sala de rayos X vacía con equipo suspendido del techo, mesa de exploración y ventana de vidrio plomado hacia la zona de control',
    alt_en:
      'Empty X-ray room with ceiling-suspended unit, examination table and lead-glass window to the control area',
  },
  'como-elegir-cama-hospitalaria-electrica': {
    src: '/assets/img/conocimiento/como-elegir-cama-hospitalaria-electrica.webp',
    ...EDITORIAL,
    alt_es:
      'Cama hospitalaria eléctrica con barandas y mando de control en una habitación luminosa',
    alt_en: 'Electric hospital bed with side rails and hand control in a bright room',
  },
  'como-elegir-tensiometro-digital': {
    src: '/assets/img/conocimiento/como-elegir-tensiometro-digital.webp',
    ...EDITORIAL,
    alt_es:
      'Tensiómetro digital de brazo con brazalete y fonendoscopio sobre una mesa de consultorio',
    alt_en:
      'Digital upper-arm blood pressure monitor with cuff and stethoscope on a consultation room table',
  },
  'analizador-hematologico-para-laboratorio': {
    src: '/assets/img/conocimiento/analizador-hematologico-para-laboratorio.webp',
    ...EDITORIAL,
    alt_es:
      'Analizador hematológico de mesa junto a gradillas con tubos de muestras de sangre en un laboratorio clínico',
    alt_en:
      'Benchtop hematology analyzer next to racks of blood sample tubes in a clinical laboratory',
  },
  'holter-vs-ecg': {
    src: '/assets/img/conocimiento/holter-vs-ecg.webp',
    ...EDITORIAL,
    alt_es:
      'Grabadora Holter portátil con electrodos junto a un electrocardiógrafo que imprime un trazado de ECG',
    alt_en:
      'Portable Holter recorder with electrodes next to an electrocardiograph printing an ECG trace',
  },
  'desfibrilador-bifasico-que-incluye': {
    src: '/assets/img/conocimiento/desfibrilador-bifasico-que-incluye.webp',
    ...EDITORIAL,
    alt_es: 'Desfibrilador con palas laterales y parches adhesivos sobre un carro de emergencias',
    alt_en: 'Defibrillator with side paddles and adhesive pads on an emergency cart',
  },
  'robot-recepcion-o-entrega-que-revisar': {
    src: '/assets/img/conocimiento/robot-recepcion-o-entrega-que-revisar.webp',
    ...EDITORIAL,
    alt_es:
      'Robot de recepción con pantalla en el vestíbulo de una clínica, junto al mostrador y frente a un ascensor',
    alt_en:
      'Reception robot with a screen in a clinic lobby, next to the front desk and facing an elevator',
  },
  'robots-en-colombia': {
    src: '/assets/img/conocimiento/robots-en-colombia.webp',
    ...EDITORIAL,
    alt_es:
      'Tres tipos de robots de servicio en un vestíbulo: robot de recepción con pantalla, robot de entrega con estantes y robot móvil autónomo',
    alt_en:
      'Three types of service robots in a lobby: reception robot with screen, shelf delivery robot and autonomous mobile robot',
  },
  'cama-manual-electrica-o-uci': {
    src: '/assets/img/conocimiento/cama-manual-electrica-o-uci.webp',
    ...EDITORIAL,
    alt_es:
      'Tres camas hospitalarias en una sala de exhibición: manual con manivelas, eléctrica con mando y de UCI con monitor',
    alt_en:
      'Three hospital beds in a showroom: manual crank bed, electric bed with hand control and ICU bed with monitor',
  },
  'repuestos-accesorios-monitor-signos-vitales': {
    src: '/assets/img/conocimiento/repuestos-accesorios-monitor-signos-vitales.webp',
    ...EDITORIAL,
    alt_es:
      'Repuestos y accesorios de un monitor de signos vitales: brazalete, oxímetro de dedo, latiguillos de ECG, sonda de temperatura y adaptador de corriente',
    alt_en:
      'Spare parts and accessories for a vital signs monitor: cuff, finger pulse oximeter, ECG leads, temperature probe and power adapter',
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
