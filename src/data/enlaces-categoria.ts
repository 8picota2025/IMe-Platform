/**
 * De la ficha a la página que compara su categoría. Se decide por el comienzo de la URL,
 * que dice qué es el equipo; los repuestos y accesorios quedan fuera.
 */
import type { Locale } from '../i18n/utils';
import { grupoCama } from '../lib/camas-hospitalarias';

interface Categoria {
  aplica: (slug: string) => boolean;
  href_es: string;
  href_en: string;
  label_es: string;
  label_en: string;
}

const CATEGORIAS: readonly Categoria[] = [
  {
    aplica: slug => /^sillas?-de-ruedas-/.test(slug),
    href_es: '/es/sillas-de-ruedas/',
    href_en: '/en/wheelchairs/',
    label_es: 'Comparar sillas de ruedas y precios',
    label_en: 'Compare wheelchairs and prices',
  },
  {
    aplica: slug => /^(?:caminador|andador|rollator)-/.test(slug),
    href_es: '/es/caminadores-para-adultos/',
    href_en: '/en/adult-walkers/',
    label_es: 'Comparar caminadores para adultos y precios',
    label_en: 'Compare adult walkers and prices',
  },
  {
    aplica: slug => /^(?:baston|muleta)-/.test(slug),
    href_es: '/es/bastones/',
    href_en: '/en/canes/',
    label_es: 'Comparar bastones y muletas',
    label_en: 'Compare canes and crutches',
  },
  {
    aplica: slug => grupoCama(slug) !== null,
    href_es: '/es/camas-hospitalarias/',
    href_en: '/en/hospital-beds/',
    label_es: 'Comparar camas hospitalarias eléctricas',
    label_en: 'Compare electric hospital beds',
  },
  {
    aplica: slug => /^camilla-/.test(slug),
    href_es: '/es/camillas-medicas/',
    href_en: '/en/medical-stretchers/',
    label_es: 'Camillas de traslado y camillas médicas',
    label_en: 'Transfer and medical stretchers',
  },
  {
    aplica: slug => /^lampara-(?:cielitica|cialitica|quirurgica)-/.test(slug),
    href_es: '/es/lampara-cialitica/',
    href_en: '/en/surgical-light/',
    label_es: 'Comparar lámparas cielíticas para quirófano',
    label_en: 'Compare surgical lights',
  },
  {
    aplica: slug => /^ventilador-/.test(slug),
    href_es: '/es/ventiladores-mecanicos-uci/',
    href_en: '/en/mechanical-ventilators-icu/',
    label_es: 'Qué evaluar en un ventilador mecánico para UCI',
    label_en: 'What to assess in an ICU mechanical ventilator',
  },
  {
    aplica: slug => /^desfibrilador-/.test(slug),
    href_es: '/es/desfibriladores-hospitalarios/',
    href_en: '/en/hospital-defibrillators/',
    label_es: 'Desfibriladores hospitalarios',
    label_en: 'Hospital defibrillators',
  },
  {
    aplica: slug => /^(?:autoclave|esterilizador)-/.test(slug),
    href_es: '/es/esterilizacion/',
    href_en: '/en/sterilization/',
    label_es: 'Autoclaves y equipos de esterilización',
    label_en: 'Autoclaves and sterilization equipment',
  },
  {
    aplica: slug => /^monitor-de-paciente-.*-biolight$/.test(slug),
    href_es: '/es/monitores-biolight-uci/',
    href_en: '/en/biolight-icu-monitors/',
    label_es: 'Monitores Biolight para UCI',
    label_en: 'Biolight ICU monitors',
  },
  {
    aplica: slug =>
      /^(?:mamografo|arco|sistema-de-rayos-x|sistema-radiografico|sistema-dr|dr-|rx-)/.test(slug),
    href_es: '/es/imagenologia/',
    href_en: '/en/imaging/',
    label_es: 'Equipos de imagenología: rayos X, mamografía y arco en C',
    label_en: 'Imaging equipment: X-ray, mammography and C-arm',
  },
];

export function enlaceCategoriaFicha(
  slug: string,
  locale: Locale
): Array<{ href: string; label: string }> {
  const categoria = CATEGORIAS.find(item => item.aplica(slug));
  if (!categoria) return [];
  return locale === 'es'
    ? [{ href: categoria.href_es, label: categoria.label_es }]
    : [{ href: categoria.href_en, label: categoria.label_en }];
}
