/**
 * Acuse de recibo de `registrar-lead-comercial` al correo que escribe el visitante.
 *
 * Reglas:
 * - Sólo se envía si el captcha quedó verificado; sin él, el lead se guarda y el
 *   equipo recibe el aviso interno igualmente.
 * - No repite texto libre del formulario. El único dato propio es el nombre, acotado.
 *   El mensaje completo va únicamente en el aviso interno.
 */

import { CAMPANA_INVIMA_CONOCIMIENTO } from './invima-prediagnostico.ts';

const MAX_NOMBRE_CHARS = 50;
const MAX_NOMBRE_PALABRAS = 6;
const NOMBRE_RE = /^[\p{L}\p{M}'’. -]+$/u;

type Metadata = Record<string, unknown> | null | undefined;

/** Nombre apto para el saludo, o '' si no parece un nombre (la plantilla se lee igual). */
export function nombreParaAcuse(nombre: string | null | undefined): string {
  const limpio = (nombre ?? '').replace(/\s+/g, ' ').trim();
  if (!limpio || limpio.length > MAX_NOMBRE_CHARS || !NOMBRE_RE.test(limpio)) return '';
  // Un punto seguido de letra («sitio.com») lo convierten en enlace los clientes de correo.
  if (/\.\S/.test(limpio)) return '';
  if (limpio.split(' ').length > MAX_NOMBRE_PALABRAS) return '';
  return limpio;
}

export function captchaVerificado(metadata: Metadata): boolean {
  return metadata?.turnstile === 'verified';
}

export function debeEnviarAcuseCliente(lead: {
  email: string | null;
  metadata: Metadata;
}): boolean {
  return Boolean(lead.email) && captchaVerificado(lead.metadata);
}

/** El evento sí confirma sin captcha (su widget puede fallar), pero con texto fijo. */
export function nombreParaAcuseEvento(nombre: string, metadata: Metadata): string {
  return captchaVerificado(metadata) ? nombreParaAcuse(nombre) : '';
}

/** Variables de `cotizacion_confirmacion_cliente_{es,en}`, ya seguras para HTML. */
export function variablesAcuseCliente(input: {
  referencia: string;
  nombre: string;
  /** Identificador ya validado con `isKnownCampaign`. */
  campaign: string;
  locale: 'es' | 'en';
  fecha: string;
}): Record<string, string> {
  const en = input.locale === 'en';
  const resumen =
    input.campaign === CAMPANA_INVIMA_CONOCIMIENTO
      ? en
        ? 'INVIMA pre-assessment'
        : 'Pre-diagnóstico INVIMA'
      : en
        ? `${input.campaign} lead`
        : `Lead comercial (${input.campaign})`;
  return {
    referencia: input.referencia,
    cliente_nombre: nombreParaAcuse(input.nombre),
    cliente_email: '',
    empresa: '',
    telefono: '',
    mensaje: en
      ? 'Your message was recorded with this request.'
      : 'Tu mensaje quedó registrado con esta solicitud.',
    items_html: `<li>${resumen}</li>`,
    total: en ? 'To be confirmed' : 'Por validar',
    moneda: 'COP',
    fecha: input.fecha,
  };
}
