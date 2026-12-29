/**
 * Enlaces desde fichas activas hacia la guía de su familia.
 * No incluye productos inactivos.
 */
import type { Locale } from '../i18n/utils';

interface GuiaFicha {
  slugs: readonly string[];
  href_es: string;
  href_en: string;
  label_es: string;
  label_en: string;
}

const GUIAS: readonly GuiaFicha[] = [
  {
    slugs: [
      'padbot-x3-robot-recepcion-ref-padbot-x3-padbot',
      'padbot-x2-robot-servicio-interactivo-ref-padbot-x2-padbot',
      'padbot-w2-robot-delivery-institucional-ref-padbot-w2-padbot',
      'padbot-w3s-robot-delivery-alimentos-ref-padbot-w3s-padbot',
      'padbot-p2-robot-comunicacion-ref-padbot-p2-padbot',
      'cruzr-robot-comercial-inteligente-ref-cruzr-ahuman-future-ahuman-future',
    ],
    href_es: '/es/conocimiento/robot-recepcion-o-entrega-que-revisar/',
    href_en: '/en/knowledge/robot-recepcion-o-entrega-que-revisar/',
    label_es: 'Qué revisar antes de comprar un robot de recepción o entrega',
    label_en: 'What to check before buying a reception or delivery robot',
  },
  {
    slugs: [
      'sistema-de-rayos-x-dr-movil-ref-dr-mobile-angell',
      'sistema-de-rayos-x-dr-montado-en-suelo-ref-dr-floor-angell',
      'sistema-de-rayos-x-dr-montado-en-techo-ref-dr-ceiling-angell',
      'rx-movil-dinamico-lingxi',
    ],
    href_es: '/es/conocimiento/sala-rayos-x-licencia-colombia/',
    href_en: '/en/knowledge/sala-rayos-x-licencia-colombia/',
    label_es: 'Licencia, blindaje y documentos de la sala de rayos X',
    label_en: 'X-ray room license, shielding and documents',
  },
  {
    slugs: ['mamografo-digital-dm166-series-ref-dm166-angell'],
    href_es: '/es/imagenologia/mamografia-digital/',
    href_en: '/en/imaging/mamografia-digital/',
    label_es: 'Mamografía digital y cotización de proyecto',
    label_en: 'Digital mammography and project quotation',
  },
  {
    slugs: [
      'cama-electrica-3-funciones-ref-kpc-bd02',
      'cama-uci-electrica-ref-y8t-saikang',
      'cama-hospitalaria-electrica-ref-v6k-saikang',
      'cama-hospitalaria-manual-ref-b-2000-advanced',
    ],
    href_es: '/es/conocimiento/cama-manual-electrica-o-uci/',
    href_en: '/en/knowledge/cama-manual-electrica-o-uci/',
    label_es: 'Cama manual, de 3 funciones o de UCI',
    label_en: 'Manual, 3-function or ICU bed',
  },
  {
    slugs: [
      'autoclave-horizontal-ref-5075-tuttnauer',
      'autoclave-ref-t-max-6-tuttnauer',
      'esterilizador-de-vapor-ref-sdl-d0313-saikang',
    ],
    href_es: '/es/conocimiento/dimensionar-autoclave-central-esterilizacion/',
    href_en: '/en/knowledge/dimensionar-autoclave-central-esterilizacion/',
    label_es: 'Cómo dimensionar el autoclave según la carga',
    label_en: 'How to size the autoclave from the load',
  },
  {
    slugs: ['autoclave-horizontal-ref-5075-tuttnauer', 'autoclave-ref-t-max-6-tuttnauer'],
    href_es: '/es/conocimiento/guia-autoclave-central-esterilizacion-colombia/',
    href_en: '/en/knowledge/guia-autoclave-central-esterilizacion-colombia/',
    label_es: 'Guía: autoclave y central de esterilización',
    label_en: 'Guide: autoclave and sterile processing',
  },
  {
    slugs: [
      'monitor-de-paciente-ref-s12-biolight',
      'monitor-de-paciente-ref-m12-biolight',
      'monitor-de-signos-vitales-ref-vsm-300-advanced',
      'monitor-de-transporte-prehospitalario',
    ],
    href_es: '/es/conocimiento/monitor-signos-vitales-por-servicio/',
    href_en: '/en/knowledge/monitor-signos-vitales-por-servicio/',
    label_es: 'Monitor de signos vitales por servicio',
    label_en: 'Vital signs monitor by service',
  },
];

export function enlacesGuiaFicha(
  slug: string,
  locale: Locale
): Array<{ href: string; label: string }> {
  const es = locale === 'es';
  return GUIAS.filter(guia => guia.slugs.includes(slug)).map(guia => ({
    href: es ? guia.href_es : guia.href_en,
    label: es ? guia.label_es : guia.label_en,
  }));
}
