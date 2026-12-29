import { describe, expect, it } from 'vitest';
import {
  cotizacionAdmitePago,
  decidirIntentoPago,
  decidirLiquidacion,
  type IntentoPrevio,
} from './cotizacion-intento-pago';
import type { VerificacionPago } from './verificacion-pago';

const previo = (extra: Partial<IntentoPrevio> = {}): IntentoPrevio => ({
  id: 'p1',
  estado: 'pendiente',
  proveedor_pago: 'wompi',
  total: 1190,
  moneda: 'COP',
  ...extra,
});
const enviada = { estado: 'enviada', pedido_id: null };
const conIntento = { estado: 'enviada', pedido_id: 'p1' };
const wompi = { proveedor: 'wompi' as const, total: 1190, moneda: 'COP' };
const v = (
  estado: 'pendiente' | 'pagado' | 'rechazado' | 'expirado' | 'cancelado',
  enCurso = false
): VerificacionPago => ({ ok: true, estado, enCurso });

describe('cotizacionAdmitePago', () => {
  it('admite la cotización enviada sin pedido', () => {
    expect(cotizacionAdmitePago(enviada, null)).toEqual({ ok: true });
    expect(cotizacionAdmitePago({ estado: 'respondida', pedido_id: null }, null).ok).toBe(true);
  });

  it.each(['pendiente', 'rechazado', 'expirado', 'error_verificacion'])(
    'tras un intento en línea %s el mismo enlace sigue sirviendo',
    estado => {
      expect(cotizacionAdmitePago(conIntento, previo({ estado }))).toEqual({ ok: true });
      // Filas anteriores a este cambio: quedaban convertida al iniciar el pago.
      expect(
        cotizacionAdmitePago({ estado: 'convertida', pedido_id: 'p1' }, previo({ estado })).ok
      ).toBe(true);
    }
  );

  it.each(['pagado', 'procesando', 'enviado', 'entregado', 'reembolsado', 'cancelado'])(
    'con el pedido %s ya no se puede pagar',
    estado => {
      expect(cotizacionAdmitePago(conIntento, previo({ estado }))).toMatchObject({
        ok: false,
        code: 'COTIZACION_YA_CONVERTIDA',
        status: 409,
      });
    }
  );

  it('una transferencia registrada no se reabre desde el enlace', () => {
    for (const estado of ['pendiente_validacion', 'rechazado', 'pendiente']) {
      expect(
        cotizacionAdmitePago(conIntento, previo({ estado, proveedor_pago: 'transferencia' })).ok
      ).toBe(false);
    }
  });

  it('rechaza estados no enviados, convertidas a mano y pedidos que no aparecen', () => {
    expect(cotizacionAdmitePago({ estado: 'en_revision', pedido_id: null }, null)).toMatchObject({
      code: 'COTIZACION_NO_ENVIADA',
    });
    expect(cotizacionAdmitePago({ estado: 'perdida', pedido_id: 'p1' }, previo()).ok).toBe(false);
    expect(cotizacionAdmitePago({ estado: 'convertida', pedido_id: null }, null)).toMatchObject({
      code: 'COTIZACION_YA_CONVERTIDA',
    });
    expect(cotizacionAdmitePago(conIntento, null).ok).toBe(false);
  });
});

describe('decidirIntentoPago', () => {
  it('primer intento: crea', () => {
    expect(decidirIntentoPago(null, null, wompi)).toEqual({ accion: 'crear', cerrarPrevio: null });
  });

  it('abandono sin transacción: reutiliza el mismo pedido y referencia', () => {
    expect(decidirIntentoPago(previo(), v('pendiente'), wompi)).toEqual({ accion: 'reusar' });
  });

  it('tarjeta rechazada: pedido nuevo, aunque el rechazo aún no esté guardado', () => {
    expect(decidirIntentoPago(previo({ estado: 'rechazado' }), v('rechazado'), wompi)).toEqual({
      accion: 'crear',
      cerrarPrevio: null,
    });
    expect(decidirIntentoPago(previo(), v('rechazado'), wompi)).toEqual({
      accion: 'crear',
      cerrarPrevio: 'rechazado',
    });
  });

  it('si cambió el importe, la moneda o el medio, sustituye y cierra el anterior', () => {
    for (const nuevo of [
      { ...wompi, total: 1190.01 },
      { ...wompi, moneda: 'USD', proveedor: 'stripe' as const },
      { ...wompi, proveedor: 'transferencia' as const },
    ]) {
      expect(decidirIntentoPago(previo(), v('pendiente'), nuevo)).toEqual({
        accion: 'crear',
        cerrarPrevio: 'cancelado',
      });
    }
  });

  it('compara importes en centavos, no en coma flotante', () => {
    expect(
      decidirIntentoPago(previo({ total: '0.30' }), v('pendiente'), { ...wompi, total: 0.1 + 0.2 })
    ).toEqual({ accion: 'reusar' });
  });

  it('con un cobro en curso no abre un segundo', () => {
    expect(decidirIntentoPago(previo(), v('pendiente', true), wompi)).toMatchObject({
      accion: 'rechazar',
      code: 'PAGO_EN_PROCESO',
      status: 409,
    });
  });

  it('si el intento anterior ya está aprobado no cobra otra vez', () => {
    for (const estado of ['pendiente', 'rechazado', 'error_verificacion']) {
      expect(decidirIntentoPago(previo({ estado }), v('pagado'), wompi)).toMatchObject({
        accion: 'rechazar',
        code: 'PAGO_YA_RECIBIDO',
      });
    }
  });

  it('si no se puede verificar el anterior, no arriesga un doble cobro', () => {
    expect(decidirIntentoPago(previo(), { ok: false, motivo: 'red' }, wompi)).toMatchObject({
      accion: 'rechazar',
      code: 'VERIFICACION_NO_DISPONIBLE',
      status: 503,
    });
  });
});

describe('decidirLiquidacion', () => {
  it('el intento vigente aprobado convierte la cotización', () => {
    expect(decidirLiquidacion(conIntento, 'p1')).toBe('reclamar');
  });

  it('un reenvío sobre la cotización ya liquidada con ese pedido no es conflicto', () => {
    expect(decidirLiquidacion({ estado: 'convertida', pedido_id: 'p1' }, 'p1')).toBe('liquidada');
  });

  it('un intento anterior aprobado tarde gana si nadie pagó todavía', () => {
    expect(decidirLiquidacion({ estado: 'enviada', pedido_id: 'p2' }, 'p1')).toBe('reclamar');
    expect(decidirLiquidacion({ estado: 'expirada', pedido_id: null }, 'p1')).toBe('reclamar');
  });

  it('si la cotización ya se liquidó con otro pedido, es un posible doble pago', () => {
    expect(decidirLiquidacion({ estado: 'convertida', pedido_id: 'p2' }, 'p1')).toBe('conflicto');
  });
});
