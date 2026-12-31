import type { InvimaLandingLocale } from '../i18n/invima-landings-rutas';
import { getInvimaLandingCopy, type InvimaLandingCopy } from './invima-landing-copy';
import { PT } from './invima-landing-copy-extra';
import { DE, JA, KO } from './invima-landing-copy-asia';

/** Copias ES/EN/PT/JA/DE/KO. La landing china no usa este resolutor. */
export function copyLandingInvima(locale: Exclude<InvimaLandingLocale, 'zh'>): InvimaLandingCopy {
  if (locale === 'pt') return PT;
  if (locale === 'ja') return JA;
  if (locale === 'de') return DE;
  if (locale === 'ko') return KO;
  return getInvimaLandingCopy(locale);
}
