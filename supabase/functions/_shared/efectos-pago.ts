/**
 * Efectos de un pago confirmado, reanudables.
 *
 * Una fila `pago_efectos` por pedido en pedido_eventos guarda quién los está
 * ejecutando y cuáles terminaron. Si algo falla queda `pendiente`: el reenvío de
 * la pasarela o la siguiente consulta del cliente ejecutan solo lo que falta.
 */
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import {
  decidirTurno,
  leerEstadoEfectos,
  uuidDeterminista,
  type EstadoEfectos,
} from '../../../src/lib/cobro-pasarela.ts';
import { DESTINATARIOS_INTERNOS, enviarEmailPlantilla, escapeHtml } from './email.ts';

export type ResultadoEfectos = 'completo' | 'en_curso' | 'pendiente';

/** Devuelve `false` (o lanza) si hay que volver a intentarlo. */
export type Efecto = [nombre: string, ejecutar: () => Promise<boolean>];

async function tomarTurno(
  supabase: SupabaseClient,
  pedidoId: string,
  id: string
): Promise<ResultadoEfectos | EstadoEfectos> {
  const nuevo: EstadoEfectos = {
    estado: 'en_curso',
    turno: crypto.randomUUID(),
    desde: new Date().toISOString(),
    hechos: [],
  };
  const { error } = await supabase
    .from('pedido_eventos')
    .insert({ id, pedido_id: pedidoId, tipo: 'pago_efectos', metadata: nuevo });
  if (!error) return nuevo;
  if (error.code !== '23505') return 'pendiente';

  const { data, error: leerError } = await supabase
    .from('pedido_eventos')
    .select('metadata')
    .eq('id', id)
    .maybeSingle();
  if (leerError || !data) return 'pendiente';
  const previo = leerEstadoEfectos((data as { metadata: unknown }).metadata);
  const turno = decidirTurno(previo, Date.now());
  if (turno !== 'tomar') return turno;

  const tomado = { ...nuevo, hechos: previo.hechos };
  const { data: ganado, error: tomarError } = await supabase
    .from('pedido_eventos')
    .update({ metadata: tomado })
    .eq('id', id)
    .eq('metadata->>turno', previo.turno)
    .select('id')
    .maybeSingle();
  if (tomarError) return 'pendiente';
  return ganado ? tomado : 'en_curso';
}

export async function ejecutarEfectos(
  supabase: SupabaseClient,
  pedidoId: string,
  efectos: Efecto[]
): Promise<ResultadoEfectos> {
  const id = await uuidDeterminista(`${pedidoId}:pago_efectos`);
  const turno = await tomarTurno(supabase, pedidoId, id);
  if (typeof turno === 'string') return turno;

  const guardar = async (estado: EstadoEfectos['estado']) => {
    const { data, error } = await supabase
      .from('pedido_eventos')
      .update({ metadata: { ...turno, estado } })
      .eq('id', id)
      .eq('metadata->>turno', turno.turno)
      .select('id')
      .maybeSingle();
    return !error && data !== null;
  };

  let faltan = false;
  for (const [nombre, ejecutar] of efectos) {
    if (turno.hechos.includes(nombre)) continue;
    let hecho = false;
    try {
      hecho = await ejecutar();
    } catch (err) {
      console.error(`efectos-pago: ${nombre}`, err instanceof Error ? err.message : err);
    }
    if (hecho) {
      turno.hechos.push(nombre);
      await guardar('en_curso');
    } else {
      // Un efecto que falla no impide los demás.
      console.error(`efectos-pago: queda pendiente ${nombre}`, { pedidoId });
      faltan = true;
    }
  }
  const guardado = await guardar(faltan ? 'pendiente' : 'completo');
  return faltan || !guardado ? 'pendiente' : 'completo';
}

/** Inserta un evento único por pedido y tipo. `nuevo: false` si ya existía. */
export async function registrarEventoUnico(
  supabase: SupabaseClient,
  evento: { pedido_id: string; tipo: string } & Record<string, unknown>,
  clave = ''
): Promise<{ ok: boolean; nuevo: boolean; id: string }> {
  const id = await uuidDeterminista(`${evento.pedido_id}:${evento.tipo}:${clave}`);
  const { error } = await supabase.from('pedido_eventos').insert({ id, ...evento });
  if (!error) return { ok: true, nuevo: true, id };
  if (error.code === '23505') return { ok: true, nuevo: false, id };
  console.error(`efectos-pago: evento ${evento.tipo}`, error.message);
  return { ok: false, nuevo: false, id };
}

/** Correo al equipo: hay dinero que una persona debe revisar. */
export async function avisarPagoPorRevisar(
  supabase: SupabaseClient,
  aviso: { motivo: string; referencia: string; detalle: string; accion: string; clave: string }
): Promise<boolean> {
  const envio = await enviarEmailPlantilla(
    supabase,
    'pago_por_revisar_interna',
    DESTINATARIOS_INTERNOS,
    {
      motivo: escapeHtml(aviso.motivo),
      referencia: escapeHtml(aviso.referencia),
      detalle: escapeHtml(aviso.detalle),
      accion: escapeHtml(aviso.accion),
    },
    aviso.referencia,
    [],
    { idempotencyKey: `pago-por-revisar:${aviso.clave}` }
  );
  if (envio.ok) return true;
  console.error('efectos-pago: aviso de revision', envio.detalle);
  // Sin correo configurado reintentar no sirve: queda el evento del pedido.
  return !(Deno.env.get('MAILER_API_KEY') || Deno.env.get('RESEND_API_KEY'));
}
