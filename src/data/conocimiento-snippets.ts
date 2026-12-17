import type { Locale } from '../i18n/utils';

/**
 * Title, H1 and meta written for the query, not truncated from the markdown.
 * Facts stay inside the published article: no fees, no timelines, no clinical claims.
 * Title ≤60 (brand included). Description ≤155.
 */
export interface ConocimientoSnippet {
  title: string;
  h1: string;
  description: string;
  /** Shown and marked up only when the article body has no FAQ section. */
  faq?: Array<{ q: string; a: string }>;
  links?: Array<{ href: string; label: string }>;
}

const REGISTRO_ES: ConocimientoSnippet = {
  title: 'Registro sanitario INVIMA de equipos biomédicos | I-ME',
  h1: 'Registro sanitario INVIMA para equipos biomédicos',
  description:
    'Registro sanitario INVIMA: clase de riesgo, dossier y qué revisar antes de comprar equipos biomédicos. I-ME evalúa el caso. La aprobación no se garantiza.',
  links: [
    {
      href: '/es/conocimiento/checklist-invima-compra-equipos-medicos/',
      label: 'Checklist INVIMA antes de comprar',
    },
    {
      href: '/es/registro-sanitario-invima-fabricantes/',
      label: 'Evaluación para fabricantes',
    },
    {
      href: '/es/familias/mobiliario/',
      label: 'Cama hospitalaria eléctrica',
    },
  ],
};

const REGISTRO_EN: ConocimientoSnippet = {
  title: 'INVIMA registration: risk class and dossier | I-ME',
  h1: 'INVIMA registration for biomedical equipment',
  description:
    'Risk class, the dossier and what to check before making or buying biomedical equipment in Colombia. I-ME reviews the case. Approval is not guaranteed.',
  links: [
    {
      href: '/en/knowledge/checklist-invima-compra-equipos-medicos/',
      label: 'INVIMA checklist before you buy',
    },
    {
      href: '/en/medical-device-registration-colombia/',
      label: 'Assessment for manufacturers',
    },
    {
      href: '/en/families/mobiliario/',
      label: 'Hospital beds',
    },
  ],
};

const TENSIOMETRO_ES: ConocimientoSnippet = {
  title: 'Cómo elegir un tensiómetro digital | I-ME',
  h1: 'Cómo elegir un tensiómetro digital',
  description:
    '¿Muñeca o brazo? Compare los tensiómetros Carditek del catálogo I-ME. Pulse, Vital y Smart publican precio con IVA. Power se cotiza.',
  faq: [
    {
      q: '¿Muñeca o brazo?',
      a: 'La ficha lo define. Carditek Pulse es de muñeca. Vital y Smart son de brazo para el hogar. Power figura para hogar o cuidado y se cotiza.',
    },
    {
      q: '¿Cuáles publican precio?',
      a: 'Pulse, Vital y Smart publican precio con IVA. Power no. El envío a Colombia es adicional y la entrega es en menos de 10 días hábiles.',
    },
    {
      q: '¿Esta guía dice qué cifra es normal?',
      a: 'No. Compara referencias del catálogo. No diagnostica y no dice qué lectura es normal.',
    },
  ],
  links: [{ href: '/es/tensiometros-digitales/', label: 'Ver tensiómetros digitales con precio' }],
};

const TENSIOMETRO_EN: ConocimientoSnippet = {
  title: 'How to choose a blood pressure monitor | I-ME',
  h1: 'How to choose a blood pressure monitor',
  description:
    'How to choose a blood pressure monitor: wrist or upper arm. Pulse, Vital and Smart publish a VAT price. Power is quoted.',
  faq: [
    {
      q: 'How do I choose a wrist or an upper-arm monitor?',
      a: 'The published sheet decides it. Carditek Pulse is a wrist monitor. Vital and Smart are upper-arm home monitors. Power is listed for home or care and is quoted.',
    },
    {
      q: 'Which blood pressure monitors show a price?',
      a: 'Pulse, Vital and Smart publish a VAT-inclusive price. Power does not. Shipping to Colombia is extra and delivery is in under 10 business days.',
    },
    {
      q: 'Does this guide say which reading is normal?',
      a: 'No. It compares catalog references. It does not diagnose and it does not say which reading is normal.',
    },
  ],
  links: [
    {
      href: '/en/digital-blood-pressure-monitors/',
      label: 'See digital blood pressure monitors with a price',
    },
  ],
};

const CENTRAL_EN: ConocimientoSnippet = {
  title: 'Bedside monitors vs central station | I-ME',
  h1: 'Bedside monitors or a central monitoring station',
  description:
    'Compare independent bedside monitors with a multi-bed central station. Confirm the layout, training and quote with I-ME. No clinical claims.',
  links: [
    { href: '/en/families/monitores/', label: 'Patient monitor family' },
    { href: '/en/biolight-icu-monitors/', label: 'Biolight ICU monitors' },
  ],
};

const ROBOTS_ES: ConocimientoSnippet = {
  title: 'Robots en Colombia: tipos, usos y cómo elegir | I-ME',
  h1: 'Robots en Colombia: tipos de robots de servicio, usos, precios y cómo elegir',
  description:
    'Guía de robots de servicio en Colombia: recepcionista, videollamada, mesero, entrega, limpieza y humanoides. Usos, cómo elegir y cómo cotizar con I-ME.',
};
const ROBOTS_EN: ConocimientoSnippet = {
  title: 'Robots in Colombia: types, uses and how to choose | I-ME',
  h1: 'Robots in Colombia: types of service robots, uses, pricing and how to choose',
  description:
    'Guide to service robots in Colombia: reception, video calling, delivery, cleaning and humanoids. Uses, how to choose and how to request a quote from I-ME.',
};
const REPUESTOS_MONITOR_ES: ConocimientoSnippet = {
  title: 'Repuestos y accesorios para monitor de signos vitales | I-ME',
  h1: 'Repuestos y accesorios para monitor de signos vitales: cómo identificar el que necesita',
  description:
    'Cables ECG, sensores SpO2, brazaletes NIBP, sondas y baterías para monitores Mindray, Philips, Edan, Biolight y GE. Precio con IVA. Cotice con I-ME.',
};

const CAMA_ES: ConocimientoSnippet = {
  title: 'Cómo elegir una cama hospitalaria eléctrica | I-ME',
  h1: 'Cómo elegir una cama hospitalaria eléctrica en Colombia',
  description:
    'Guía para cotizar una cama hospitalaria eléctrica en Colombia. Qué pedir en la ficha. Sin indicación clínica.',
};

const ROBOT_SEDE_ES: ConocimientoSnippet = {
  title: 'Robot de recepción o entrega: qué revisar | I-ME',
  h1: 'Robot de recepción o de entrega en una sede: qué revisar antes de comprarlo',
  description:
    'Qué medir en la sede antes de comprar un robot de recepción o de entrega en Colombia: pisos, puertas, Wi-Fi y soporte. I-ME.',
};
const ROBOT_SEDE_EN: ConocimientoSnippet = {
  title: 'Reception or delivery robot: what to check | I-ME',
  h1: 'Reception or delivery robot: what to check before you buy',
  description:
    'What to measure on site before buying a reception or delivery robot in Colombia: floors, doors, Wi-Fi and support.',
};
const SALA_RX_ES: ConocimientoSnippet = {
  title: 'Sala de rayos X en Colombia: licencia y blindaje | I-ME',
  h1: 'Montar una sala de rayos X en Colombia: licencia, blindaje y documentos',
  description:
    'Licencia de equipos de radiación ionizante, blindaje y documentos para una sala de rayos X en Colombia. Catálogo I-ME, bajo cotización.',
};
const SALA_RX_EN: ConocimientoSnippet = {
  title: 'X-ray room in Colombia: license and shielding | I-ME',
  h1: 'Setting up an X-ray room in Colombia: license, shielding and documents',
  description:
    'Ionizing-radiation license, shielding and documents for an X-ray room in Colombia. I-ME catalog, on quotation.',
};
const CAMA_TIPO_ES: ConocimientoSnippet = {
  title: 'Cama manual, eléctrica o de UCI: cómo decidir | I-ME',
  h1: 'Cama manual, eléctrica de 3 funciones o de UCI: cómo decidir la dotación',
  description:
    'Cómo decidir entre cama manual, eléctrica de 3 funciones y de UCI al dotar hospitalización en Colombia. Sin indicación clínica.',
};
const CAMA_TIPO_EN: ConocimientoSnippet = {
  title: 'Manual, 3-function or ICU bed: how to choose | I-ME',
  h1: 'Manual, 3-function or ICU bed: how to fit a ward',
  description:
    'How to choose a manual, 3-function or ICU bed when fitting a ward in Colombia. No clinical instruction.',
};
const AUTOCLAVE_DIM_ES: ConocimientoSnippet = {
  title: 'Cómo dimensionar el autoclave de una central | I-ME',
  h1: 'Central de esterilización: cómo dimensionar el autoclave según la carga real',
  description:
    'Cómo dimensionar el autoclave de una central en Colombia según la carga del día. 5075 y T-Max 6, bajo cotización. I-ME no alquila.',
};
const AUTOCLAVE_DIM_EN: ConocimientoSnippet = {
  title: 'How to size a sterile-processing autoclave | I-ME',
  h1: 'Sterile processing: sizing the autoclave from the real load',
  description:
    'How to size an autoclave in Colombia from the day’s load. 5075 and T-Max 6, on quotation. I-ME does not advertise rental.',
};
const MONITOR_SERVICIO_ES: ConocimientoSnippet = {
  title: 'Monitor de signos vitales según el servicio | I-ME',
  h1: 'Monitor de signos vitales para urgencias, hospitalización y traslado',
  description:
    'Monitor de signos vitales para urgencias, hospitalización y traslado en Colombia. S12, M12 y transporte. Precio bajo cotización.',
};
const MONITOR_SERVICIO_EN: ConocimientoSnippet = {
  title: 'Vital signs monitor by hospital service | I-ME',
  h1: 'Vital signs monitor for ER, ward and transport',
  description:
    'Vital signs monitor for the ER, the ward and transport in Colombia. S12, M12 and transport. Price on quotation.',
};
const AUTOCLAVE_GUIA_ES: ConocimientoSnippet = {
  title: 'Autoclave y central de esterilización en Colombia | I-ME',
  h1: 'Guía: autoclave y central de esterilización en Colombia',
  description:
    'Guía para cotizar un autoclave y dimensionar la central de esterilización en Colombia. Carga, espacio y referencias del catálogo I-ME.',
};
const CAMA_EN: ConocimientoSnippet = {
  title: 'How to choose an electric hospital bed | I-ME',
  h1: 'How to choose an electric hospital bed in Colombia',
  description:
    'Guide to quoting an electric hospital bed in Colombia. What to ask for on the sheet. No clinical instruction.',
};

const SNIPPETS: Record<string, Partial<Record<Locale, ConocimientoSnippet>>> = {
  'robots-en-colombia': { es: ROBOTS_ES },
  'robots-in-colombia': { en: ROBOTS_EN },
  'repuestos-accesorios-monitor-signos-vitales': { es: REPUESTOS_MONITOR_ES },
  'como-elegir-cama-hospitalaria-electrica': { es: CAMA_ES, en: CAMA_EN },
  'robot-recepcion-o-entrega-que-revisar': { es: ROBOT_SEDE_ES, en: ROBOT_SEDE_EN },
  'sala-rayos-x-licencia-colombia': { es: SALA_RX_ES, en: SALA_RX_EN },
  'cama-manual-electrica-o-uci': { es: CAMA_TIPO_ES, en: CAMA_TIPO_EN },
  'dimensionar-autoclave-central-esterilizacion': { es: AUTOCLAVE_DIM_ES, en: AUTOCLAVE_DIM_EN },
  'monitor-signos-vitales-por-servicio': { es: MONITOR_SERVICIO_ES, en: MONITOR_SERVICIO_EN },
  'guia-autoclave-central-esterilizacion-colombia': { es: AUTOCLAVE_GUIA_ES },
  'registro-sanitario-invima-equipos-biomedicos': { es: REGISTRO_ES, en: REGISTRO_EN },
  'como-elegir-tensiometro-digital': { es: TENSIOMETRO_ES, en: TENSIOMETRO_EN },
  'central-monitoreo-multicama-o-monitores-independientes': { en: CENTRAL_EN },
};

export function snippetConocimiento(slug: string, locale: Locale): ConocimientoSnippet | undefined {
  return SNIPPETS[slug]?.[locale];
}
