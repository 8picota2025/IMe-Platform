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
  {
    slugs: [
      'monitor-de-paciente-ref-s12-biolight',
      'monitor-de-paciente-ref-m12-biolight',
      'monitor-de-signos-vitales-ref-vsm-300-advanced',
      'monitor-de-transporte-prehospitalario',
      'monitor-central-uci-multicama',
      'monitor-de-paciente-ref-sk-em001-saikang',
      'monitor-de-paciente-ref-sk-em005-saikang',
      'monitor-de-paciente-ref-sk-em401-saikang',
      'monitor-de-paciente-ref-sk-em402-saikang',
      'monitor-de-paciente-ref-sk-em403-saikang',
      'monitor-de-paciente-ref-sk-em404-saikang',
      'monitor-modular-de-paciente-ref-pm-200m-advanced',
    ],
    href_es: '/es/familias/monitores/',
    href_en: '/en/families/monitores/',
    label_es: 'Monitores de signos vitales: modelos y precio',
    label_en: 'Vital signs monitors: models and price',
  },
  {
    slugs: [
      'autoclave-horizontal-ref-5075-tuttnauer',
      'autoclave-ref-t-max-6-tuttnauer',
      'esterilizador-de-vapor-ref-sdl-d0313-saikang',
      'esterilizador-de-mesa-ref-sdl-d0450-saikang',
    ],
    href_es: '/es/esterilizacion/autoclaves-hospitalarios/',
    href_en: '/en/sterilization/autoclaves-hospitalarios/',
    label_es: 'Autoclaves hospitalarios: modelos y precio',
    label_en: 'Hospital autoclaves: models and price',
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
