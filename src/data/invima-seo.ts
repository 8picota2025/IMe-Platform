import type { Locale } from '../i18n/utils';

/**
 * Snippets por intención (T1/T2). Cada URL EN se queda con su canónica.
 * TODO_CLIENTE: un especialista regulatorio valida este copy antes de fusionar.
 * No se añaden tarifas, plazos ni números de registro. Las respuestas reutilizan
 * hechos que ya estaban en el hub, la guía, el checklist o el servicio.
 */
export const INVIMA_EN_PATHS = {
  hub: '/en/knowledge/topic/invima-regulacion/',
  guide: '/en/knowledge/registro-sanitario-invima-equipos-biomedicos/',
  service: '/en/medical-device-registration-colombia/',
  checklist: '/en/knowledge/checklist-invima-compra-equipos-medicos/',
} as const;

export const INVIMA_TOPIC_ES = {
  title: '¿Qué es el INVIMA para equipos médicos? | I-ME',
  h1: '¿Qué es el INVIMA para dispositivos médicos en Colombia?',
  description:
    'Panorama INVIMA para dispositivos médicos en Colombia. Confirme la ruta aquí: guía de clase de riesgo, checklist del comprador o servicio a fabricantes.',
  answer:
    'El INVIMA es quien confirma la ruta para comercializar un dispositivo médico en Colombia. Empiece por el dispositivo, su uso previsto y dónde se fabrica. La tarifa oficial no es el coste total y no hay un plazo único. La decisión corresponde al INVIMA: la aprobación no se garantiza.',
} as const;

export const INVIMA_TOPIC_EN = {
  title: 'What is INVIMA for medical devices? | I-ME',
  h1: 'What is INVIMA for medical devices in Colombia?',
  description:
    'INVIMA overview for medical devices in Colombia. Confirm the route here, then open the risk-class guide, the buyer checklist or the manufacturer service.',
  answer:
    'INVIMA is who you confirm the route with before selling a medical device in Colombia. Start with the device, its intended use and where it is made. The official fee is not the full cost, and there is no single timeline. INVIMA makes the decision: approval is not guaranteed.',
} as const;

export const INVIMA_CHECKLIST_ES = {
  title: 'Checklist INVIMA para comprar equipos médicos | I-ME',
  h1: 'Checklist INVIMA antes de comprar equipos médicos',
  description:
    'Antes de comprar, verifique el registro INVIMA del modelo, titular, importador y documentos técnicos. Lista para el comprador. Pida cotización a I-ME.',
} as const;

export const INVIMA_CHECKLIST_EN = {
  title: 'INVIMA buyer checklist before purchase | I-ME',
  h1: 'INVIMA checklist before buying medical equipment',
  description:
    'Buyer checklist, not the manufacturer service: check the model INVIMA registration, holder, importer and technical documents. Request a quote from I-ME.',
} as const;

export const INVIMA_REGISTRATION_EN = {
  title: 'Medical device registration in Colombia (INVIMA) | I-ME',
  h1: 'Medical device registration service in Colombia',
  description:
    'Assessment service for foreign manufacturers registering a device in Colombia. Not the risk-class guide or the buyer checklist. Approval is not guaranteed.',
} as const;

/** Search snippets for the manufacturer guides; their URLs remain unchanged. */
const descriptions: Record<string, Record<Locale, string>> = {
  'registro-sanitario-invima-equipos-biomedicos': {
    es: 'Clase de riesgo y expediente antes de fabricar o comprar equipos biomédicos en Colombia. I-ME evalúa el caso. La aprobación no se garantiza.',
    en: 'Risk class and the dossier before filing in Colombia. Classes I to III and the documents to gather are explained here. Approval is not guaranteed.',
  },
  'checklist-invima-compra-equipos-medicos': {
    es: INVIMA_CHECKLIST_ES.description,
    en: INVIMA_CHECKLIST_EN.description,
  },
};

export function descripcionInvima(slug: string, locale: Locale): string | undefined {
  return descriptions[slug]?.[locale];
}
