import {
  IME_ADDRESS_LINE,
  IME_SOCIAL_PROFILES,
  IME_WHATSAPP_DISPLAY,
  IME_WHATSAPP_TEL,
  IME_WHATSAPP_URL,
} from './contacto-oficial';
import type { Locale } from '../i18n/utils';

/** Hechos públicos de la empresa. Sin año de fundación, plantilla ni certificaciones. */
export const DATOS_EMPRESA = {
  legalName: 'International Medical Enterprise IME S.A.S.',
  nit: '901871720-1',
  address: IME_ADDRESS_LINE,
  phoneDisplay: IME_WHATSAPP_DISPLAY,
  phoneTel: IME_WHATSAPP_TEL,
  phoneWa: IME_WHATSAPP_URL,
  coverage: 'Colombia',
  languages: {
    es: 'Español e inglés',
    en: 'Spanish and English',
  },
  profiles: IME_SOCIAL_PROFILES,
} as const;

export function etiquetaDatosEmpresa(locale: Locale) {
  const es = locale === 'es';
  return {
    title: es ? 'Datos de la empresa' : 'Company facts',
    legalName: es ? 'Razón social' : 'Legal name',
    nit: 'NIT',
    address: es ? 'Dirección' : 'Address',
    phone: es ? 'Teléfono' : 'Phone',
    coverage: es ? 'Cobertura' : 'Coverage',
    languages: es ? 'Idiomas' : 'Languages',
    languagesValue: DATOS_EMPRESA.languages[locale],
  };
}
