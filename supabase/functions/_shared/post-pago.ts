/**
 * Acciones comunes tras confirmar un pago como 'pagado' (webhook-wompi/webhook-stripe):
 * resolver items dropship del pedido y disparar notificar-proveedor.
 */

import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { enviarEmailPlantilla, DESTINATARIOS_INTERNOS, escapeHtml, itemsToHtml } from './email.ts';
import { pushPagoToTwenty } from './twenty-commerce-sync.ts';
import {
  consumirReservasPedido,
  liberarReservasPedido,
  pedidoDebeLiberarReserva,
} from './stock-reservas.ts';
import { getServerSupabase } from './supabase-server.ts';
import {
  ejecutarEfectos,
  registrarEventoUnico,
  type Efecto,
  type ResultadoEfectos,
} from './efectos-pago.ts';
import { ESTADOS_PAGADOS } from '../../../src/lib/verificacion-pago.ts';

interface PedidoItem {
  producto_id: string;
}

/**
 * Notificacion centralizada de estado. Best-effort; no bloquea pagos/webhooks.
 * Devuelve `false` si no llego a entregarse a notificar-cliente.
 */
export async function notificarEstadoPedido(
  pedidoId: string,
  aEstado: string,
  deEstado?: string,
  tracking?: { number?: string; url?: string },
  idempotencia?: string
): Promise<boolean> {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceKey) return true;

  // Liberar reservas en estados terminales no pagados (best-effort).
  if (pedidoDebeLiberarReserva(aEstado)) {
    try {
      await liberarReservasPedido(getServerSupabase(), pedidoId);
    } catch (err) {
      console.error('notificarEstadoPedido: liberar reservas', err);
    }
  }

  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/notificar-cliente`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        pedido_id: pedidoId,
        a_estado: aEstado,
        de_estado: deEstado,
        tracking_number: tracking?.number,
        tracking_url: tracking?.url,
        ...(idempotencia ? { idempotencia } : {}),
      }),
    });
    if (!response.ok) {
      console.error('notificarEstadoPedido:', await response.text());
    }
    return response.status < 500;
  } catch (error) {
    console.error('notificarEstadoPedido: no se pudo invocar notificar-cliente', error);
    return false;
  }
}

/**
 * Para los items del pedido cuyo producto tenga fulfillment_mode='dropship',
 * invoca notificar-proveedor (server-to-server, con service_role).
 * Items con fulfillment_mode 'cotizacion'/'individualizado' no se notifican aquí
 * (van por el flujo de cotización de equipos, fuera del checkout de consumibles).
 */
export async function notificarFulfillmentDropship(
  supabase: SupabaseClient,
  pedidoId: string,
  items: PedidoItem[]
): Promise<boolean> {
  const productoIds = items
    .map(i => i.producto_id)
    .filter((id): id is string => typeof id === 'string' && !!id);
  if (productoIds.length === 0) return true;

  const { data: productos, error } = await supabase
    .from('productos')
    .select('id, fulfillment_mode')
    .in('id', productoIds);

  if (error) {
    console.error('notificarFulfillmentDropship: error consultando productos', error.message);
    return false;
  }

  const dropshipIds = ((productos ?? []) as Array<{ id: string; fulfillment_mode: string }>)
    .filter(p => p.fulfillment_mode === 'dropship')
    .map(p => p.id);

  if (dropshipIds.length === 0) return true;

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceKey) return true;

  try {
    const res = await fetch(`${supabaseUrl}/functions/v1/notificar-proveedor`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ pedido_id: pedidoId, producto_ids: dropshipIds }),
    });
    return res.status < 500;
  } catch (err) {
    console.error('notificarFulfillmentDropship: error invocando notificar-proveedor', err);
    return false;
  }
}

export type ProveedorPagoConfirmado = 'wompi' | 'stripe' | 'bold' | 'transferencia';

/** Suma el pedido a los totales del cliente. Informativo: no se reintenta. */
async function sumarAlCliente(
  supabase: SupabaseClient,
  clienteId: string,
  total: number
): Promise<void> {
  const { data: cliente } = await supabase
    .from('clientes')
    .select('total_pedidos, total_gastado')
    .eq('id', clienteId)
    .maybeSingle();
  if (!cliente) return;
  const c = cliente as { total_pedidos?: number; total_gastado?: number | string };
  await supabase
    .from('clientes')
    .update({
      total_pedidos: Number(c.total_pedidos ?? 0) + 1,
      total_gastado: Number(c.total_gastado ?? 0) + total,
      ultimo_pedido_at: new Date().toISOString(),
    })
    .eq('id', clienteId);
}

async function facturarPedidoPagado(supabase: SupabaseClient, pedidoId: string): Promise<boolean> {
  const { error } = await supabase
    .from('pedidos')
    .update({ facturacion_electronica_estado: 'pendiente_envio' })
    .eq('id', pedidoId)
    .in('facturacion_electronica_estado', ['pendiente_pago', 'no_solicitada']);
  if (error) return false;

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceKey) return true;
  const res = await fetch(`${supabaseUrl}/functions/v1/emitir-factura-dian`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${serviceKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ pedido_id: pedidoId, force_live: true }),
  });
  if (res.status < 500) return true;
  // Un 5xx con la fila ya movida es un fallo de Siigo, avisado al equipo por la
  // propia emision: repetirlo a ciegas podria duplicar la factura.
  const { data } = await supabase
    .from('facturas_electronicas')
    .select('estado')
    .eq('pedido_id', pedidoId)
    .maybeSingle();
  const estado = (data as { estado?: string } | null)?.estado;
  return estado !== undefined && estado !== 'pendiente_pago';
}

/**
 * Efectos de un pago aceptado: registro, stock, despacho, factura, correos y
 * CRM. Se puede llamar de nuevo sin repetir lo que ya se hizo.
 */
export async function registrarPedidoPagado(
  supabase: SupabaseClient,
  pedidoId: string,
  provider: ProveedorPagoConfirmado,
  eventId: string,
  options?: { deEstado?: string }
): Promise<ResultadoEfectos> {
  const deEstado = options?.deEstado ?? 'pendiente';
  const { data, error } = await supabase
    .from('pedidos')
    .select('id, cliente_id, total, estado, items, cliente, facturacion_electronica_solicitada')
    .eq('id', pedidoId)
    .maybeSingle();
  if (error || !data) {
    console.error('registrarPedidoPagado: error consultando pedido', error?.message);
    return 'pendiente';
  }
  const pedido = data as {
    cliente_id: string | null;
    total: number | string | null;
    estado: string;
    items: PedidoItem[] | null;
    cliente: { email?: string } | null;
    facturacion_electronica_solicitada: boolean | null;
  };

  const registro: Efecto = [
    'registro',
    async () => {
      const evento = await registrarEventoUnico(supabase, {
        pedido_id: pedidoId,
        tipo: provider === 'transferencia' ? 'transferencia_validada' : 'pago_confirmado',
        de_estado: deEstado,
        a_estado: 'pagado',
        metadata: { provider, event_id: eventId },
      });
      if (evento.nuevo && pedido.cliente_id) {
        await sumarAlCliente(supabase, pedido.cliente_id, Number(pedido.total ?? 0));
      }
      return evento.ok;
    },
  ];
  // Cancelado o reembolsado entre el pago y este intento: queda el registro, pero
  // ya no se despacha, factura ni confirma.
  if (!(ESTADOS_PAGADOS as readonly string[]).includes(pedido.estado)) {
    return await ejecutarEfectos(supabase, pedidoId, [registro]);
  }

  return await ejecutarEfectos(supabase, pedidoId, [
    registro,
    ['stock', async () => (await consumirReservasPedido(supabase, pedidoId)) !== null],
    ['despacho', () => notificarFulfillmentDropship(supabase, pedidoId, pedido.items ?? [])],
    [
      'factura',
      async () =>
        pedido.facturacion_electronica_solicitada !== true ||
        (await facturarPedidoPagado(supabase, pedidoId)),
    ],
    ['correo_interno', () => enviarAvisoVenta(supabase, pedidoId)],
    [
      'correo_cliente',
      async () =>
        !pedido.cliente?.email ||
        (await notificarEstadoPedido(
          pedidoId,
          'pagado',
          deEstado,
          undefined,
          `pago-confirmado:${pedidoId}`
        )),
    ],
    [
      'crm',
      async () => {
        // Informativo y ya registra sus errores: no retiene el cierre del pago.
        await marcarCarritoConvertido(supabase, pedidoId);
        await pushPagoToTwenty(supabase, pedidoId, provider).catch(err =>
          console.error('registrarPedidoPagado: CRM', err)
        );
        return true;
      },
    ],
  ]);
}

async function marcarCarritoConvertido(supabase: SupabaseClient, pedidoId: string): Promise<void> {
  const { data } = await supabase
    .from('pedidos')
    .select('cliente')
    .eq('id', pedidoId)
    .maybeSingle();
  const email = (data as { cliente?: { email?: string } } | null)?.cliente?.email
    ?.trim()
    .toLowerCase();
  if (!email) return;
  await supabase
    .from('carritos_abandonados')
    .update({ estado: 'convertido', updated_at: new Date().toISOString() })
    .eq('email', email)
    .in('estado', ['activo', 'recordado']);
}

/**
 * Aviso interno de venta (root@ + ventas@). El envio ya reintenta y deja su
 * fallo en email_log: solo queda pendiente si no se pudo leer el pedido.
 */
async function enviarAvisoVenta(supabase: SupabaseClient, pedidoId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('pedidos')
    .select('id, cliente, items, total, moneda, referencia_pasarela')
    .eq('id', pedidoId)
    .maybeSingle();
  if (error || !data) {
    console.error('enviarAvisoVenta: pedido no encontrado', error?.message);
    return false;
  }
  const pedido = data as {
    id: string;
    cliente: { nombre?: string; apellido?: string; email?: string } | null;
    items: Array<{ nombre?: string; cantidad?: number }> | null;
    total: number | string;
    moneda: string;
    referencia_pasarela: string | null;
  };
  const nombre = `${pedido.cliente?.nombre ?? ''} ${pedido.cliente?.apellido ?? ''}`.trim();
  const emailCliente = pedido.cliente?.email ?? '';
  const referencia = pedido.referencia_pasarela ?? pedido.id;
  const vars = {
    referencia: escapeHtml(referencia),
    cliente_nombre: escapeHtml(nombre || 'Cliente'),
    cliente_email: escapeHtml(emailCliente),
    total: Number(pedido.total).toLocaleString('es-CO'),
    moneda: escapeHtml(pedido.moneda ?? 'COP'),
    items_html: itemsToHtml(pedido.items ?? []),
    fecha: new Date().toLocaleString('es-CO', { timeZone: 'America/Bogota' }),
  };

  const interno = await enviarEmailPlantilla(
    supabase,
    'venta_interna',
    DESTINATARIOS_INTERNOS,
    vars,
    referencia,
    [],
    { idempotencyKey: `venta-interna:${pedidoId}` }
  );
  if (!interno.ok) console.error('enviarAvisoVenta:', interno.detalle);
  return true;
}
