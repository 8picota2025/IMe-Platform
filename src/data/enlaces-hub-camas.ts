/**
 * Enlace contextual desde fichas concretas hacia el hub de camas.
 * Un solo enlace por ficha; el texto es la consulta, no un claim clínico.
 */
import type { Locale } from '../i18n/utils';

const SLUGS_HUB_CAMAS = new Set([
  'cama-uci-electrica-ref-y8t-saikang',
  'cama-de-hospital-ref-sk-c1-saikang',
  'cama-electrica-3-funciones-ref-kpc-bd02',
]);

export function enlaceHubCamasFicha(
  slug: string,
  locale: Locale
): { href: string; label: string; antes: string; despues: string } | null {
  if (!SLUGS_HUB_CAMAS.has(slug)) return null;
  if (locale === 'en') {
    return {
      href: '/en/families/mobiliario/',
      label: 'electric hospital beds',
      antes: 'See the catalog of ',
      despues: '.',
    };
  }
  return {
    href: '/es/familias/mobiliario/',
    label: 'camas hospitalarias eléctricas',
    antes: 'Vea el catálogo de ',
    despues: '.',
  };
}
