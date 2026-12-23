import { describe, expect, it } from 'vitest';
import { decidirEmision, type FacturaPrevia } from './factura-emision';

const AHORA = Date.parse('2026-12-22T12:00:00Z');
const factura = (extra: Partial<FacturaPrevia> = {}): FacturaPrevia => ({
  estado: 'pendiente_pago',
  updated_at: '2026-12-22T11:59:30Z',
  respuesta: {},
  ...extra,
});
const decidir = (estado: string, previa: FacturaPrevia | null = null, confirmar = false) =>
  decidirEmision({ estadoPedido: estado, factura: previa, confirmar, ahora: AHORA });

describe('decidirEmision', () => {
  it.each(['pagado', 'procesando', 'preparando', 'enviado', 'entregado', 'retrasado'])(
    'emite con el pedido %s',
    estado => {
      expect(decidir(estado)).toEqual({ accion: 'emitir' });
      expect(decidir(estado, factura())).toEqual({ accion: 'emitir' });
    }
  );

  it.each([
    'pendiente',
    'pendiente_validacion',
    'rechazado',
    'expirado',
    'cancelado',
    'reembolsado',
    'error_verificacion',
    'estado_desconocido',
  ])('no emite con el pedido %s, ni confirmando', estado => {
    expect(decidir(estado, null, true)).toMatchObject({
      accion: 'rechazar',
      code: 'PEDIDO_NO_PAGADO',
    });
  });

  it('una factura emitida se devuelve, nunca se repite', () => {
    for (const confirmar of [false, true]) {
      expect(decidir('pagado', factura({ estado: 'emitida' }), confirmar)).toEqual({
        accion: 'devolver',
      });
    }
  });

  it('una factura emitida se devuelve aunque el pedido ya no esté pagado', () => {
    expect(decidir('reembolsado', factura({ estado: 'emitida' }))).toEqual({ accion: 'devolver' });
  });

  it('una factura anulada no se reemplaza desde aquí', () => {
    expect(decidir('pagado', factura({ estado: 'anulada' }), true)).toMatchObject({
      accion: 'rechazar',
      code: 'FACTURA_ANULADA',
    });
  });

  it('una emisión en curso bloquea a la segunda llamada', () => {
    expect(decidir('pagado', factura({ estado: 'pendiente_envio' }), true)).toMatchObject({
      accion: 'rechazar',
      code: 'EMISION_EN_CURSO',
    });
  });

  it('una emisión que quedó a medias exige revisar Siigo', () => {
    const colgada = factura({ estado: 'pendiente_envio', updated_at: '2026-12-22T11:00:00Z' });
    expect(decidir('pagado', colgada)).toMatchObject({ code: 'REEMISION_REQUIERE_CONFIRMACION' });
    expect(decidir('pagado', colgada, true)).toEqual({ accion: 'emitir' });
  });

  it('un error claro, sin rastro en Siigo, se puede reintentar', () => {
    expect(decidir('pagado', factura({ estado: 'error' }))).toEqual({ accion: 'emitir' });
    expect(decidir('pagado', factura({ estado: 'rechazada' }))).toEqual({ accion: 'emitir' });
  });

  it('una factura rechazada por la DIAN ya existe en Siigo: exige confirmación', () => {
    const rechazada = factura({ estado: 'rechazada', respuesta: { id: 'x' } });
    expect(decidir('pagado', rechazada)).toMatchObject({ code: 'REEMISION_REQUIERE_CONFIRMACION' });
    expect(decidir('pagado', rechazada, true)).toEqual({ accion: 'emitir' });
  });

  it('un error que pudo crear la factura en Siigo exige confirmación', () => {
    for (const respuesta of [{ id: 'siigo-1' }, { resultado_incierto: true }]) {
      const dudosa = factura({ estado: 'error', respuesta });
      expect(decidir('pagado', dudosa)).toMatchObject({
        accion: 'rechazar',
        code: 'REEMISION_REQUIERE_CONFIRMACION',
      });
      expect(decidir('pagado', dudosa, true)).toEqual({ accion: 'emitir' });
    }
  });
});
