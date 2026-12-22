/**
 * Acceso público a una cotización con el enlace del correo (id + token).
 * Mismas comprobaciones para formalizar-cotizacion y crear-pago.
 */
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { validarContactoClienteParaEnvio } from '../../../src/lib/contacto-cliente.ts';
import { cotizacionAdmitePago } from '../../../src/lib/cotizacion-intento-pago.ts';
import {
  hashTokenSha256,
  ofertaCompleta,
  parseLineasOferta,
  tokenExpirado,
  type CotizacionOfertaRow,
} from '../../../src/lib/cotizacion-oferta.ts';
import { ofertaCambioTrasEnvio } from '../../../src/lib/oferta-huella.ts';
import {
  cargarIntentoPrevio,
  COTIZACION_YA_PAGADA,
  type IntentoPrevioRow,
} from './cotizacion-pedido.ts';
import { liquidarSiYaSePago } from './pago-confirmado.ts';
import { errorResponse, internalError } from './errors.ts';
import { verificarNoEnviar } from './guarda-envio.ts';

type SupabaseLike = {
  from: (table: string) => any;
};

export async function cargarCotizacionPagable(
  supabase: SupabaseLike,
  id: string,
  token: string,
  origin: string | null,
  /** crear-pago recibe el contacto en el formulario: no depende del de la cotización. */
  opts: { exigirContacto: boolean } = { exigirContacto: true }
): Promise<
  | { ok: true; row: CotizacionOfertaRow; previo: IntentoPrevioRow | null }
  | { ok: false; response: Response }
> {
  const negar = (code: string, message: string, status: number) => ({
    ok: false as const,
    response: errorResponse({ code, message }, status, origin),
  });

  const { data, error } = await supabase
    .from('solicitudes_cotizacion')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) return { ok: false, response: internalError(error.message, origin) };
  if (!data) return negar('COTIZACION_NO_ENCONTRADA', 'Cotizacion no encontrada', 404);
  const row = data as CotizacionOfertaRow;

  // GUARDA 31-10-2026: cotización marcada NO ENVIAR no se formaliza ni dispara correos.
  const guarda = verificarNoEnviar(row as unknown as Record<string, unknown>);
  if (!guarda.ok) return negar(guarda.code, guarda.message, 409);

  // Un pedido pagado manda aunque la cotización apunte a otro intento o no se
  // hubiera liquidado: no se cobra dos veces.
  const pagada = await liquidarSiYaSePago(supabase as SupabaseClient, row.id);
  if (!pagada.ok) return { ok: false, response: internalError(pagada.error, origin) };
  if (pagada.pedidoId && !(row.estado === 'convertida' && row.pedido_id === pagada.pedidoId)) {
    const { code, message, status } = COTIZACION_YA_PAGADA;
    return negar(code, message, status);
  }

  const { previo, error: previoError } = await cargarIntentoPrevio(supabase, row.pedido_id);
  if (previoError) {
    return { ok: false, response: internalError(previoError.message ?? 'pedido', origin) };
  }
  const admite = cotizacionAdmitePago(row, previo);
  if (!admite.ok) return negar(admite.code, admite.message, admite.status);

  // Editar importes, líneas, moneda o IVA anula el enlace hasta reenviar.
  if (!row.formalizacion_token_hash) {
    return negar(
      'TOKEN_INVALIDO',
      'Este enlace ya no es valido. Usa el del correo mas reciente o contacta a tu asesor comercial.',
      401
    );
  }
  if (tokenExpirado(row.formalizacion_token_expira_at)) {
    return negar('TOKEN_EXPIRADO', 'El enlace de formalizacion expiro', 410);
  }
  if ((await hashTokenSha256(token)) !== row.formalizacion_token_hash) {
    return negar(
      'TOKEN_INVALIDO',
      'Token invalido. Usa el enlace del correo mas reciente (los envios anteriores quedan sin efecto).',
      401
    );
  }

  if (await ofertaCambioTrasEnvio(row)) {
    return negar(
      'OFERTA_SIN_REENVIAR',
      'Tu asesor comercial esta actualizando esta oferta. Usa el enlace del proximo correo.',
      409
    );
  }

  const check = ofertaCompleta(parseLineasOferta(row.productos), row.condiciones);
  if (!check.ok) return negar(check.error, 'Oferta incompleta', 422);
  if (opts.exigirContacto) {
    const contacto = validarContactoClienteParaEnvio(row);
    if (!contacto.ok) return negar(contacto.code, contacto.message, contacto.status);
  }
  return { ok: true, row, previo };
}
