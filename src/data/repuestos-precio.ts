/**
 * Precio público de repuestos. Una sola constante para la TRM y el factor.
 * PVP (COP, IVA incluido) = precio de fábrica USD × factor × TRM × IVA,
 * redondeado hacia arriba al millar. El USD no se publica en la ficha.
 */
import tabla from './repuestos-precios.json';

export const REPUESTO_PRECIO_PUBLICO = {
  trmCopPorUsd: 3486.37,
  factorMargen: 1.55,
  iva: 1.19,
} as const;

export const TEXTO_PLAZO_REPUESTO = 'Plazo de entrega sujeto a disponibilidad tras el pedido';
/** Lo que se ve en un repuesto sin precio, igual que en el resto del catálogo. */
export const TEXTO_COTIZACION_REPUESTO = 'Bajo pedido';

export interface FilaPrecioRepuesto {
  codigo: string;
  precioUsd: number | null;
  pvpCop: number | null;
}

export function pvpRepuestoCop(precioUsd: number): number {
  const usdCents = Math.round(precioUsd * 100);
  const factorCents = Math.round(REPUESTO_PRECIO_PUBLICO.factorMargen * 100);
  const trmCents = Math.round(REPUESTO_PRECIO_PUBLICO.trmCopPorUsd * 100);
  const ivaCents = Math.round(REPUESTO_PRECIO_PUBLICO.iva * 100);
  const numerador = BigInt(usdCents) * BigInt(factorCents) * BigInt(trmCents) * BigInt(ivaCents);
  const denominador = 100n * 100n * 100n * 100n;
  const paso = denominador * 1000n;
  const miles = (numerador + paso - 1n) / paso;
  return Number(miles * 1000n);
}

export function tablaPreciosRepuesto(): FilaPrecioRepuesto[] {
  return tabla.items as FilaPrecioRepuesto[];
}

const POR_CODIGO = new Map(tablaPreciosRepuesto().map(fila => [fila.codigo, fila]));

export function precioCopDe(codigo: string): number | null {
  const fila = POR_CODIGO.get(codigo);
  if (!fila) throw new Error(`Sin fila de precio para ${codigo}`);
  return fila.pvpCop;
}
