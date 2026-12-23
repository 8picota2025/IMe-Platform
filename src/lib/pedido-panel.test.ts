import { createClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import {
  actualizarPedidoSinPisar,
  avisoTransferenciaValidada,
  conDatosFiscales,
  transferenciaPorCompletar,
} from './pedido-panel';

const pedido = (extra: Record<string, unknown> = {}) => ({
  estado: 'pagado',
  proveedor_pago: 'transferencia',
  metadata: { transferencia_validada: { event_id: 'e', de_estado: 'pendiente_validacion' } },
  ...extra,
});
const efectos = (estado: string) => [{ tipo: 'pago_efectos', metadata: { estado } }];

describe('transferenciaPorCompletar', () => {
  it.each([
    ['sin efectos iniciados', pedido(), [], true],
    ['con efectos pendientes', pedido({ estado: 'procesando' }), efectos('pendiente'), true],
    ['con efectos completos', pedido(), efectos('completo'), false],
    ['validada antes de existir la marca', pedido({ metadata: {} }), [], false],
    ['cancelada', pedido({ estado: 'cancelado' }), efectos('pendiente'), false],
    ['de otra pasarela', pedido({ proveedor_pago: 'wompi' }), [], false],
    ['sin metadata', pedido({ metadata: null }), [], false],
  ])('%s', (_, fila, eventos, esperado) => {
    expect(transferenciaPorCompletar(fila, eventos)).toBe(esperado);
  });
});

it('el aviso muestra el mensaje del servidor y, si no hay, el habitual', () => {
  expect(avisoTransferenciaValidada({ mensaje: 'Quedan pasos' })).toBe('Quedan pasos');
  expect(avisoTransferenciaValidada({ facturacion_solicitada: true })).toMatch(/factura DIAN/);
  expect(avisoTransferenciaValidada({})).toMatch(/Cliente notificado/);
});

const perfil = {
  solicitar_factura_electronica: true,
  tipo_documento: 'NIT' as const,
  numero_documento: '900123456',
  tipo_persona: 'juridica' as const,
  razon_social: 'Hospital Prueba',
  email_facturacion: 'facturas@hospital.test',
  responsable_iva: true,
  direccion_facturacion: { direccion: 'Calle 1', ciudad: 'Bogota', departamento: null, pais: 'CO' },
};

it('los datos fiscales solo cambian sus claves', () => {
  const metadata = {
    pago_confirmacion: { revision: null },
    fiscal: { agente_retencion: true },
    dian_draft: { totales: { total: 1 }, cliente: { extra: 1 } },
  };
  const r = conDatosFiscales(metadata, perfil);
  expect(r).toMatchObject({
    pago_confirmacion: { revision: null },
    fiscal: { agente_retencion: true, numero_documento: '900123456' },
    dian_draft: { totales: { total: 1 }, cliente: { extra: 1, email: 'facturas@hospital.test' } },
  });
  expect(metadata.fiscal).toEqual({ agente_retencion: true });
  const sin = conDatosFiscales(metadata, { ...perfil, solicitar_factura_electronica: false });
  expect(sin.dian_draft).toEqual(metadata.dian_draft);
});

/** PostgREST mínimo de una fila; `alEscribir` ocurre justo antes de cada PATCH. */
function base(alEscribir: (fila: Record<string, unknown>, n: number) => void) {
  const fila: Record<string, unknown> = { id: 'p', metadata: { a: 1 }, updated_at: 'v0' };
  let escrituras = 0;
  const db = createClient('https://db.example.com', 'clave', {
    auth: { persistSession: false },
    global: {
      fetch: async (entrada: RequestInfo | URL, init?: RequestInit) => {
        const url = new URL(String(entrada));
        let filas = [fila];
        if (init?.method === 'PATCH') {
          alEscribir(fila, ++escrituras);
          if (url.searchParams.get('updated_at') !== `eq.${String(fila.updated_at)}`) filas = [];
          else Object.assign(fila, JSON.parse(String(init.body)), { updated_at: 'final' });
        }
        return new Response(JSON.stringify(filas), {
          headers: { 'Content-Type': 'application/json' },
        });
      },
    },
  });
  return { db, fila };
}
const sumar = (metadata: Record<string, unknown>) => ({ metadata: { ...metadata, b: 2 } });

it('una marca de pago escrita entre la lectura y el guardado sobrevive', async () => {
  const { db, fila } = base((f, n) => {
    if (n === 1) Object.assign(f, { metadata: { a: 1, pago_confirmacion: {} }, updated_at: 'v1' });
  });
  expect(await actualizarPedidoSinPisar(db, 'p', sumar)).toMatchObject({ ok: true });
  expect(fila.metadata).toEqual({ a: 1, pago_confirmacion: {}, b: 2 });
});

it('si el pedido no deja de cambiar, no guarda y pide reintentar', async () => {
  const { db, fila } = base((f, n) => (f.updated_at = `v${n}`));
  const r = await actualizarPedidoSinPisar(db, 'p', sumar);
  expect(r).toMatchObject({ ok: false });
  expect(fila.metadata).toEqual({ a: 1 });
});
