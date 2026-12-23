/**
 * Importe que se cobra por una cotización enviada.
 *
 * REGLA: se cobra exactamente el total y el IVA que el cliente vio en la oferta.
 * El cálculo es el mismo del PDF y del correo (`desgloseCotizacion`) y se
 * contrasta con `precio_total_ofertado`, que se guarda al enviarla. Si no
 * coinciden (p. ej. cambió la tarifa de la ficha después del envío) no se
 * adivina cuál vale: se rechaza y se remite al asesor.
 */
import { desgloseCotizacion, type DesgloseCotizacion, type ProductoIva } from './cotizacion-iva.ts';
import {
  ofertaCompleta,
  parseLineasOferta,
  type CotizacionLineaOferta,
  type CotizacionOfertaRow,
} from './cotizacion-oferta.ts';
import type { FiscalSummary } from './fiscal.ts';

export type MonedaCobro = 'COP' | 'USD';
export type ProveedorCobro = 'wompi' | 'stripe';

export interface CobroCotizacion {
  ok: true;
  /** Solo las que se cobran; `desglose.lineas` va en el mismo orden. */
  lineas: CotizacionLineaOferta[];
  /** Con precio pendiente: no se cobran, despachan ni facturan con este pago. */
  noIncluidas: CotizacionLineaOferta[];
  desglose: DesgloseCotizacion;
  total: number;
  moneda: MonedaCobro;
  mercado: 'CO' | 'INTL';
  proveedor: ProveedorCobro;
}

export interface CobroRechazado {
  ok: false;
  code: string;
  message: string;
  /** Solo con OFERTA_TOTAL_NO_COINCIDE. */
  totales?: { acordado: number; calculado: number };
}

const CONTACTA = 'Contacta a tu asesor comercial para recibir una cotizacion actualizada.';

/** Un centavo, más el error de coma flotante. */
const TOLERANCIA = 0.01 + 1e-6;

function rechazo(code: string, motivo: string): CobroRechazado {
  return { ok: false, code, message: `${motivo} ${CONTACTA}` };
}

function monedaUnica(row: CotizacionOfertaRow, lineas: CotizacionLineaOferta[]) {
  const codigos = new Set(lineas.map(l => l.moneda.trim().toUpperCase()));
  const cabecera = String(row.moneda ?? '')
    .trim()
    .toUpperCase();
  if (cabecera) codigos.add(cabecera);
  const [codigo] = [...codigos];
  return codigos.size === 1 && (codigo === 'COP' || codigo === 'USD') ? codigo : null;
}

export function separarLineasPendientes(lineas: CotizacionLineaOferta[]) {
  return {
    conPrecio: lineas.filter(l => !l.precio_pendiente_validar),
    noIncluidas: lineas.filter(l => l.precio_pendiente_validar),
  };
}

/** Para `pedidos.metadata`: lo ofertado que este pago no cubre. */
export function registroNoIncluidas(noIncluidas: CotizacionLineaOferta[]) {
  if (noIncluidas.length === 0) return {};
  return {
    lineas_no_incluidas: noIncluidas.map(({ slug, nombre, cantidad }) => ({
      slug,
      nombre,
      cantidad,
    })),
  };
}

export function calcularCobroCotizacion(
  row: CotizacionOfertaRow,
  productos: Map<string, ProductoIva>,
  opts: { permitirPreciosPendientes?: boolean } = {}
): CobroCotizacion | CobroRechazado {
  const todas = parseLineasOferta(row.productos);
  const completa = ofertaCompleta(todas, row.condiciones);
  if (!completa.ok && completa.error !== 'OFERTA_MONEDA_MIXTA') {
    return rechazo(completa.error, 'La oferta esta incompleta.');
  }
  const moneda = monedaUnica(row, todas);
  if (!moneda) return rechazo('OFERTA_MONEDA_AMBIGUA', 'La moneda de la oferta no es clara.');
  const { conPrecio: lineas, noIncluidas } = separarLineasPendientes(todas);
  if (!opts.permitirPreciosPendientes && noIncluidas.length > 0) {
    return rechazo('OFERTA_CON_PRECIOS_PENDIENTES', 'La oferta tiene precios por validar.');
  }

  const desglose = desgloseCotizacion(lineas, {
    impuestosIncluidos: row.impuestos_incluidos === true,
    moneda,
    productos,
  });
  if (!(desglose.total > 0)) {
    return rechazo('TOTAL_INVALIDO', 'La oferta no tiene un total a pagar.');
  }
  const acordado = Number(row.precio_total_ofertado);
  if (!Number.isFinite(acordado) || acordado <= 0) {
    return rechazo('OFERTA_SIN_TOTAL', 'La oferta no tiene registrado su total.');
  }
  if (Math.abs(acordado - desglose.total) > TOLERANCIA) {
    return {
      ...rechazo('OFERTA_TOTAL_NO_COINCIDE', 'El total de la oferta cambio desde su envio.'),
      totales: { acordado, calculado: desglose.total },
    };
  }

  return {
    ok: true,
    lineas,
    noIncluidas,
    desglose,
    total: desglose.total,
    moneda,
    mercado: row.mercado === 'INTL' ? 'INTL' : 'CO',
    proveedor: moneda === 'COP' ? 'wompi' : 'stripe',
  };
}

export interface ItemCheckoutExacto {
  slug: string;
  nombre: string;
  cantidad: number;
  precio_unitario: number;
}

/**
 * Stripe cobra la suma de sus ítems, no un total aparte. Cada línea va como una
 * unidad con su total (IVA incluido) para que la suma dé el importe acordado.
 */
export function itemsCheckoutExactos(
  cobro: Pick<CobroCotizacion, 'lineas' | 'desglose'>
): ItemCheckoutExacto[] {
  return cobro.lineas.flatMap((linea, i) => {
    const total = cobro.desglose.lineas[i]?.total ?? 0;
    if (!(total > 0)) return [];
    return [
      {
        slug: linea.slug,
        nombre: linea.cantidad > 1 ? `${linea.nombre} × ${linea.cantidad}` : linea.nombre,
        cantidad: 1,
        precio_unitario: total,
      },
    ];
  });
}

/**
 * Resumen fiscal con los importes de la oferta, línea a línea. No aplica
 * retenciones: las practica el comprador al pagar y no cambian el precio acordado.
 */
export function fiscalDesdeDesglose(
  cobro: Pick<CobroCotizacion, 'lineas' | 'desglose' | 'total'>,
  productos: Map<string, { id?: string | null; dian_codigo?: string | null }>
): FiscalSummary {
  const lineas = cobro.lineas.flatMap((linea, i) => {
    const d = cobro.desglose.lineas[i];
    if (!d || !(d.total > 0)) return [];
    const producto = productos.get(linea.slug);
    return [
      {
        producto_id: producto?.id ?? undefined,
        slug: linea.slug || undefined,
        nombre: linea.nombre,
        cantidad: linea.cantidad,
        precio_unitario: d.base / linea.cantidad,
        base_bruta: d.base,
        descuento_asignado: 0,
        base_neta: d.base,
        tarifa_iva_pct: d.tasaPct,
        iva: d.iva,
        retencion_fuente: 0,
        retencion_iva: 0,
        retencion_ica: 0,
        total_linea: d.total,
        dian_codigo: producto?.dian_codigo ?? null,
      },
    ];
  });
  return {
    subtotal: cobro.desglose.base,
    descuento_total: 0,
    base_gravable: cobro.desglose.base,
    impuesto_total: cobro.desglose.iva,
    retencion_total: 0,
    retencion_fuente_total: 0,
    retencion_iva_total: 0,
    retencion_ica_total: 0,
    envio_total: 0,
    total: cobro.total,
    lineas,
  };
}

/** El mismo rechazo, dicho a quien puede arreglarlo desde el CMS. */
export function mensajeRechazoParaAsesor(r: CobroRechazado, moneda: string): string {
  if (r.totales) {
    return `El cliente recibio un total de ${r.totales.acordado} ${moneda}, pero hoy la oferta suma ${r.totales.calculado} ${moneda} (suele ser un cambio de IVA en el producto). Revisa precios e IVA de cada linea, guarda o crea una revision, y reenvia la cotizacion antes de convertirla.`;
  }
  if (r.code === 'OFERTA_CON_PRECIOS_PENDIENTES') {
    return 'Hay lineas con precio pendiente. Asigna los precios y reenvia la cotizacion antes de convertirla.';
  }
  if (r.code === 'OFERTA_MONEDA_AMBIGUA') {
    return 'Las lineas y la cotizacion no tienen la misma moneda (COP o USD). Unificala y reenvia.';
  }
  return 'Completa precios y condiciones, guarda y envia la cotizacion antes de convertirla.';
}
