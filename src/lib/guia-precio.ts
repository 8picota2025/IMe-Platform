/**
 * Precio y documentación INVIMA para las guías de modelos.
 * No inventa cifras, marcas ni números de registro.
 * No escribe «registro vigente» ni pega un número junto al modelo.
 */
import type { Locale } from '../i18n/utils';
import { formatMoneda, tienePrecioPublico } from './format';

export const WHATSAPP_IME = 'https://wa.me/573137247353';

export const FRASE_ECG_12C = {
  es: 'Consulte con I-ME la documentación regulatoria vigente de la referencia.',
  en: 'Ask I-ME for the current regulatory documentation of the reference.',
} as const;

export const FRASE_DESFIBRILADOR = {
  es: 'Marca, modelo y documentación INVIMA se informan en la cotización.',
  en: 'Brand, model and INVIMA documentation are stated in the quote.',
} as const;

/** Marca y modelo solo cuando el nombre del catálogo o la ficha ya los trae. */
const MARCA_MODELO: Record<string, { es: string; en: string }> = {
  'monitor-de-paciente-ref-s12-biolight': { es: 'Biolight S12', en: 'Biolight S12' },
  'monitor-de-paciente-ref-m12-biolight': { es: 'Biolight M12', en: 'Biolight M12' },
  'monitor-de-signos-vitales-ref-vsm-300-advanced': {
    es: 'Advanced VSM-300',
    en: 'Advanced VSM-300',
  },
  'monitor-de-paciente-ref-pm-2000a-pro-advanced': {
    es: 'Advanced PM-2000A PRO',
    en: 'Advanced PM-2000A PRO',
  },
  'monitor-modular-de-paciente-ref-pm-200m-advanced': {
    es: 'Advanced PM-200M',
    en: 'Advanced PM-200M',
  },
  'monitor-modular-ref-pm-2000m-advanced': { es: 'Advanced PM-2000M', en: 'Advanced PM-2000M' },
  'sistema-de-monitorizacion-ref-pm-2000xl-advanced': {
    es: 'Advanced PM-2000XL',
    en: 'Advanced PM-2000XL',
  },
  'sistema-de-monitorizacion-ref-pm-2000xl-pro-advanced': {
    es: 'Advanced PM-2000XL PRO',
    en: 'Advanced PM-2000XL PRO',
  },
  'monitor-de-paciente-ref-sk-em001-saikang': { es: 'Saikang SK-EM001', en: 'Saikang SK-EM001' },
  'monitor-de-paciente-ref-sk-em005-saikang': { es: 'Saikang SK-EM005', en: 'Saikang SK-EM005' },
  'monitor-de-paciente-ref-sk-em401-saikang': { es: 'Saikang SK-EM401', en: 'Saikang SK-EM401' },
  'monitor-de-paciente-ref-sk-em402-saikang': { es: 'Saikang SK-EM402', en: 'Saikang SK-EM402' },
  'monitor-de-paciente-ref-sk-em403-saikang': { es: 'Saikang SK-EM403', en: 'Saikang SK-EM403' },
  'monitor-de-paciente-ref-sk-em404-saikang': { es: 'Saikang SK-EM404', en: 'Saikang SK-EM404' },
  'electrocardiografo-ref-ecg-3-plus-advanced': {
    es: 'Advanced ECG-3 Plus',
    en: 'Advanced ECG-3 Plus',
  },
  'electrocardiografo-ref-sk-em103-saikang': { es: 'Saikang SK-EM103', en: 'Saikang SK-EM103' },
  'autoclave-ref-t-max-6-tuttnauer': { es: 'Tuttnauer T-Max 6', en: 'Tuttnauer T-Max 6' },
  'esterilizador-de-vapor-ref-sdl-d0313-saikang': {
    es: 'Saikang SDL-D0313',
    en: 'Saikang SDL-D0313',
  },
  'esterilizador-de-mesa-ref-sdl-d0450-saikang': {
    es: 'Saikang SDL-D0450',
    en: 'Saikang SDL-D0450',
  },
  'sistema-de-ultrasonido-ref-dus-5000-advanced': {
    es: 'Advanced DUS-5000',
    en: 'Advanced DUS-5000',
  },
  'sistema-de-ultrasonido-ref-dus-5000-plus-advanced': {
    es: 'Advanced DUS-5000 Plus',
    en: 'Advanced DUS-5000 Plus',
  },
  'sistema-de-ultrasonido-versatil-ref-dus-6000-advanced': {
    es: 'Advanced DUS-6000',
    en: 'Advanced DUS-6000',
  },
};

export function textoPrecioGuia(
  precio: number | null | undefined,
  moneda: string | null | undefined,
  locale: Locale
): string {
  if (!tienePrecioPublico(precio)) {
    return locale === 'en' ? 'On quotation' : 'Bajo cotización';
  }
  const cifra = formatMoneda(precio, moneda ?? 'COP', locale);
  if (!cifra) return locale === 'en' ? 'On quotation' : 'Bajo cotización';
  return locale === 'en' ? `${cifra}. VAT 19%.` : `${cifra}. IVA 19 %.`;
}

export function textoDocumentacionInvima(slug: string, locale: Locale): string {
  if (slug === 'desfibrilador-bifasico-con-monitor') return FRASE_DESFIBRILADOR[locale];
  if (slug === 'electrocardiografo-ref-ecg-12c-advanced') return FRASE_ECG_12C[locale];
  const marca = MARCA_MODELO[slug];
  if (!marca) {
    return locale === 'en'
      ? 'INVIMA regulatory documentation for the reference is confirmed in the quote.'
      : 'La documentación regulatoria INVIMA de la referencia se confirma en la cotización.';
  }
  return locale === 'en'
    ? `${marca.en}. INVIMA regulatory documentation for the reference is confirmed in the quote.`
    : `${marca.es}. La documentación regulatoria INVIMA de la referencia se confirma en la cotización.`;
}

export function celdaPublicada(valor: string | null | undefined, locale: Locale): string {
  const limpio = valor?.trim() ?? '';
  if (limpio) return limpio;
  return locale === 'en' ? 'Not stated on the sheet' : 'La ficha no lo publica';
}
