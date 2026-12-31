/**
 * Rutas del grupo de landings comerciales INVIMA para fabricantes.
 * x-default de ESTE grupo apunta a inglés. El resto del sitio sigue con x-default en español.
 */

export const INVIMA_LANDING_LOCALES = ['es', 'en', 'zh', 'pt', 'ja', 'de', 'ko'] as const;
export type InvimaLandingLocale = (typeof INVIMA_LANDING_LOCALES)[number];

export const INVIMA_LANDING_PATHS: Record<InvimaLandingLocale, string> = {
  es: '/es/registro-sanitario-invima-fabricantes/',
  en: '/en/medical-device-registration-colombia/',
  zh: '/zh/invima-zhuce-zhizaoshang/',
  pt: '/pt/registro-sanitario-invima-fabricantes/',
  ja: '/ja/invima-touroku-colombia/',
  de: '/de/invima-registrierung-medizinprodukte/',
  ko: '/ko/invima-deungrok-colombia/',
};

export const INVIMA_LANDING_HREFLANG: Record<InvimaLandingLocale, string> = {
  es: 'es',
  en: 'en',
  zh: 'zh-Hans',
  pt: 'pt-BR',
  ja: 'ja',
  de: 'de',
  ko: 'ko',
};

export const INVIMA_LANDING_HTML_LANG: Record<InvimaLandingLocale, string> = {
  es: 'es',
  en: 'en',
  zh: 'zh-Hans',
  pt: 'pt-BR',
  ja: 'ja',
  de: 'de',
  ko: 'ko',
};

const SITE = 'https://i-me.com.co';

const PATH_SET = new Set(Object.values(INVIMA_LANDING_PATHS));

export function esRutaLandingInvima(path: string): boolean {
  const normalized = path.endsWith('/') ? path : `${path}/`;
  const withSlash = normalized.startsWith('/') ? normalized : `/${normalized}`;
  return PATH_SET.has(withSlash);
}

export function localeDeLandingInvima(path: string): InvimaLandingLocale | null {
  const normalized = (path.endsWith('/') ? path : `${path}/`).replace(/\/?$/, '/');
  const withSlash = normalized.startsWith('/') ? normalized : `/${normalized}`;
  for (const locale of INVIMA_LANDING_LOCALES) {
    if (INVIMA_LANDING_PATHS[locale] === withSlash) return locale;
  }
  return null;
}

export interface AlternateLanding {
  locale: InvimaLandingLocale | 'x-default';
  hreflang: string;
  href: string;
}

/** Alternas recíprocas del grupo. Incluye es-CO además de es. x-default = inglés. */
export function alternatesLandingInvima(): AlternateLanding[] {
  const es = `${SITE}${INVIMA_LANDING_PATHS.es}`;
  const links: AlternateLanding[] = [
    { locale: 'es', hreflang: 'es', href: es },
    { locale: 'es', hreflang: 'es-CO', href: es },
  ];
  for (const locale of INVIMA_LANDING_LOCALES) {
    if (locale === 'es') continue;
    links.push({
      locale,
      hreflang: INVIMA_LANDING_HREFLANG[locale],
      href: `${SITE}${INVIMA_LANDING_PATHS[locale]}`,
    });
  }
  links.push({
    locale: 'x-default',
    hreflang: 'x-default',
    href: `${SITE}${INVIMA_LANDING_PATHS.en}`,
  });
  return links;
}

export const INVIMA_LANDING_NAV: Record<InvimaLandingLocale, string> = {
  es: 'Español',
  en: 'English',
  zh: '中文',
  pt: 'Português',
  ja: '日本語',
  de: 'Deutsch',
  ko: '한국어',
};
