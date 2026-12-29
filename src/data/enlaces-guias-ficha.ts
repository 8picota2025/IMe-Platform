/**
 * Enlaces desde fichas activas hacia la guía de su familia.
 * No incluye productos inactivos.
 */
import type { Locale } from '../i18n/utils';
import { guiasRelacionadasDeFicha } from './guias-relacionadas';

interface GuiaFicha {
  slugs: readonly string[];
  href_es: string;
  href_en: string;
  label_es: string;
  label_en: string;
}

const GUIAS: readonly GuiaFicha[] = [
  {
    slugs: ['autoclave-horizontal-ref-5075-tuttnauer', 'autoclave-ref-t-max-6-tuttnauer'],
    href_es: '/es/conocimiento/guia-autoclave-central-esterilizacion-colombia/',
    href_en: '/en/knowledge/guia-autoclave-central-esterilizacion-colombia/',
    label_es: 'Guía: autoclave y central de esterilización',
    label_en: 'Guide: autoclave and sterile processing',
  },
];

export function enlacesGuiaFicha(
  slug: string,
  locale: Locale
): Array<{ href: string; label: string }> {
  const es = locale === 'es';
  const extra = GUIAS.filter(guia => guia.slugs.includes(slug)).map(guia => ({
    href: es ? guia.href_es : guia.href_en,
    label: es ? guia.label_es : guia.label_en,
  }));
  return [...guiasRelacionadasDeFicha(slug, locale), ...extra];
}
