/**
 * Enlaces internos hacia los artículos de compra del 17 dic 2026.
 * El mapa vive en código: las landings del CMS no pueden quitar estos href.
 */
import type { Locale } from '../i18n/utils';

export const ARTICULOS_CINCO_FAMILIAS = [
  'robot-recepcion-o-entrega-que-revisar',
  'sala-rayos-x-licencia-colombia',
  'cama-manual-electrica-o-uci',
  'dimensionar-autoclave-central-esterilizacion',
  'monitor-signos-vitales-por-servicio',
] as const;

export type ArticuloCincoFamilias = (typeof ARTICULOS_CINCO_FAMILIAS)[number];

export interface GuiaRelacionada {
  href: string;
  label: string;
}

interface ArticuloGuia {
  slug: ArticuloCincoFamilias;
  label_es: string;
  label_en: string;
}

const ARTICULOS: Record<ArticuloCincoFamilias, ArticuloGuia> = {
  'robot-recepcion-o-entrega-que-revisar': {
    slug: 'robot-recepcion-o-entrega-que-revisar',
    label_es: 'Qué revisar antes de comprar un robot de recepción o entrega',
    label_en: 'What to check before buying a reception or delivery robot',
  },
  'sala-rayos-x-licencia-colombia': {
    slug: 'sala-rayos-x-licencia-colombia',
    label_es: 'Licencia, blindaje y documentos de la sala de rayos X',
    label_en: 'X-ray room license, shielding and documents',
  },
  'cama-manual-electrica-o-uci': {
    slug: 'cama-manual-electrica-o-uci',
    label_es: 'Cama manual, de 3 funciones o de UCI',
    label_en: 'Manual, 3-function or ICU bed',
  },
  'dimensionar-autoclave-central-esterilizacion': {
    slug: 'dimensionar-autoclave-central-esterilizacion',
    label_es: 'Cómo dimensionar el autoclave según la carga',
    label_en: 'How to size the autoclave from the load',
  },
  'monitor-signos-vitales-por-servicio': {
    slug: 'monitor-signos-vitales-por-servicio',
    label_es: 'Monitor de signos vitales por servicio',
    label_en: 'Vital signs monitor by service',
  },
};

export function hrefArticulo(slug: ArticuloCincoFamilias, locale: Locale): string {
  return locale === 'en' ? `/en/knowledge/${slug}/` : `/es/conocimiento/${slug}/`;
}

function guia(slug: ArticuloCincoFamilias, locale: Locale): GuiaRelacionada {
  const articulo = ARTICULOS[slug];
  return {
    href: hrefArticulo(slug, locale),
    label: locale === 'en' ? articulo.label_en : articulo.label_es,
  };
}

const FICHAS: Record<string, ArticuloCincoFamilias> = {
  'padbot-x3-robot-recepcion-ref-padbot-x3-padbot': 'robot-recepcion-o-entrega-que-revisar',
  'padbot-x2-robot-servicio-interactivo-ref-padbot-x2-padbot':
    'robot-recepcion-o-entrega-que-revisar',
  'padbot-w2-robot-delivery-institucional-ref-padbot-w2-padbot':
    'robot-recepcion-o-entrega-que-revisar',
  'padbot-w3s-robot-delivery-alimentos-ref-padbot-w3s-padbot':
    'robot-recepcion-o-entrega-que-revisar',
  'padbot-p2-robot-comunicacion-ref-padbot-p2-padbot': 'robot-recepcion-o-entrega-que-revisar',
  'cruzr-robot-comercial-inteligente-ref-cruzr-ahuman-future-ahuman-future':
    'robot-recepcion-o-entrega-que-revisar',
  'sistema-de-rayos-x-dr-movil-ref-dr-mobile-angell': 'sala-rayos-x-licencia-colombia',
  'sistema-de-rayos-x-dr-montado-en-suelo-ref-dr-floor-angell': 'sala-rayos-x-licencia-colombia',
  'sistema-de-rayos-x-dr-montado-en-techo-ref-dr-ceiling-angell': 'sala-rayos-x-licencia-colombia',
  'rx-movil-dinamico-lingxi': 'sala-rayos-x-licencia-colombia',
  'rx-techo-dinamico-qomo': 'sala-rayos-x-licencia-colombia',
  'rx-techo-dinamico-changfeng': 'sala-rayos-x-licencia-colombia',
  'rx-piso-mtp': 'sala-rayos-x-licencia-colombia',
  'sistema-dr-de-mesa-telecomandada-ref-dr-telecomand-angell': 'sala-rayos-x-licencia-colombia',
  'cama-electrica-3-funciones-ref-kpc-bd02': 'cama-manual-electrica-o-uci',
  'cama-uci-electrica-ref-y8t-saikang': 'cama-manual-electrica-o-uci',
  'cama-hospitalaria-electrica-ref-v6k-saikang': 'cama-manual-electrica-o-uci',
  'cama-hospitalaria-electrica-ref-b-1000-pro-advanced': 'cama-manual-electrica-o-uci',
  'cama-hospitalaria-manual-ref-b-2000-advanced': 'cama-manual-electrica-o-uci',
  'autoclave-horizontal-ref-5075-tuttnauer': 'dimensionar-autoclave-central-esterilizacion',
  'autoclave-ref-t-max-6-tuttnauer': 'dimensionar-autoclave-central-esterilizacion',
  'esterilizador-de-vapor-ref-sdl-d0313-saikang': 'dimensionar-autoclave-central-esterilizacion',
  'esterilizador-de-mesa-ref-sdl-d0450-saikang': 'dimensionar-autoclave-central-esterilizacion',
  'monitor-de-paciente-ref-s12-biolight': 'monitor-signos-vitales-por-servicio',
  'monitor-de-paciente-ref-m12-biolight': 'monitor-signos-vitales-por-servicio',
  'monitor-modular-de-paciente-ref-pm-200m-advanced': 'monitor-signos-vitales-por-servicio',
  'monitor-de-signos-vitales-ref-vsm-300-advanced': 'monitor-signos-vitales-por-servicio',
  'monitor-de-transporte-prehospitalario': 'monitor-signos-vitales-por-servicio',
  'monitor-central-uci-multicama': 'monitor-signos-vitales-por-servicio',
  'monitor-multiparametrico-basico': 'monitor-signos-vitales-por-servicio',
  'mamografo-digital-dm166-series-ref-dm166-angell': 'sala-rayos-x-licencia-colombia',
  'rx-multifuncional-uc-arm-ref-dtp580': 'sala-rayos-x-licencia-colombia',
  'dr-dinamico-de-brazo-ref-dr-uc-arm-angell': 'sala-rayos-x-licencia-colombia',
};

const CAMPANAS: Record<string, ArticuloCincoFamilias> = {
  imagenologia: 'sala-rayos-x-licencia-colombia',
  esterilizacion: 'dimensionar-autoclave-central-esterilizacion',
  monitores_biolight: 'monitor-signos-vitales-por-servicio',
  dotacion_monitoreo_uci: 'monitor-signos-vitales-por-servicio',
};

const FAMILIAS: Record<string, ArticuloCincoFamilias> = {
  robots: 'robot-recepcion-o-entrega-que-revisar',
  radiologia: 'sala-rayos-x-licencia-colombia',
  mobiliario: 'cama-manual-electrica-o-uci',
  'esterilizacion-control-infecciones': 'dimensionar-autoclave-central-esterilizacion',
  monitores: 'monitor-signos-vitales-por-servicio',
};

const PAGINAS: Record<string, ArticuloCincoFamilias> = {
  'invima-fabricantes': 'sala-rayos-x-licencia-colombia',
  'robotica-distribuidores': 'robot-recepcion-o-entrega-que-revisar',
  'comunicacion-videollamada': 'robot-recepcion-o-entrega-que-revisar',
  'camas-hospitalarias': 'cama-manual-electrica-o-uci',
};

const CRUCES: Record<string, readonly ArticuloCincoFamilias[]> = {
  'registro-sanitario-invima-equipos-biomedicos': ['sala-rayos-x-licencia-colombia'],
  'checklist-invima-compra-equipos-medicos': ['sala-rayos-x-licencia-colombia'],
  'sala-rayos-x-licencia-colombia': [],
  'cama-manual-electrica-o-uci': ['monitor-signos-vitales-por-servicio'],
  'monitor-signos-vitales-por-servicio': ['cama-manual-electrica-o-uci'],
  'como-elegir-cama-hospitalaria-electrica': ['cama-manual-electrica-o-uci'],
  'guia-autoclave-central-esterilizacion-colombia': [
    'dimensionar-autoclave-central-esterilizacion',
  ],
  'robots-en-colombia': ['robot-recepcion-o-entrega-que-revisar'],
  'robots-in-colombia': ['robot-recepcion-o-entrega-que-revisar'],
};

export function guiasRelacionadasDeFicha(slug: string, locale: Locale): GuiaRelacionada[] {
  const articulo = FICHAS[slug];
  return articulo ? [guia(articulo, locale)] : [];
}

export function guiasRelacionadasDeCampana(id: string, locale: Locale): GuiaRelacionada[] {
  const articulo = CAMPANAS[id];
  return articulo ? [guia(articulo, locale)] : [];
}

export function guiasRelacionadasDeFamilia(slug: string, locale: Locale): GuiaRelacionada[] {
  const articulo = FAMILIAS[slug];
  return articulo ? [guia(articulo, locale)] : [];
}

export function guiasRelacionadasDePagina(clave: string, locale: Locale): GuiaRelacionada[] {
  const articulo = PAGINAS[clave];
  return articulo ? [guia(articulo, locale)] : [];
}

export function guiasCruzadasDeArticulo(slug: string, locale: Locale): GuiaRelacionada[] {
  return (CRUCES[slug] ?? []).map(articulo => guia(articulo, locale));
}

export function guiasQueFaltan(
  existentes: ReadonlyArray<{ href: string }>,
  guias: readonly GuiaRelacionada[]
): GuiaRelacionada[] {
  const hrefs = new Set(existentes.map(item => item.href));
  return guias.filter(item => !hrefs.has(item.href));
}

export function slugsFichaHacia(articulo: ArticuloCincoFamilias): string[] {
  return Object.entries(FICHAS)
    .filter(([, slug]) => slug === articulo)
    .map(([slug]) => slug);
}

/** Páginas de origen previstas, para el inventario de enlazado interno. */
export function fuentesPrevistas(articulo: ArticuloCincoFamilias, locale: Locale): string[] {
  const fuentes: string[] = [];
  const familia = locale === 'en' ? '/en/families/' : '/es/familias/';
  const producto = locale === 'en' ? '/en/products/' : '/es/productos/';
  const conocimiento = locale === 'en' ? '/en/knowledge/' : '/es/conocimiento/';

  for (const [slug, destino] of Object.entries(FAMILIAS)) {
    if (destino === articulo) fuentes.push(`${familia}${slug}/`);
  }
  for (const [id, destino] of Object.entries(CAMPANAS)) {
    if (destino !== articulo) continue;
    if (id === 'imagenologia') fuentes.push(locale === 'en' ? '/en/imaging/' : '/es/imagenologia/');
    if (id === 'esterilizacion')
      fuentes.push(locale === 'en' ? '/en/sterilization/' : '/es/esterilizacion/');
    if (id === 'monitores_biolight')
      fuentes.push(locale === 'en' ? '/en/biolight-icu-monitors/' : '/es/monitores-biolight-uci/');
    if (id === 'dotacion_monitoreo_uci')
      fuentes.push(
        locale === 'en' ? '/en/icu-monitoring-projects/' : '/es/dotacion-monitoreo-uci/'
      );
  }
  for (const slug of slugsFichaHacia(articulo)) {
    fuentes.push(`${producto}${slug}/`);
  }
  for (const [clave, destino] of Object.entries(PAGINAS)) {
    if (destino !== articulo) continue;
    if (clave === 'invima-fabricantes') {
      fuentes.push(
        locale === 'en'
          ? '/en/medical-device-registration-colombia/'
          : '/es/registro-sanitario-invima-fabricantes/'
      );
    }
    if (clave === 'robotica-distribuidores') {
      fuentes.push(
        locale === 'en'
          ? '/en/robot-distributors-and-robotics-engineering-in-colombia-and-latin-america/'
          : '/es/distribuidores-de-robots-e-ingenieria-robotica-en-colombia-y-latinoamerica/'
      );
    }
    if (clave === 'comunicacion-videollamada') {
      fuentes.push(
        locale === 'en'
          ? '/en/robotics-rehabilitation/communication-video-calling/'
          : '/es/robotica-rehabilitacion/comunicacion-videollamada/'
      );
    }
    if (clave === 'camas-hospitalarias') {
      fuentes.push(locale === 'en' ? '/en/hospital-beds/' : '/es/camas-hospitalarias/');
    }
  }
  for (const [slug, destinos] of Object.entries(CRUCES)) {
    if (!destinos.includes(articulo)) continue;
    if (locale === 'en' && slug === 'robots-en-colombia') continue;
    if (locale === 'es' && slug === 'robots-in-colombia') continue;
    fuentes.push(`${conocimiento}${slug}/`);
  }
  if (articulo === 'sala-rayos-x-licencia-colombia') {
    fuentes.push(
      locale === 'en' ? '/en/imaging/rayos-x-digital/' : '/es/imagenologia/rayos-x-digital/'
    );
    fuentes.push(locale === 'en' ? '/en/imaging/arco-en-c/' : '/es/imagenologia/arco-en-c/');
  }
  if (articulo === 'dimensionar-autoclave-central-esterilizacion') {
    fuentes.push(
      locale === 'en'
        ? '/en/sterilization/autoclaves-hospitalarios/'
        : '/es/esterilizacion/autoclaves-hospitalarios/'
    );
  }
  return [...new Set(fuentes)];
}
