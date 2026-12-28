import type { APIRoute } from 'astro';
import type { Locale } from '../../../../i18n/utils';
import { respuestaJson, respuestaProductos } from '../../../../lib/api-publica';
import { buildCatalogoIndex } from '../../../../lib/catalogo';

export const prerender = true;

export const getStaticPaths = () => [{ params: { locale: 'es' } }, { params: { locale: 'en' } }];

export const GET: APIRoute = async ({ params }) => {
  const locale = params['locale'] as Locale;
  return respuestaJson(respuestaProductos(await buildCatalogoIndex(locale), locale));
};
