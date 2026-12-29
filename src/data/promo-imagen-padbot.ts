/**
 * Mención comercial ambigua para proyectos de imagen.
 * No nombra un modelo ni promete que entren dos robots.
 */
import type { Locale } from '../i18n/utils';

export const PROMO_IMAGEN_PADBOT_ES =
  'Con la compra de un equipo de imagen de última generación se puede incluir un robot PadBot, según el alcance del pedido.';

export const PROMO_IMAGEN_PADBOT_EN =
  'With the purchase of a latest-generation imaging system, a PadBot robot may be included, depending on the scope of the order.';

export function textoPromoImagenPadbot(locale: Locale): string {
  return locale === 'en' ? PROMO_IMAGEN_PADBOT_EN : PROMO_IMAGEN_PADBOT_ES;
}
