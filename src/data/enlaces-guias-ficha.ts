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
  {
    slugs: [
      'monitor-de-paciente-ref-s12-biolight',
      'monitor-de-paciente-ref-m12-biolight',
      'monitor-de-signos-vitales-ref-vsm-300-advanced',
      'monitor-de-transporte-prehospitalario',
      'monitor-central-uci-multicama',
      'monitor-de-paciente-ref-sk-em001-saikang',
      'monitor-de-paciente-ref-sk-em005-saikang',
      'monitor-de-paciente-ref-sk-em401-saikang',
      'monitor-de-paciente-ref-sk-em402-saikang',
      'monitor-de-paciente-ref-sk-em403-saikang',
      'monitor-de-paciente-ref-sk-em404-saikang',
    ],
    href_es: '/es/familias/monitores/',
    href_en: '/en/families/monitores/',
    label_es: 'Monitores de signos vitales: modelos y precio',
    label_en: 'Vital signs monitors: models and price',
  },
  {
    slugs: ['desfibrilador-bifasico-con-monitor'],
    href_es: '/es/desfibriladores-hospitalarios/',
    href_en: '/en/hospital-defibrillators/',
    label_es: 'Desfibriladores hospitalarios: modelos y precio',
    label_en: 'Hospital defibrillators: models and price',
  },
  {
    slugs: ['desfibrilador-bifasico-con-monitor'],
    href_es: '/es/conocimiento/dea-o-desfibrilador-con-monitor/',
    href_en: '/en/knowledge/aed-or-defibrillator-with-monitor/',
    label_es: 'DEA o desfibrilador con monitor',
    label_en: 'AED or defibrillator with monitor',
  },
  {
    slugs: [
      'autoclave-horizontal-ref-5075-tuttnauer',
      'autoclave-ref-t-max-6-tuttnauer',
      'esterilizador-de-vapor-ref-sdl-d0313-saikang',
      'esterilizador-de-mesa-ref-sdl-d0450-saikang',
    ],
    href_es: '/es/esterilizacion/autoclaves-hospitalarios/',
    href_en: '/en/sterilization/autoclaves-hospitalarios/',
    label_es: 'Autoclaves hospitalarios: modelos y precio',
    label_en: 'Hospital autoclaves: models and price',
  },
  {
    slugs: [
      'electrocardiografo-ref-ecg-12c-advanced',
      'electrocardiografo-12-derivaciones-digital',
      'electrocardiografo-ref-ecg-3-plus-advanced',
      'electrocardiografo-ref-sk-em103-saikang',
      'electrocardiografo-inalambrico-portatil',
    ],
    href_es: '/es/electrocardiografos/',
    href_en: '/en/ecg-machines/',
    label_es: 'Electrocardiógrafos: modelos y precio',
    label_en: 'ECG machines: models and price',
  },
  {
    slugs: [
      'sistema-de-ultrasonido-ref-dus-5000-advanced',
      'sistema-de-ultrasonido-ref-dus-5000-plus-advanced',
      'ecografo-portatil-con-wifi-y-dicom',
      'ecografo-color-doppler-diagnostico-vascular',
      'sistema-de-ultrasonido-versatil-ref-dus-6000-advanced',
      'ultrasonido-point-of-care-pocket',
    ],
    href_es: '/es/ecografos-portatiles/',
    href_en: '/en/portable-ultrasound/',
    label_es: 'Ecógrafos portátiles: modelos y precio',
    label_en: 'Portable ultrasound: models and price',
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
