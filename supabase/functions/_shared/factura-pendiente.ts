/**
 * Fila de factura de un pedido aún sin pagar. Solo crea o actualiza mientras
 * siga en `pendiente_pago`: nunca pisa una emisión en curso ni una factura emitida.
 */
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';

export async function registrarFacturaPendiente(
  supabase: SupabaseClient,
  pedidoId: string,
  payload: unknown
): Promise<void> {
  const fila = { estado: 'pendiente_pago', proveedor: 'siigo', payload: payload ?? {} };
  const { data, error } = await supabase
    .from('facturas_electronicas')
    .update(fila)
    .eq('pedido_id', pedidoId)
    .eq('estado', 'pendiente_pago')
    .select('id')
    .maybeSingle();
  if (!error && data) return;
  const { error: insertError } = await supabase
    .from('facturas_electronicas')
    .insert({ pedido_id: pedidoId, ...fila });
  if (insertError && insertError.code !== '23505') {
    console.error('factura-pendiente: no se registro', insertError.message);
  }
}
