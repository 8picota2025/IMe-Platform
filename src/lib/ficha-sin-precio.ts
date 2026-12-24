/**
 * Lámparas cielíticas / cialíticas: la web no muestra precio ni lo menciona
 * («Precio bajo cotización» incluido). Vale para ficha, tarjeta, vista rápida y buscador.
 */
const SLUG_SIN_PRECIO = /^lampara-(?:cielitica|cialitica)-/;

export function fichaSinMencionPrecio(slug: string | null | undefined): boolean {
  return SLUG_SIN_PRECIO.test(slug ?? '');
}
