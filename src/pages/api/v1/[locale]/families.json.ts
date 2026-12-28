import type { APIRoute } from 'astro';
import type { Locale } from '../../../../i18n/utils';
import { respuestaFamilias, respuestaJson } from '../../../../lib/api-publica';
import { buildCatalogoIndex } from '../../../../lib/catalogo';
import { getFamilias } from '../../../../lib/datos';

export const prerender = true;

export const getStaticPaths = () => [{ params: { locale: 'es' } }, { params: { locale: 'en' } }];

export const GET: APIRoute = async ({ params }) => {
  const locale = params['locale'] as Locale;
  const [familias, items] = await Promise.all([getFamilias(locale), buildCatalogoIndex(locale)]);
  return respuestaJson(respuestaFamilias(familias, items, locale));
};
