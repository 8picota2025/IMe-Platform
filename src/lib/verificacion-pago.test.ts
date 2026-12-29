import { describe, expect, it } from 'vitest';
import {
  decidirEventoPago,
  esEstadoPrepago,
  idSesionStripe,
  interpretarSesionStripe,
  interpretarTransaccionesWompi,
} from './verificacion-pago';

const tx = (status: string, created_at = '2026-12-01T10:00:00Z') => ({
  id: `t-${status}`,
  status,
  created_at,
});

describe('interpretarTransaccionesWompi', () => {
  it.each([401, 404, 408, 422, 429, 500, 502, 503])('HTTP %s no concluye nada', status => {
    expect(interpretarTransaccionesWompi(status, { data: [tx('APPROVED')] }).ok).toBe(false);
  });

  it.each([null, undefined, 'html', {}, { data: null }, { data: 'x' }, { data: [{}] }])(
    'una respuesta 200 ilegible no concluye nada: %j',
    cuerpo => {
      expect(interpretarTransaccionesWompi(200, cuerpo).ok).toBe(false);
    }
  );

  it('sin transacciones el pedido sigue pendiente y no hay cobro en curso', () => {
    expect(interpretarTransaccionesWompi(200, { data: [] })).toMatchObject({
      ok: true,
      estado: 'pendiente',
      enCurso: false,
    });
  });

  it('APPROVED manda sobre cualquier otro intento', () => {
    const r = interpretarTransaccionesWompi(200, {
      data: [tx('APPROVED'), tx('DECLINED', '2026-12-02T10:00:00Z'), tx('PENDING')],
    });
    expect(r).toMatchObject({ ok: true, estado: 'pagado' });
  });

  it('un intento PENDING junto a uno rechazado deja el cobro en curso', () => {
    const r = interpretarTransaccionesWompi(200, { data: [tx('PENDING'), tx('DECLINED')] });
    expect(r).toMatchObject({ ok: true, estado: 'pendiente', enCurso: true });
  });

  it.each([
    ['DECLINED', 'rechazado'],
    ['ERROR', 'rechazado'],
    ['VOIDED', 'cancelado'],
  ])('%s es definitivo: %s', (status, estado) => {
    expect(interpretarTransaccionesWompi(200, { data: [tx(status)] })).toMatchObject({
      ok: true,
      estado,
    });
  });

  it('entre intentos cerrados gana el más reciente, venga en el orden que venga', () => {
    const viejo = tx('DECLINED', '2026-12-01T10:00:00Z');
    const nuevo = tx('VOIDED', '2026-12-02T10:00:00Z');
    for (const data of [
      [viejo, nuevo],
      [nuevo, viejo],
    ]) {
      expect(interpretarTransaccionesWompi(200, { data })).toMatchObject({ estado: 'cancelado' });
    }
  });

  it('acepta una sola transacción sin lista y no inventa estados desconocidos', () => {
    expect(interpretarTransaccionesWompi(200, { data: tx('approved') })).toMatchObject({
      estado: 'pagado',
    });
    expect(interpretarTransaccionesWompi(200, { data: [tx('RARO')] }).ok).toBe(false);
  });
});

describe('interpretarSesionStripe', () => {
  it('distingue pagada, expirada, abierta y en proceso', () => {
    expect(interpretarSesionStripe(200, { id: 'cs', payment_status: 'paid' })).toMatchObject({
      estado: 'pagado',
    });
    expect(interpretarSesionStripe(200, { id: 'cs', status: 'expired' })).toMatchObject({
      estado: 'expirado',
    });
    expect(
      interpretarSesionStripe(200, { id: 'cs', status: 'open', payment_status: 'unpaid' })
    ).toMatchObject({ estado: 'pendiente', enCurso: false });
    expect(
      interpretarSesionStripe(200, { id: 'cs', status: 'complete', payment_status: 'unpaid' })
    ).toMatchObject({ estado: 'pendiente', enCurso: true });
  });

  it('un fallo de red o de credenciales no concluye nada', () => {
    expect(interpretarSesionStripe(500, {}).ok).toBe(false);
    expect(interpretarSesionStripe(200, null).ok).toBe(false);
  });

  it('extrae el id de sesión de la URL de checkout', () => {
    expect(idSesionStripe('https://checkout.stripe.com/c/pay/cs_live_a1B2#fid')).toBe(
      'cs_live_a1B2'
    );
    expect(idSesionStripe(null)).toBeNull();
    expect(idSesionStripe('https://checkout.wompi.co/p/?x=1')).toBeNull();
  });
});

describe('decidirEventoPago', () => {
  const ok = (estado: 'pagado' | 'pendiente' | 'rechazado' | 'cancelado', enCurso = false) => ({
    ok: true as const,
    estado,
    enCurso,
  });
  const fallo = { ok: false as const, motivo: 'http_503' };

  it('un fallo transitorio pide reintento y nunca toca el pedido', () => {
    for (const estado of ['pendiente', 'rechazado', 'cancelado', 'error_verificacion']) {
      expect(decidirEventoPago(estado, fallo)).toEqual({
        accion: 'reintentar',
        motivo: 'http_503',
      });
    }
  });

  it('el reenvío tras el fallo transitorio sí confirma el pago', () => {
    expect(decidirEventoPago('pendiente', ok('pagado'))).toEqual({ accion: 'confirmar_pago' });
    expect(decidirEventoPago('error_verificacion', ok('pagado'))).toEqual({
      accion: 'confirmar_pago',
    });
  });

  it.each([
    'pagado',
    'procesando',
    'preparando',
    'enviado',
    'entregado',
    'retrasado',
    'reembolsado',
  ])('un reenvío sobre un pedido %s no repite efectos aunque Wompi falle', estado => {
    expect(decidirEventoPago(estado, ok('pagado'))).toEqual({ accion: 'sin_cambios' });
    expect(decidirEventoPago(estado, ok('rechazado'))).toEqual({ accion: 'sin_cambios' });
    expect(decidirEventoPago(estado, fallo)).toEqual({ accion: 'sin_cambios' });
  });

  it('una aprobación tardía de un intento cancelado o rechazado se confirma', () => {
    expect(decidirEventoPago('cancelado', ok('pagado'))).toEqual({ accion: 'confirmar_pago' });
    expect(decidirEventoPago('rechazado', ok('pagado'))).toEqual({ accion: 'confirmar_pago' });
  });

  it('un rechazo definitivo se guarda solo desde un estado abierto', () => {
    expect(decidirEventoPago('pendiente', ok('rechazado'))).toEqual({
      accion: 'guardar_estado',
      estado: 'rechazado',
    });
    expect(decidirEventoPago('cancelado', ok('rechazado'))).toEqual({ accion: 'sin_cambios' });
    expect(decidirEventoPago('rechazado', ok('rechazado'))).toEqual({ accion: 'sin_cambios' });
  });

  it('si el evento dice APPROVED y la API aún no lo ve, se reintenta', () => {
    expect(decidirEventoPago('pendiente', ok('pendiente'), 'APPROVED')).toEqual({
      accion: 'reintentar',
      motivo: 'aprobacion_sin_confirmar',
    });
  });

  it('un cobro todavía en curso deja el evento abierto, sin error', () => {
    expect(decidirEventoPago('pendiente', ok('pendiente', true), 'PENDING')).toEqual({
      accion: 'esperar',
    });
  });

  it('los estados previos al pago excluyen los de cumplimiento y reembolso', () => {
    expect(esEstadoPrepago('pendiente')).toBe(true);
    expect(esEstadoPrepago('entregado')).toBe(false);
    expect(esEstadoPrepago('reembolsado')).toBe(false);
    expect(esEstadoPrepago('pendiente_validacion')).toBe(false);
  });
});
