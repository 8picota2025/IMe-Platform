import { describe, expect, it } from 'vitest';
import { totalPagarCotizacion } from './cotizacion-iva';
import { parseLineasOferta } from './cotizacion-oferta';
import { formatMoneda, resolvePrecioPublico } from './format';
import {
  avisosPreciosEquipo,
  avisosPreciosCliente,
  formatTotalCotizacion,
  normalizarMonedaCotizacion,
  prefijoSinIva,
  regimenImpuestos,
  valorarLineas,
  type ListaPrecioB2b,
  type ProductoPrecio,
  type RegimenImpuestos,
} from './precios-cotizacion';

const producto = (cambios: Partial<ProductoPrecio> = {}): ProductoPrecio => ({
  id: 'p1',
  moneda: 'COP',
  precio_regular: 100_000,
  precio_oferta: null,
  oferta_inicio: null,
  oferta_fin: null,
  ...cambios,
});
const linea = { slug: 'a', nombre: 'Cama', cantidad: 2, precio_unitario: 1 as unknown };
const lista = (descuentoPct: number, precios: Array<[string, number]> = []): ListaPrecioB2b => ({
  descuentoPct,
  precios: new Map(precios),
});
function valorar(
  cambios: Partial<ProductoPrecio> = {},
  opciones: {
    lista?: ListaPrecioB2b;
    regimen?: RegimenImpuestos;
    segundo?: Partial<ProductoPrecio>;
    cantidad?: number;
  } = {}
) {
  const pedido = { ...linea, cantidad: opciones.cantidad ?? 2 };
  const catalogo = new Map([['a', producto(cambios)]]);
  if (opciones.segundo) catalogo.set('b', producto({ id: 'p2', ...opciones.segundo }));
  return valorarLineas(opciones.segundo ? [pedido, { ...pedido, slug: 'b' }] : [pedido], {
    catalogo,
    lista: opciones.lista ?? null,
    moneda: 'COP',
    regimen: opciones.regimen ?? 'colombia',
  });
}
const sinTabla = (moneda = 'COP') =>
  valorarLineas([linea], { catalogo: null, lista: null, moneda, regimen: 'colombia' });

describe('valorarLineas', () => {
  it('guarda el neto con su tratamiento y muestra el importe con IVA', () => {
    const r = valorar();
    expect(r.lineas[0]).toMatchObject({
      precio_unitario: 100_000,
      subtotal: 200_000,
      tratamiento_iva: '19',
    });
    expect(r.lineasCorreo[0]).toMatchObject({ precio_unitario: 119_000, subtotal: 238_000 });
    expect(r).toMatchObject({ total: 238_000, moneda: 'COP', pendientes: 0 });
  });

  it('coincide con el precio que publica la web, también con oferta', () => {
    for (const fila of [
      { precio_regular: 100_000.4 },
      { precio_oferta: '80001' },
      { precio_oferta: 80_000, oferta_fin: '2020-01-01T00:00:00Z' },
      { precio_oferta: 80_000, oferta_inicio: '2999-01-01T00:00:00Z' },
      { precio_oferta: 0 },
    ]) {
      const unitario = valorar(fila).lineasCorreo[0]?.precio_unitario ?? 0;
      expect(Math.round(unitario)).toBe(resolvePrecioPublico(producto(fila)));
    }
  });

  it('IVA según el producto y sin IVA fuera de Colombia', () => {
    const casos: Array<[Partial<ProductoPrecio>, RegimenImpuestos, string, number]> = [
      [{ excluido_iva: true }, 'colombia', 'excluido', 200_000],
      [{ tarifa_iva_pct: 0 }, 'colombia', 'excluido', 200_000],
      [{ tarifa_iva_pct: '5' }, 'referencia', '5', 210_000],
      [{ tarifa_iva_pct: null }, 'referencia', '19', 238_000],
      [{ tarifa_iva_pct: 19 }, 'sin_impuestos', 'excluido', 200_000],
    ];
    for (const [fila, regimen, tratamiento_iva, total] of casos) {
      const r = valorar(fila, { regimen });
      expect(r.lineas[0]?.tratamiento_iva).toBe(tratamiento_iva);
      expect(r.total).toBe(total);
    }
  });

  it('un producto en otra moneda no lleva IVA colombiano, como en el checkout', () => {
    expect(valorar({ moneda: 'USD', precio_regular: 10.55 })).toMatchObject({
      total: 21.1,
      moneda: 'USD',
      sinImpuestos: true,
    });
  });

  it('/comercial suma lo mismo que el correo', () => {
    for (const regimen of ['colombia', 'referencia', 'sin_impuestos'] as const) {
      const r = valorar(
        { precio_regular: 99_999 },
        { regimen, segundo: { tarifa_iva_pct: 5 }, lista: lista(7), cantidad: 7 }
      );
      const oferta = parseLineasOferta(JSON.parse(JSON.stringify(r.lineas)));
      expect(totalPagarCotizacion(oferta, { impuestosIncluidos: false, moneda: r.moneda })).toBe(
        r.total
      );
    }
  });

  it('lista B2B: descuento sobre la base y precio propio con prioridad', () => {
    expect(valorar({}, { lista: lista(20) }).total).toBe(190_400);
    expect(valorar({}, { lista: lista(20, [['p1', 50_000]]) }).total).toBe(119_000);
    const sinPublico = { precio_regular: 0 };
    expect(valorar(sinPublico, { lista: lista(0, [['p1', 50_000]]) }).total).toBe(119_000);
    expect(valorar(sinPublico, { lista: lista(20) }).total).toBeNull();
  });

  it('pesos enteros en la solicitud: el editor no admite decimales en COP', () => {
    expect(valorar({ precio_regular: 99_999 }, { lista: lista(7) }).lineas[0]).toMatchObject({
      precio_unitario: 92_999,
    });
  });

  it('sin precio queda pendiente y fuera del total', () => {
    for (const precio_regular of [null, 0, 'x', -5]) {
      const r = valorar({}, { segundo: { precio_regular } });
      expect(r.lineas[1]).toMatchObject({ precio_unitario: null, subtotal: null });
      expect(r.lineasCorreo[1]).toMatchObject({ precio_unitario: null, por_validar: true });
      expect(r).toMatchObject({ total: 238_000, pendientes: 1 });
    }
  });

  it('sin tabla de precios todo queda por validar', () => {
    expect(sinTabla('USD')).toMatchObject({ total: null, moneda: 'USD', pendientes: 1 });
  });

  it('no suma monedas distintas', () => {
    expect(valorar({}, { segundo: { moneda: 'USD' } }).total).toBeNull();
  });
});

it('régimen de impuestos según mercado, país y moneda', () => {
  const casos: Array<[Parameters<typeof regimenImpuestos>[0], RegimenImpuestos]> = [
    [{ mercado: 'CO' }, 'colombia'],
    [{ mercado: 'co', pais: '1' }, 'colombia'],
    [{ mercado: 'INTL', pais: '57' }, 'sin_impuestos'],
    [{}, 'referencia'],
    [{ mercado: '', pais: '+57' }, 'referencia'],
    [{ pais: 'CO' }, 'referencia'],
    [{ pais: '52' }, 'sin_impuestos'],
    [{ mercado: 'CO', moneda: 'usd' }, 'sin_impuestos'],
    [{ mercado: 5, pais: null, moneda: {} }, 'referencia'],
  ];
  for (const [entrada, esperado] of casos) expect(regimenImpuestos(entrada)).toBe(esperado);
});

it('prefijo que deja la solicitud sin IVA, sólo si nada más lo decide', () => {
  expect(prefijoSinIva({ pais: '52' })).toBe('+52');
  expect(prefijoSinIva({ pais: '+1', moneda: 'COP' })).toBe('+1');
  for (const entrada of [
    {},
    { pais: '57' },
    { pais: '52', mercado: 'INTL' },
    { pais: '52', mercado: 'CO' },
    { pais: '52', moneda: 'USD' },
  ]) {
    expect(prefijoSinIva(entrada)).toBeNull();
  }
});

it('normaliza la moneda recibida', () => {
  expect(['usd', ' COP ', 'a.test', '', 5, null].map(normalizarMonedaCotizacion)).toEqual([
    'USD',
    'COP',
    'COP',
    'COP',
    'COP',
    'COP',
  ]);
});

it('formatea el total por idioma', () => {
  expect(formatTotalCotizacion(null, 'COP', 'es')).toBe('Por validar');
  expect(formatTotalCotizacion(null, 'COP', 'en')).toBe('To be validated');
  expect(formatTotalCotizacion(238_000, 'COP', 'es')).toBe('238.000');
  expect(formatTotalCotizacion(238_000, 'COP', 'en')).toBe('238,000');
  expect(formatTotalCotizacion(21.1, 'USD', 'en')).toBe('21.1');
});

describe('avisos', () => {
  const mixto = valorar({}, { segundo: { precio_regular: null } });

  it('al cliente: total sin lo pendiente y base de los impuestos', () => {
    const total = formatMoneda(238_000);
    expect(avisosPreciosCliente(mixto, 'es', false)).toEqual([
      `Total orientativo sin los productos por validar: ${total}`,
    ]);
    expect(avisosPreciosCliente(mixto, 'en', false)[0]).toContain('excluding products');
    expect(avisosPreciosCliente(valorar(), 'es', false)).toEqual([]);
    expect(avisosPreciosCliente(valorar(), 'es', true)).toEqual([`Total orientativo: ${total}`]);
    expect(avisosPreciosCliente(valorar({}, { regimen: 'referencia' }), 'es', false)).toEqual([
      'Precio de referencia para Colombia; los impuestos dependen del producto y del destino.',
    ]);
    expect(avisosPreciosCliente(valorar({}, { regimen: 'sin_impuestos' }), 'en', false)).toEqual([
      'Prices exclude taxes: VAT and other taxes are not included.',
    ]);
    expect(avisosPreciosCliente(sinTabla(), 'es', true)).toEqual([]);
  });

  it('al equipo: diferencias con la web, sin confundirlas con el acuerdo B2B', () => {
    const avisos = (precio_unitario: unknown, l?: ListaPrecioB2b) =>
      avisosPreciosEquipo([{ precio_unitario }], valorar({}, l ? { lista: l } : {}), {
        b2b: l ? 'aplicado' : 'ninguno',
        fallo: false,
        prefijo: null,
      });
    expect(avisos(119_000)).toEqual([]);
    expect(avisos(undefined)).toEqual([]);
    expect(avisos(1)[0]).toContain('Cama');
    expect(avisos(119_000, lista(20))).toEqual(['Precios del acuerdo B2B del cliente.']);
  });
});
