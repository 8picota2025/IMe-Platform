import { describe, expect, it } from 'vitest';
import { formatMoneda, resolvePrecioPublico } from './format';
import {
  avisosPreciosEquipo,
  avisoPreciosCliente,
  formatTotalCotizacion,
  normalizarMonedaCotizacion,
  valorarLineas,
  type ListaPrecioB2b,
  type ProductoPrecio,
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
const catalogo = (cambios: Partial<ProductoPrecio> = {}) => new Map([['a', producto(cambios)]]);
const linea = { slug: 'a', nombre: 'Cama', cantidad: 2, precio_unitario: 1, subtotal: 2 };
const lista = (descuentoPct: number, precios: Array<[string, number]> = []): ListaPrecioB2b => ({
  descuentoPct,
  precios: new Map(precios),
});

describe('valorarLineas', () => {
  it('ignora los importes recibidos y usa el precio de catálogo con IVA', () => {
    const r = valorarLineas([linea], catalogo(), null, 'COP');
    expect(r.lineas[0]).toMatchObject({ precio_unitario: 119_000, subtotal: 238_000 });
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
      const r = valorarLineas([linea], catalogo(fila), null, 'COP');
      expect(r.lineas[0]?.precio_unitario).toBe(resolvePrecioPublico(producto(fila)));
    }
  });

  it('lista B2B: descuento sobre la base y precio propio con prioridad', () => {
    expect(valorarLineas([linea], catalogo(), lista(20), 'COP').total).toBe(190_400);
    expect(valorarLineas([linea], catalogo(), lista(20, [['p1', 50_000]]), 'COP').total).toBe(
      119_000
    );
    const sinPublico = catalogo({ precio_regular: 0 });
    expect(valorarLineas([linea], sinPublico, lista(0, [['p1', 50_000]]), 'COP').total).toBe(
      119_000
    );
    expect(valorarLineas([linea], sinPublico, lista(20), 'COP').total).toBeNull();
  });

  it('sin precio queda pendiente y fuera del total', () => {
    for (const precio_regular of [null, 0, 'x', -5]) {
      const r = valorarLineas(
        [linea, { ...linea, slug: 'b' }],
        new Map([
          ['a', producto()],
          ['b', producto({ id: 'p2', precio_regular })],
        ]),
        null,
        'COP'
      );
      expect(r.lineas[1]).toMatchObject({ precio_unitario: null, subtotal: null });
      expect(r).toMatchObject({ total: 238_000, pendientes: 1 });
    }
  });

  it('sin tabla de precios todo queda por validar', () => {
    const r = valorarLineas([linea], null, null, 'USD');
    expect(r).toMatchObject({ total: null, moneda: 'USD', pendientes: 1 });
  });

  it('no suma monedas distintas', () => {
    const r = valorarLineas(
      [linea, { ...linea, slug: 'b' }],
      new Map([
        ['a', producto()],
        ['b', producto({ id: 'p2', moneda: 'USD' })],
      ]),
      null,
      'COP'
    );
    expect(r.total).toBeNull();
  });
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
  expect(formatTotalCotizacion(null, 'es')).toBe('Por validar');
  expect(formatTotalCotizacion(null, 'en')).toBe('To be validated');
  expect(formatTotalCotizacion(238_000, 'es')).toBe('238.000');
  expect(formatTotalCotizacion(238_000, 'en')).toBe('238,000');
});

describe('avisos', () => {
  const mixto = valorarLineas([linea, { ...linea, slug: 'b' }], catalogo(), null, 'COP');

  it('al cliente: total sin los productos por validar', () => {
    expect(avisoPreciosCliente(mixto, 'es')).toBe(
      `Total orientativo sin los productos por validar: ${formatMoneda(238_000)}`
    );
    expect(avisoPreciosCliente(mixto, 'en')).toContain('excluding products to be validated');
    expect(avisoPreciosCliente(valorarLineas([linea], catalogo(), null, 'COP'), 'es')).toBeNull();
    expect(avisoPreciosCliente(valorarLineas([linea], null, null, 'COP'), 'es')).toBeNull();
  });

  it('al equipo: diferencias con la web, sin confundirlas con el acuerdo B2B', () => {
    const avisos = (precio_unitario: unknown, l: ListaPrecioB2b | null = null) =>
      avisosPreciosEquipo(
        [{ ...linea, precio_unitario }],
        valorarLineas([linea], catalogo(), l, 'COP'),
        { b2b: l ? 'aplicado' : 'ninguno', fallo: false }
      );
    expect(avisos(119_000)).toEqual([]);
    expect(avisos(undefined)).toEqual([]);
    expect(avisos(1)[0]).toContain('Cama');
    expect(avisos(119_000, lista(20))).toEqual(['Precios del acuerdo B2B del cliente.']);
  });
});
