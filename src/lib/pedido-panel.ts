/** Reglas de la ficha de pedido del panel que tocan pagos y `pedidos.metadata`. */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { ClienteFiscalProfile } from './fiscal';
import { ESTADOS_PAGADOS } from './verificacion-pago';

type Json = Record<string, unknown>;

const objeto = (valor: unknown): Json =>
  valor && typeof valor === 'object' && !Array.isArray(valor) ? { ...(valor as Json) } : {};

/**
 * Transferencia ya validada con pasos sin terminar (stock, avisos o factura):
 * se puede validar otra vez para completarlos. Las validadas antes de existir
 * la marca no la llevan y no se repiten.
 */
export function transferenciaPorCompletar(pedido: Json, eventos: Json[]): boolean {
  return (
    pedido.proveedor_pago === 'transferencia' &&
    (ESTADOS_PAGADOS as readonly string[]).includes(String(pedido.estado)) &&
    Boolean(objeto(pedido.metadata).transferencia_validada) &&
    !eventos.some(e => e.tipo === 'pago_efectos' && objeto(e.metadata).estado === 'completo')
  );
}

/** Texto tras validar. El servidor manda `mensaje` cuando hay algo que explicar. */
export function avisoTransferenciaValidada(respuesta: {
  mensaje?: string;
  facturacion_solicitada?: boolean;
}): string {
  if (respuesta.mensaje) return respuesta.mensaje;
  return respuesta.facturacion_solicitada
    ? 'Transferencia validada. Pedido pagado y factura DIAN en proceso.'
    : 'Transferencia validada. Pedido marcado como pagado. Cliente notificado.';
}

/** `metadata` con los datos fiscales corregidos; el resto de claves no cambia. */
export function conDatosFiscales(metadata: Json, perfil: ClienteFiscalProfile): Json {
  const direccion = perfil.direccion_facturacion;
  const identidad = {
    tipo_documento: perfil.tipo_documento,
    numero_documento: perfil.numero_documento,
    tipo_persona: perfil.tipo_persona,
    razon_social: perfil.razon_social,
    responsable_iva: perfil.responsable_iva === true,
  };
  const nueva: Json = {
    ...metadata,
    fiscal: {
      ...objeto(metadata.fiscal),
      ...identidad,
      solicitar_factura_electronica: perfil.solicitar_factura_electronica,
      email_facturacion: perfil.email_facturacion,
      direccion_facturacion: direccion,
    },
  };
  if (perfil.solicitar_factura_electronica) {
    const borrador = objeto(metadata.dian_draft);
    nueva.dian_draft = {
      ...borrador,
      cliente: {
        ...objeto(borrador.cliente),
        ...identidad,
        email: perfil.email_facturacion,
        direccion: {
          direccion: direccion?.direccion ?? '',
          ciudad: direccion?.ciudad ?? '',
          departamento: direccion?.departamento ?? null,
          pais: 'CO',
        },
      },
    };
  }
  return nueva;
}

/**
 * Lee el pedido y guarda los cambios solo si nadie lo tocó entre tanto; si no,
 * vuelve a leer. `metadata` se escribe entera: sin esto se perdería, p. ej., la
 * marca de un pago confirmado en ese momento.
 */
export async function actualizarPedidoSinPisar(
  db: SupabaseClient,
  pedidoId: string,
  cambios: (metadata: Json) => Json
): Promise<{ ok: true; clienteId: string | null } | { ok: false; error: string }> {
  for (let intento = 0; intento < 3; intento += 1) {
    const { data, error } = await db
      .from('pedidos')
      .select('cliente_id, metadata, updated_at')
      .eq('id', pedidoId)
      .maybeSingle();
    if (error || !data) return { ok: false, error: error?.message ?? 'Pedido no encontrado' };
    const { data: guardado, error: guardarError } = await db
      .from('pedidos')
      .update(cambios(objeto(data.metadata)))
      .eq('id', pedidoId)
      .eq('updated_at', data.updated_at)
      .select('id')
      .maybeSingle();
    if (guardarError) return { ok: false, error: guardarError.message };
    if (guardado) return { ok: true, clienteId: (data.cliente_id as string | null) ?? null };
  }
  return { ok: false, error: 'El pedido cambió mientras se guardaba. Vuelve a intentarlo.' };
}
