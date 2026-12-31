/**
 * Slugs públicos del Centro de Conocimiento.
 * El CMS conserva el slug interno (a menudo en español). En inglés, tres
 * artículos y el tema INVIMA se publican con slug en inglés. El resto no cambia.
 */
type LocaleConocimiento = 'es' | 'en';

/** Slug interno del CMS → slug público en inglés. */
export const SLUG_ARTICULO_EN: Readonly<Record<string, string>> = {
  'registro-sanitario-invima-equipos-biomedicos': 'invima-registration-biomedical-equipment',
  'checklist-invima-compra-equipos-medicos': 'invima-checklist-buying-medical-equipment',
};

/** Slug interno del tema → slug público en inglés. */
export const SLUG_TEMA_EN: Readonly<Record<string, string>> = {
  'invima-regulacion': 'invima-regulation',
};

const ARTICULO_CMS_POR_PUBLICO_EN = new Map(
  Object.entries(SLUG_ARTICULO_EN).map(([cms, publico]) => [publico, cms])
);
const TEMA_CMS_POR_PUBLICO_EN = new Map(
  Object.entries(SLUG_TEMA_EN).map(([cms, publico]) => [publico, cms])
);

export function slugPublicoArticulo(locale: LocaleConocimiento, slugCms: string): string {
  if (locale !== 'en') return slugCms;
  return SLUG_ARTICULO_EN[slugCms] ?? slugCms;
}

export function slugCmsArticulo(locale: LocaleConocimiento, slugPublico: string): string {
  if (locale !== 'en') return slugPublico;
  return ARTICULO_CMS_POR_PUBLICO_EN.get(slugPublico) ?? slugPublico;
}

export function slugPublicoTema(locale: LocaleConocimiento, slugCms: string): string {
  if (locale !== 'en') return slugCms;
  return SLUG_TEMA_EN[slugCms] ?? slugCms;
}

export function slugCmsTema(locale: LocaleConocimiento, slugPublico: string): string {
  if (locale !== 'en') return slugPublico;
  return TEMA_CMS_POR_PUBLICO_EN.get(slugPublico) ?? slugPublico;
}

/** Reescribe enlaces internos EN que aún usan el slug antiguo. */
export function reescribirRutasConocimientoEn(texto: string): string {
  let out = texto;
  for (const [cms, publico] of Object.entries(SLUG_ARTICULO_EN)) {
    out = out.replaceAll(`/en/knowledge/${cms}`, `/en/knowledge/${publico}`);
  }
  for (const [cms, publico] of Object.entries(SLUG_TEMA_EN)) {
    out = out.replaceAll(`/en/knowledge/topic/${cms}`, `/en/knowledge/topic/${publico}`);
  }
  out = out.replaceAll(
    '/en/invima-registration-timelines-renewals',
    '/en/knowledge/invima-registration-renewal-modification'
  );
  return out;
}
