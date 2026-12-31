import type { Locale } from '../i18n/utils';

/**
 * Snippets aligned to Search Console intent (Nov 2026).
 * Copy stays inside what the pages already explain: steps, risk classes,
 * documents, and a quote. No fees, timelines, or registration numbers.
 */
export const INVIMA_TOPIC_ES = {
  title: 'INVIMA para compradores de equipos médicos: guías | I-ME',
  h1: 'INVIMA para compradores de equipos médicos: guías',
  description:
    'INVIMA para compradores: guías para consultar el registro de un equipo médico en Colombia y revisar el Decreto 4725 de 2005 antes de comprar.',
} as const;

export const INVIMA_TOPIC_EN = {
  title: 'INVIMA for medical equipment buyers: guides | I-ME',
  h1: 'INVIMA for medical equipment buyers: guides',
  description:
    'INVIMA guides for buyers of medical equipment in Colombia: how to check a registration and what to review before purchase.',
} as const;

export const INVIMA_CHECKLIST_EN = {
  title: 'INVIMA checklist to buy medical equipment | I-ME',
  h1: 'INVIMA checklist for buying medical equipment in Colombia',
  description:
    'Before buying medical equipment in Colombia, check the model’s INVIMA registration, holder, importer and technical documents. Request a quote from I-ME.',
} as const;

export const INVIMA_REGISTRATION_EN = {
  title: 'Medical device registration for foreign manufacturers | I-ME',
  h1: 'Medical device registration for foreign manufacturers',
  description:
    'Medical device registration in Colombia for foreign manufacturers: INVIMA pathway and dossier support. Request an assessment. No approval is guaranteed.',
} as const;

/** Search snippets for the manufacturer guides; their URLs remain unchanged. */
const descriptions: Record<string, Record<Locale, string>> = {
  'registro-sanitario-invima-equipos-biomedicos': {
    es: 'Guía para compradores: cómo verificar el registro INVIMA de un equipo biomédico, la clase de riesgo y qué revisar antes de comprar en Colombia.',
    en: 'Buyer guide: how to verify a device’s INVIMA registration, its risk class and what to check before buying equipment in Colombia.',
  },
  'checklist-invima-compra-equipos-medicos': {
    es: 'Antes de firmar, verifique el registro INVIMA del modelo, titular, importador, garantía y documentos técnicos del equipo. Lista para comprar en Colombia.',
    en: INVIMA_CHECKLIST_EN.description,
  },
};

export function descripcionInvima(slug: string, locale: Locale): string | undefined {
  return descriptions[slug]?.[locale];
}
