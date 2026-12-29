import { describe, expect, it } from 'vitest';
import {
  calcularCobroCotizacion,
  fiscalDesdeDesglose,
  itemsCheckoutExactos,
} from './cotizacion-cobro';
import type { ProductoIva } from './cotizacion-iva';
import type { CotizacionOfertaRow } from './cotizacion-oferta';

type Linea = Record<string, unknown>;

function oferta(productos: Linea[], extra: Partial<CotizacionOfertaRow> = {}): CotizacionOfertaRow {
  return {
    id: 'c1',
    condiciones: 'Pago anticipado',
    moneda: 'COP',
    mercado: 'CO',
    impuestos_incluidos: false,
    productos,
    ...extra,
  };
}
const linea = (extra: Linea = {}): Linea => ({
  slug: 'cama',
  nombre: 'Cama',
  cantidad: 1,
  precio_unitario: 1_000_000,
  moneda: 'COP',
  ...extra,
});
const sinFichas = new Map<string, ProductoIva>();

function cobroOk(row: CotizacionOfertaRow, productos = sinFichas) {
  const r = calcularCobroCotizacion(row, productos);
  if (!r.ok) throw new Error(r.code);
  return r;
}

describe('calcularCobroCotizacion', () => {
  it('oferta gravada: suma el IVA que muestra la oferta', () => {
    const r = cobroOk(oferta([linea({ cantidad: 2 })], { precio_total_ofertado: 2_380_000 }));
    expect(r).toMatchObject({ total: 2_380_000, moneda: 'COP', proveedor: 'wompi' });
    expect(r.desglose).toMatchObject({ base: 2_000_000, iva: 380_000 });
  });

  it('impuestos incluidos: cobra el precio digitado y no suma IVA otra vez', () => {
    const r = cobroOk(
      oferta([linea({ precio_unitario: 1_190_000 })], {
        impuestos_incluidos: true,
        precio_total_ofertado: 1_190_000,
      })
    );
    expect(r.total).toBe(1_190_000);
    expect(r.desglose).toMatchObject({ base: 1_000_000, iva: 190_000 });
  });

  it.each(['excluido', 'exento'])('línea %s: no cobra IVA', tratamiento_iva => {
    const r = cobroOk(oferta([linea({ tratamiento_iva })], { precio_total_ofertado: 1_000_000 }));
    expect(r.total).toBe(1_000_000);
    expect(r.desglose.iva).toBe(0);
  });

  it('usa la tarifa de la ficha cuando la línea no la fija', () => {
    const fichas = new Map<string, ProductoIva>([['cama', { excluido_iva: true }]]);
    expect(cobroOk(oferta([linea()], { precio_total_ofertado: 1_000_000 }), fichas).total).toBe(
      1_000_000
    );
  });

  it('líneas mixtas: cada una con su tarifa', () => {
    const r = cobroOk(
      oferta(
        [
          linea({ tratamiento_iva: '19' }),
          linea({ slug: 'silla', tratamiento_iva: '5' }),
          linea({ slug: 'gasa', tratamiento_iva: 'exento' }),
        ],
        { precio_total_ofertado: 3_240_000 }
      )
    );
    expect(r.desglose).toMatchObject({ base: 3_000_000, iva: 240_000, tasaUnica: null });
  });

  it('dos líneas del mismo producto conservan cada una su precio', () => {
    const r = cobroOk(
      oferta(
        [
          linea({ tratamiento_iva: 'exento', precio_unitario: 100 }),
          linea({ tratamiento_iva: 'exento', precio_unitario: 300 }),
        ],
        { precio_total_ofertado: 400 }
      )
    );
    expect(r.total).toBe(400);
  });

  it('venta internacional en USD: Stripe y el total de la oferta, con centavos', () => {
    const r = cobroOk(
      oferta(
        [linea({ moneda: 'USD', precio_unitario: 33.33, cantidad: 3, tratamiento_iva: 'exento' })],
        { moneda: 'USD', mercado: 'INTL', precio_total_ofertado: 99.99 }
      )
    );
    expect(r).toMatchObject({
      total: 99.99,
      moneda: 'USD',
      mercado: 'INTL',
      proveedor: 'stripe',
    });
  });

  it('COP con decimales: conserva los centavos que ya calcula la oferta', () => {
    const r = cobroOk(
      oferta([linea({ precio_unitario: 333.33, cantidad: 3 })], { precio_total_ofertado: 1189.99 })
    );
    expect(r.total).toBe(1189.99);
  });

  it('se niega si el total recalculado no es el que se envió al cliente', () => {
    const r = calcularCobroCotizacion(
      oferta([linea()], { precio_total_ofertado: 1_000_000 }),
      sinFichas
    );
    expect(r).toMatchObject({ ok: false, code: 'OFERTA_TOTAL_NO_COINCIDE' });
    if (!r.ok) expect(r.message).toMatch(/asesor/i);
  });

  it.each([null, 0, 'x'])('se niega si la oferta no guarda su total: %s', total => {
    expect(
      calcularCobroCotizacion(oferta([linea()], { precio_total_ofertado: total }), sinFichas)
    ).toMatchObject({ ok: false, code: 'OFERTA_SIN_TOTAL' });
  });

  it('se niega si el total ni siquiera viene en la fila', () => {
    expect(calcularCobroCotizacion(oferta([linea()]), sinFichas)).toMatchObject({
      ok: false,
      code: 'OFERTA_SIN_TOTAL',
    });
  });

  it('se niega con monedas mezcladas, distintas de la cabecera o desconocidas', () => {
    for (const row of [
      oferta([linea(), linea({ moneda: 'USD' })], { precio_total_ofertado: 1 }),
      oferta([linea()], { moneda: 'USD', precio_total_ofertado: 1 }),
      oferta([linea({ moneda: 'EUR' })], { moneda: 'EUR', precio_total_ofertado: 1 }),
    ]) {
      expect(calcularCobroCotizacion(row, sinFichas)).toMatchObject({
        ok: false,
        code: 'OFERTA_MONEDA_AMBIGUA',
      });
    }
  });

  it('se niega sin líneas, sin precio o sin condiciones', () => {
    expect(calcularCobroCotizacion(oferta([]), sinFichas).ok).toBe(false);
    expect(calcularCobroCotizacion(oferta([linea({ precio_unitario: 0 })]), sinFichas).ok).toBe(
      false
    );
    expect(calcularCobroCotizacion(oferta([linea()], { condiciones: '' }), sinFichas).ok).toBe(
      false
    );
  });

  it('con un precio por validar solo sigue si quien llama lo permite', () => {
    const row = oferta(
      [
        linea({ tratamiento_iva: 'exento' }),
        linea({ slug: 'x', precio_unitario: 0, precio_pendiente_validar: true }),
      ],
      { precio_total_ofertado: 1_000_000 }
    );
    expect(calcularCobroCotizacion(row, sinFichas)).toMatchObject({
      ok: false,
      code: 'OFERTA_CON_PRECIOS_PENDIENTES',
    });
    expect(
      calcularCobroCotizacion(row, sinFichas, { permitirPreciosPendientes: true })
    ).toMatchObject({ ok: true, total: 1_000_000 });
  });
});

describe('importes derivados', () => {
  const row = oferta(
    [
      linea({ cantidad: 3, precio_unitario: 333.33 }),
      linea({ slug: 'gasa', nombre: 'Gasa', tratamiento_iva: 'exento', precio_unitario: 50.5 }),
    ],
    { precio_total_ofertado: 1240.49 }
  );

  it('los ítems del checkout suman exactamente el total, en centavos', () => {
    const cobro = cobroOk(row);
    const items = itemsCheckoutExactos(cobro);
    const centavos = items.reduce(
      (acc, i) => acc + Math.round(i.precio_unitario * 100) * i.cantidad,
      0
    );
    expect(centavos).toBe(Math.round(cobro.total * 100));
    expect(items[0]?.nombre).toBe('Cama × 3');
  });

  it('el resumen fiscal repite base, IVA y total de la oferta, sin retenciones', () => {
    const cobro = cobroOk(row);
    const fiscal = fiscalDesdeDesglose(cobro, new Map([['cama', { id: 'p1', dian_codigo: 'D1' }]]));
    expect(fiscal).toMatchObject({
      total: cobro.total,
      impuesto_total: cobro.desglose.iva,
      base_gravable: cobro.desglose.base,
      envio_total: 0,
      retencion_total: 0,
    });
    expect(fiscal.lineas[0]).toMatchObject({
      producto_id: 'p1',
      dian_codigo: 'D1',
      tarifa_iva_pct: 19,
      base_neta: 999.99,
    });
    expect(fiscal.lineas[1]).toMatchObject({ tarifa_iva_pct: 0, iva: 0, total_linea: 50.5 });
  });
});
