/**
 * Última barrera de los textos del agente antes del chat web (Edge Function `asesor`).
 * Mismo orden que WhatsApp (`whatsapp-imeia-reply`): muro de canal y guardrail INVIMA.
 */

import { aplicarGuardrailInvima } from './asesor-guardrails.ts';
import { IME_WHATSAPP_DISPLAY } from './contacto-oficial.ts';
import { aplicarMuroCanal } from './muro-canal.ts';

/**
 * En la web el visitante puede ser anónimo: no se promete contactarle, se le ofrece
 * el canal. Al nombrar WhatsApp, `detectarAccionHandoff` muestra el botón.
 */
export const RESPUESTA_SUSTITUTA_WEB = {
  es: `Gracias por la información. Para continuar, escríbanos por WhatsApp (${IME_WHATSAPP_DISPLAY}) o solicite una cotización, y un asesor de I-ME le atenderá.`,
  en: `Thank you for the information. To continue, message us on WhatsApp (${IME_WHATSAPP_DISPLAY}) or request a quote, and an I-ME advisor will assist you.`,
} as const;

export function prepararTextoWeb(
  valor: unknown,
  locale: 'es' | 'en'
): { texto: string; bloqueado: boolean } {
  const muro = aplicarMuroCanal(typeof valor === 'string' ? valor : '');
  if (muro.bloqueado) return { texto: RESPUESTA_SUSTITUTA_WEB[locale], bloqueado: true };
  return { texto: aplicarGuardrailInvima(muro.body), bloqueado: false };
}
