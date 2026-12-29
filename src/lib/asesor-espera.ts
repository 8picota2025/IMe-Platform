/**
 * Acuse y aviso de espera del chat web IMEIA.
 * Independiente de la cadencia de WhatsApp (`whatsapp-espera.ts`).
 */

export const ASESOR_WEB_ACK_DELAY_MS = 0;
/** Si el turno sigue pendiente, el globo de espera se actualiza en esta ventana. */
export const ASESOR_WEB_PROGRESS_AFTER_MS = 28_000;

const ACUSE_ESPERA_WEB = {
  es: 'Recibido, estoy revisando nuestro catálogo para responderte…',
  en: "Got it, I'm checking our catalog to answer you…",
} as const;

const PROGRESO_ESPERA_WEB = {
  es: 'Sigo revisando el catálogo; en un momento te respondo.',
  en: "Still checking the catalog; I'll reply in a moment.",
} as const;

export function mensajeAcuseWeb(locale: 'es' | 'en'): string {
  return ACUSE_ESPERA_WEB[locale];
}

export function mensajeProgresoWeb(locale: 'es' | 'en'): string {
  return PROGRESO_ESPERA_WEB[locale];
}

/** Texto visible del globo de espera según el tiempo transcurrido desde el envío. */
export function textoEsperaWeb(locale: 'es' | 'en', elapsedMs: number): string {
  if (elapsedMs >= ASESOR_WEB_PROGRESS_AFTER_MS) return mensajeProgresoWeb(locale);
  return mensajeAcuseWeb(locale);
}
