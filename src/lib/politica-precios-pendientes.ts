/**
 * ¿Se puede cobrar una oferta con líneas de precio pendiente? Se cobraría solo lo
 * que ya tiene precio. Única fuente para todos los caminos de cobro: enlace,
 * transferencia, carrito con cotización y conversión en el CMS.
 *
 * - `permitir`: se cobra lo que tiene precio y el resto se anota en el pedido.
 * - `nunca`: ningún camino cobra hasta que todas las líneas tengan precio.
 *
 * Decisión del propietario (2026-12-22): no bloquear el pago; las líneas
 * pendientes se envían en una cotización posterior.
 */
export type PoliticaPreciosPendientes = 'permitir' | 'nunca';
export const POLITICA_PRECIOS_PENDIENTES: PoliticaPreciosPendientes = 'permitir';

export function admitePreciosPendientes(
  politica: PoliticaPreciosPendientes = POLITICA_PRECIOS_PENDIENTES
): boolean {
  return politica === 'permitir';
}
