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
  title: 'Guía: verificar el registro INVIMA de un equipo | I-ME',
  h1: 'Guía: cómo verificar el registro INVIMA de un equipo biomédico',
  description:
    'Guía para compradores: cómo verificar el registro INVIMA de un equipo biomédico, la clase de riesgo y qué revisar antes de comprar en Colombia.',
  links: [
    {
      href: '/es/conocimiento/checklist-invima-compra-equipos-medicos/',
      label: 'Checklist INVIMA antes de comprar',
    },
    {
      href: '/es/registro-sanitario-invima-fabricantes/',
      label: 'servicio de registro INVIMA para fabricantes',
    },
    {
      href: '/es/familias/mobiliario/',
      label: 'Cama hospitalaria eléctrica',
    },
  ],
};

const REGISTRO_EN: ConocimientoSnippet = {
  title: "Guide: how to verify a device's INVIMA registration | I-ME",
  h1: "Guide: how to verify a device's INVIMA registration",
  description:
    'Buyer guide: how to verify a device’s INVIMA registration, its risk class and what to check before buying equipment in Colombia.',
  links: [
    {
      href: '/en/knowledge/invima-checklist-buying-medical-equipment/',
      label: 'INVIMA checklist before you buy',
    },
    {
      href: '/en/medical-device-registration-colombia/',
      label: 'INVIMA registration service for manufacturers',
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
  title: 'How to choose a blood pressure monitor in Colombia | I-ME',
  h1: 'How to choose a blood pressure monitor',
  description:
    'Wrist or upper arm? Compare digital blood pressure monitors in Colombia, with the VAT price when the sheet publishes one.',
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
  title: 'Central monitoring or bedside monitors | I-ME',
  h1: 'Bedside monitors or a central monitoring station',
  description:
    'Central monitoring station or bedside monitors: what each setup covers and what to confirm before you request a quote from I-ME.',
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

const AVANCES_ES: ConocimientoSnippet = {
  title: 'Avances en diagnóstico y tratamiento para IPS | I-ME',
  h1: 'Avances tecnológicos en diagnóstico y tratamiento: qué cambia para la institución de salud',
  description:
    'Qué cambia para una clínica o IPS al renovar imagen, monitoreo, quirófano, terapia respiratoria y esterilización, y cómo priorizar la compra.',
};
const AVANCES_EN: ConocimientoSnippet = {
  title: 'Advances in diagnosis and treatment for clinics | I-ME',
  h1: 'Technological advances in diagnosis and treatment: what changes for health institutions',
  description:
    'What changes for a clinic or hospital when it renews imaging, monitoring, OR, respiratory therapy and sterilization equipment, and what to buy first.',
};
const CENTRAL_ES: ConocimientoSnippet = {
  title: 'Central de monitoreo o monitores independientes | I-ME',
  h1: 'Central de monitoreo multicama o monitores independientes: cuándo conviene cada opción',
  description:
    'Qué hace una central de monitoreo multicama, qué no mide y qué revisar antes de decidir entre una central y monitores de cabecera independientes.',
};
const ROBOTS_CARGA_ES: ConocimientoSnippet = {
  title: 'Robots de servicio para aliviar la carga de personal | I-ME',
  h1: 'Robots de servicio en la operación: apoyo operativo y alivio de carga de personal',
  description:
    'Qué tareas repetitivas de recepción, orientación y circulación puede asumir un robot de servicio en una institución, y qué revisar antes de comprarlo.',
};
const ROBOTS_CARGA_EN: ConocimientoSnippet = {
  title: 'Service robots to relieve staff workload | I-ME',
  h1: 'Service robots in operations: operational support and staff workload relief',
  description:
    'Which repetitive reception, guidance and corridor tasks a service robot can take on in an institution, and what to check before buying one.',
};
const MONITORES_UCI_ES: ConocimientoSnippet = {
  title: 'Monitores para UCI adulto, pediátrica y neonatal | I-ME',
  h1: 'Monitores para UCI adulto, pediátrica y neonatal: qué cambia al elegir',
  description:
    'Un mismo monitor puede atender adultos, niños y neonatos. Cambian los accesorios, los rangos de alarma y la configuración: qué pedir en la compra.',
};
const MONITORES_UCI_EN: ConocimientoSnippet = {
  title: 'Monitors for adult, pediatric and neonatal ICUs | I-ME',
  h1: 'Monitors for adult, pediatric and neonatal ICUs: what changes when choosing',
  description:
    'One monitor can serve adults, children and neonates. Accessories, alarm ranges and configuration change: what to ask for when you buy.',
};
const FINANCIAMIENTO_ES: ConocimientoSnippet = {
  title: 'Financiamiento de equipos médicos en Colombia | I-ME',
  h1: 'Financiamiento de equipos médicos en Colombia: qué aclarar antes de firmar',
  description:
    'Qué debe aclarar una clínica o IPS antes de financiar equipos médicos: necesidad del servicio, alcance de la propuesta y condiciones financieras.',
};
const FINANCIAMIENTO_EN: ConocimientoSnippet = {
  title: 'Medical equipment financing in Colombia | I-ME',
  h1: 'Medical equipment financing in Colombia: what to clarify before signing',
  description:
    'What a clinic or hospital should clarify before financing medical equipment: service need, scope of the proposal and financial terms.',
};
const GUIA_MONITORES_ES: ConocimientoSnippet = {
  title: 'Monitores multiparamétricos en Colombia: guía | I-ME',
  h1: 'Guía completa de monitores multiparamétricos hospitalarios en Colombia',
  description:
    'Qué mide cada monitor de paciente, cómo elegir entre uno básico y uno de UCI, cuándo conviene una central y qué cuesta mantenerlo en el tiempo.',
};
const GUIA_MONITORES_EN: ConocimientoSnippet = {
  title: 'Hospital multiparameter monitors: buying guide | I-ME',
  h1: 'Complete guide to hospital multiparameter monitors in Colombia',
  description:
    'What each patient monitor measures, how to choose between a basic and an ICU model, when a central station makes sense and what upkeep involves.',
};
const CAMINADORES_GUIA_ES: ConocimientoSnippet = {
  title: 'Cómo elegir un caminador para adulto en Colombia | I-ME',
  h1: 'Caminadores para adultos en Colombia: guía de compra institucional',
  description:
    'Caminador fijo, con ruedas o rollator con asiento: qué definir antes de comprar un caminador para adulto y qué datos revisar en la ficha.',
};
const CAMINADORES_GUIA_EN: ConocimientoSnippet = {
  title: 'How to choose an adult walker in Colombia | I-ME',
  h1: 'Adult walkers in Colombia: institutional buying guide',
  description:
    'Fixed walker, wheeled walker or rollator with a seat: what to define before buying an adult walker and what to check on the sheet.',
};
const CHECKLIST_MONITOR_ES: ConocimientoSnippet = {
  title: 'Cómo recibir e instalar un monitor hospitalario | I-ME',
  h1: 'Checklist de recepción e instalación de un monitor hospitalario',
  description:
    'Qué preparar, verificar y dejar firmado desde que se confirma la compra de un monitor hospitalario hasta que se usa con pacientes.',
};
const CHECKLIST_MONITOR_EN: ConocimientoSnippet = {
  title: 'How to receive and install a patient monitor | I-ME',
  h1: 'Checklist for receiving and installing a hospital patient monitor',
  description:
    'What to prepare, check and sign off from the moment a hospital monitor purchase is confirmed until it is used on patients.',
};
const CHECKLIST_DESFIBRILADOR_ES: ConocimientoSnippet = {
  title: 'Checklist para comprar un desfibrilador | I-ME',
  h1: 'Checklist de compra: desfibrilador con respaldo documental',
  description:
    'Qué revisar antes de comprar un desfibrilador para una clínica: uso previsto, documentación, capacitación, consumibles y soporte.',
};
const CHECKLIST_DESFIBRILADOR_EN: ConocimientoSnippet = {
  title: 'Checklist for buying a defibrillator | I-ME',
  h1: 'Purchase checklist: defibrillator with documentary backing',
  description:
    'What to check before buying a defibrillator for a clinic: intended use, documentation, training, consumables and support.',
};
const SISDIS_ES: ConocimientoSnippet = {
  title: 'SISDIS: reporte de precios de dispositivos | I-ME',
  h1: 'SISDIS: reporte de precios de dispositivos médicos',
  description:
    'SISDIS según la Circular Externa 023 de 2026: quién reporta y el plazo 15-02-2027 del trimestre octubre a diciembre de 2026.',
  links: [
    {
      href: '/es/conocimiento/registro-sanitario-invima-equipos-biomedicos/',
      label: 'Registro sanitario INVIMA de equipos biomédicos',
    },
    {
      href: '/es/registro-sanitario-invima-fabricantes/',
      label: 'servicio de registro INVIMA para fabricantes',
    },
  ],
};

const SISDIS_EN: ConocimientoSnippet = {
  title: 'SISDIS medical device price reporting | I-ME',
  h1: 'SISDIS: medical device price reporting',
  description:
    'SISDIS under External Circular 023 of 2026: who reports and the 15-02-2027 deadline for October to December 2026.',
  links: [
    {
      href: '/en/knowledge/invima-registration-biomedical-equipment/',
      label: 'INVIMA registration for biomedical equipment',
    },
    {
      href: '/en/medical-device-registration-colombia/',
      label: 'INVIMA registration service for manufacturers',
    },
  ],
};

const AUTOCLAVE_GUIA_EN: ConocimientoSnippet = {
  title: 'Autoclave and sterile processing in Colombia | I-ME',
  h1: 'Guide: hospital autoclave and sterile processing in Colombia',
  description:
    'Guide to quoting an autoclave and sizing the sterile processing area in Colombia: load, space, cycle type, installation and support.',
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
  'guia-autoclave-central-esterilizacion-colombia': {
    es: AUTOCLAVE_GUIA_ES,
    en: AUTOCLAVE_GUIA_EN,
  },
  'registro-sanitario-invima-equipos-biomedicos': { es: REGISTRO_ES, en: REGISTRO_EN },
  'sisdis-reporte-precios-dispositivos-medicos': { es: SISDIS_ES },
  'sisdis-medical-device-price-reporting': { en: SISDIS_EN },
  'como-elegir-tensiometro-digital': { es: TENSIOMETRO_ES, en: TENSIOMETRO_EN },
  'central-monitoreo-multicama-o-monitores-independientes': { en: CENTRAL_EN, es: CENTRAL_ES },
  'avances-tecnologicos-diagnostico-tratamiento-institucional': { es: AVANCES_ES, en: AVANCES_EN },
  'robots-asistenciales-atencion-reduccion-carga-personal': {
    es: ROBOTS_CARGA_ES,
    en: ROBOTS_CARGA_EN,
  },
  'monitores-uci-adulto-pediatrica-neonatal': { es: MONITORES_UCI_ES, en: MONITORES_UCI_EN },
  'financiamiento-equipos-medicos-colombia': { es: FINANCIAMIENTO_ES, en: FINANCIAMIENTO_EN },
  'guia-monitores-multiparametricos-hospitalarios-colombia': {
    es: GUIA_MONITORES_ES,
    en: GUIA_MONITORES_EN,
  },
  'caminadores-para-adultos-guia-compra-colombia': {
    es: CAMINADORES_GUIA_ES,
    en: CAMINADORES_GUIA_EN,
  },
  'checklist-recepcion-instalacion-monitor-hospitalario': {
    es: CHECKLIST_MONITOR_ES,
    en: CHECKLIST_MONITOR_EN,
  },
  'checklist-compra-desfibrilador-documentacion': {
    es: CHECKLIST_DESFIBRILADOR_ES,
    en: CHECKLIST_DESFIBRILADOR_EN,
  },
};

export function snippetConocimiento(slug: string, locale: Locale): ConocimientoSnippet | undefined {
  return SNIPPETS[slug]?.[locale];
}
