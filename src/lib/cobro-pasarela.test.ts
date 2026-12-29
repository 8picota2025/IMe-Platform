import { describe, expect, it } from 'vitest';
import {
  decidirTurno,
  diferenciaDeCobro,
  leerEstadoEfectos,
  uuidDeterminista,
  type PedidoCobrado,
} from './cobro-pasarela';

const REF = 'p1';
const pedido = (extra: Partial<PedidoCobrado> = {}): PedidoCobrado => ({
  id: REF,
  total: 1190,
  moneda: 'COP',
  proveedor_pago: 'wompi',
  solicitud_cotizacion_id: null,
  items: [],
  ...extra,
});
const wompi = (amount_in_cents: unknown, extra = {}) => ({
  amount_in_cents,
  currency: 'COP',
  reference: REF,
  ...extra,
});

describe('diferenciaDeCobro', () => {
  it.each([
    [1190, 119_000],
    ['1189.99', 118_999],
    [0.1 + 0.2, 30],
    // El checkout redondea a centavos un total con más decimales.
    [1190.005, 119_000],
    [1190.005, 119_001],
  ])('acepta el cobro exacto de %s', (total, cents) => {
    expect(diferenciaDeCobro(pedido({ total }), wompi(cents), REF)).toBeNull();
  });

  it('con retenciones se compara con el total firmado, no con el bruto', () => {
    const conRetencion = pedido({ total: 1165, items: [{ cantidad: 1, precio_unitario: 1000 }] });
    expect(diferenciaDeCobro(conRetencion, wompi(116_500), REF)).toBeNull();
  });

  it.each([118_998, 119_100, 1190, 0])('señala el importe %s', cents => {
    expect(diferenciaDeCobro(pedido(), wompi(cents), REF)).toMatch(/Se cobro/);
  });

  it('señala moneda y referencia ajenas, y acepta las equivalentes', () => {
    expect(diferenciaDeCobro(pedido(), wompi(119_000, { currency: 'USD' }), REF)).toMatch(/USD/);
    expect(diferenciaDeCobro(pedido(), wompi(119_000, { reference: 'x' }), REF)).toMatch(/refer/);
    expect(diferenciaDeCobro(pedido(), wompi(119_000, { currency: 'cop' }), REF)).toBeNull();
    const antiguo = wompi(119_000, { reference: 'IME-Q-1' });
    expect(diferenciaDeCobro(pedido(), antiguo, 'IME-Q-1')).toBeNull();
  });

  it('no retiene un pago porque falte un dato', () => {
    expect(diferenciaDeCobro(pedido(), { status: 'APPROVED' }, REF)).toBeNull();
    expect(diferenciaDeCobro(pedido(), undefined, REF)).toBeNull();
  });

  it('Stripe: el carrito cobra la suma de ítems; la cotización, solo su total', () => {
    const sesion = { amount_total: 2050, currency: 'usd', client_reference_id: REF };
    const carrito = pedido({
      total: 21,
      moneda: 'USD',
      proveedor_pago: 'stripe',
      items: [{ cantidad: 1, precio_unitario: 20.5 }],
    });
    expect(diferenciaDeCobro(carrito, sesion, 'cs_1')).toBeNull();
    expect(
      diferenciaDeCobro({ ...carrito, solicitud_cotizacion_id: 'c1' }, sesion, 'cs_1')
    ).toMatch(/Se cobro/);
  });
});

describe('turno de efectos', () => {
  const AHORA = Date.parse('2026-12-22T12:00:00Z');
  const fila = (estado: string, desde = '2026-12-22T11:59:00Z') =>
    leerEstadoEfectos({ estado, turno: 't', desde, hechos: ['stock'] });

  it('completo no se repite, en curso se respeta y lo demás se toma', () => {
    expect(decidirTurno(fila('completo'), AHORA)).toBe('completo');
    expect(decidirTurno(fila('en_curso'), AHORA)).toBe('en_curso');
    expect(decidirTurno(fila('pendiente'), AHORA)).toBe('tomar');
    expect(decidirTurno(fila('en_curso', '2026-12-22T11:00:00Z'), AHORA)).toBe('tomar');
    expect(decidirTurno(leerEstadoEfectos(null), AHORA)).toBe('tomar');
  });

  it('el identificador es estable, distinto por texto y con forma de UUID', async () => {
    const a = await uuidDeterminista('p1:pago_efectos');
    expect(a).toBe(await uuidDeterminista('p1:pago_efectos'));
    expect(a).not.toBe(await uuidDeterminista('p2:pago_efectos'));
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
});
