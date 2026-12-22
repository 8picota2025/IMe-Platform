/**
 * ¿Se puede cobrar una oferta con líneas de precio pendiente? Se cobraría solo lo
 * que ya tiene precio. Única fuente para todos los caminos de cobro.
 *
 * - `solo_enlace`: sí desde el enlace de formalizar (Wompi o transferencia) y al
 *   convertir en el CMS; no desde el carrito. Es el comportamiento histórico.
 * - `nunca`: ningún camino cobra hasta que todas las líneas tengan precio.
 *
 * Decisión del propietario (2026-12-22): se mantiene `solo_enlace`. Las líneas
 * pendientes no bloquean el pago; se cotizan después, en otra cotización.
 */
export type PoliticaPreciosPendientes = 'solo_enlace' | 'nunca';
export const POLITICA_PRECIOS_PENDIENTES: PoliticaPreciosPendientes = 'solo_enlace';

export function admitePreciosPendientes(
  via: 'enlace' | 'carrito',
  politica: PoliticaPreciosPendientes = POLITICA_PRECIOS_PENDIENTES
): boolean {
  return politica === 'solo_enlace' && via === 'enlace';
}
