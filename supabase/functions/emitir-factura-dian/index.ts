import { handleCors, getCorsHeaders } from '../_shared/cors.ts';
import { badRequest, internalError, unauthorized, errorResponse } from '../_shared/errors.ts';
import { getServerSupabase } from '../_shared/supabase-server.ts';
import { requireAdmin } from '../_shared/admin-auth.ts';
import { withTelemetry, trackEvent } from '../_shared/telemetry.ts';
import {
  autenticar,
  crearFactura,
  getSiigoConfig,
  resolverCliente,
  resolverProducto,
  type SiigoConfig,
} from '../_shared/siigo-client.ts';
import { mapDianDraftToSiigoInvoice } from '../_shared/siigo-mapper.ts';
import { decidirEmision, type FacturaPrevia } from '../../../src/lib/factura-emision.ts';
import type { DianInvoiceDraft } from '../../../src/lib/fiscal.ts';
import { pushFacturaToTwenty } from '../_shared/twenty-commerce-sync.ts';
import { DESTINATARIOS_INTERNOS, enviarEmailPlantilla, escapeHtml } from '../_shared/email.ts';

const FN_NAME = 'emitir-factura-dian';
const PROVEEDOR = 'siigo';
const ADMIN_ROLES = new Set(['owner', 'admin', 'ventas', 'operaciones']);

interface EmitirFacturaRequest {
  pedido_id?: string;
  /** Si true: autentica Siigo + mapea payload, NO crea factura. */
  dry_run?: boolean;
  /**
   * Emision live solo si total <= tope (default 5000 COP) o force_live=true.
   * Protege pruebas controladas de importes minimos.
   */
  force_live?: boolean;
  /** Reemitir tras comprobar en Siigo que el intento anterior no creó la factura. */
  confirmar_reemision?: boolean;
}

interface PedidoRow {
  id: string;
  estado: string;
  facturacion_electronica_solicitada: boolean;
  total?: number | string | null;
  moneda?: string | null;
  metadata: Record<string, unknown> | null;
}

interface FacturaRow extends FacturaPrevia {
  numero_factura: string | null;
  cufe: string | null;
}

const DIAN_TEST_MAX_COP = Number(Deno.env.get('DIAN_TEST_MAX_COP') ?? 5000);

/** Mapea stamp.status de Siigo al estado interno de pedidos/facturas_electronicas. */
function normalizeEstadoSiigo(raw: unknown): 'emitida' | 'rechazada' | 'error' {
  const status = String(raw ?? '').toLowerCase();
  // Accepted = DIAN OK. Draft/Pending/Sending = creada en Siigo, sello en curso.
  if (status === 'accepted' || status === 'draft' || status === 'pending' || status === 'sending') {
    return 'emitida';
  }
  if (status === 'rejected') return 'rechazada';
  return 'error';
}

/**
 * Toma el turno de emisión. `pedido_id` es único y la actualización exige que la
 * fila siga como se leyó: de varias llamadas simultáneas solo una lo consigue.
 */
async function tomarTurno(
  supabase: ReturnType<typeof getServerSupabase>,
  pedidoId: string,
  previa: FacturaRow | null
): Promise<{ tomado: boolean; error: string | null }> {
  if (!previa) {
    const { error } = await supabase
      .from('facturas_electronicas')
      .insert({ pedido_id: pedidoId, estado: 'pendiente_envio', proveedor: PROVEEDOR });
    if (!error) return { tomado: true, error: null };
    return { tomado: false, error: error.code === '23505' ? null : error.message };
  }
  const { data, error } = await supabase
    .from('facturas_electronicas')
    .update({ estado: 'pendiente_envio', proveedor: PROVEEDOR, error: null })
    .eq('pedido_id', pedidoId)
    .eq('estado', previa.estado)
    .eq('updated_at', previa.updated_at)
    .select('id')
    .maybeSingle();
  return { tomado: !error && data !== null, error: error?.message ?? null };
}

/** Guarda el resultado de quien tiene el turno. */
async function guardarResultado(
  supabase: ReturnType<typeof getServerSupabase>,
  pedidoId: string,
  factura: { estado: string } & Record<string, unknown>
): Promise<void> {
  const { data, error } = await supabase
    .from('facturas_electronicas')
    .update({ proveedor: PROVEEDOR, ...factura })
    .eq('pedido_id', pedidoId)
    .eq('estado', 'pendiente_envio')
    .select('id')
    .maybeSingle();
  if (error) {
    // La fila queda en pendiente_envio: reemitir exigirá revisar Siigo.
    console.error('emitir-factura-dian: no se guardo el resultado', error.message);
  }
  // Sin turno (p. ej. falló un correo con la factura ya guardada) no se toca nada.
  if (!data) return;
  await supabase
    .from('pedidos')
    .update({ facturacion_electronica_estado: factura.estado })
    .eq('id', pedidoId);
}

/** Siigo no respondió con claridad al crear la factura: pudo quedar creada. */
class ResultadoIncierto extends Error {}

async function emitirConSiigo(
  supabase: ReturnType<typeof getServerSupabase>,
  config: SiigoConfig,
  draft: DianInvoiceDraft
): Promise<{
  ok: boolean;
  estado: 'emitida' | 'rechazada' | 'error';
  numeroFactura: string | null;
  cufe: string | null;
  payloadEnviado: unknown;
  respuesta: unknown;
  error: string | null;
}> {
  const token = await autenticar(config);

  const { identification } = await resolverCliente(token, config, draft.cliente);

  const codigosProducto: string[] = [];
  for (const linea of draft.lineas) {
    const { code } = await resolverProducto(token, config, supabase, {
      productoId: linea.producto_id,
      slug: linea.slug,
      nombre: linea.descripcion,
      tarifaIvaPct: linea.tarifa_iva_pct,
    });
    codigosProducto.push(code);
  }

  const payload = mapDianDraftToSiigoInvoice({
    draft,
    config,
    clienteIdentification: identification,
    codigosProducto,
    fecha: new Date().toISOString().slice(0, 10),
  });

  let resultado: Awaited<ReturnType<typeof crearFactura>>;
  try {
    resultado = await crearFactura(token, config, payload);
  } catch (err) {
    throw new ResultadoIncierto(err instanceof Error ? err.message : String(err));
  }
  if (resultado.incierto) throw new ResultadoIncierto(resultado.error ?? 'Error de Siigo');
  const estado = resultado.ok ? normalizeEstadoSiigo(resultado.estadoStamp) : 'error';

  return {
    ok: resultado.ok,
    estado,
    numeroFactura: resultado.numeroFactura ?? null,
    cufe: resultado.cufe ?? null,
    payloadEnviado: payload,
    respuesta: resultado.raw,
    error: resultado.error ?? null,
  };
}

Deno.serve(
  withTelemetry(FN_NAME, async req => {
    const origin = req.headers.get('origin');
    const corsRes = handleCors(req);
    if (corsRes) return corsRes;
    if (req.method !== 'POST') return badRequest('Metodo no soportado', origin);
    const supabase = getServerSupabase();
    const auth = await requireAdmin(supabase, req.headers.get('authorization'), ADMIN_ROLES);
    if (!auth.ok) return unauthorized(origin);

    let body: EmitirFacturaRequest;
    try {
      body = (await req.json()) as EmitirFacturaRequest;
    } catch {
      return badRequest('JSON invalido', origin);
    }

    if (!body.pedido_id) return badRequest('pedido_id requerido', origin);

    const dryRun = body.dry_run === true;
    const forceLive = body.force_live === true;
    const { data, error } = await supabase
      .from('pedidos')
      .select('id, estado, facturacion_electronica_solicitada, total, moneda, metadata')
      .eq('id', body.pedido_id)
      .maybeSingle();

    if (error) return internalError(`error consultando pedido: ${error.message}`, origin);
    if (!data) return badRequest('pedido no encontrado', origin);

    const pedido = data as PedidoRow;
    if (!pedido.facturacion_electronica_solicitada) {
      return new Response(JSON.stringify({ ok: true, skipped: 'no_solicitada' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
      });
    }

    const totalPedido = Number(pedido.total ?? 0);
    const monedaPedido = String(pedido.moneda ?? 'COP').toUpperCase();

    if (!dryRun) {
      const { data: facturaData, error: facturaError } = await supabase
        .from('facturas_electronicas')
        .select('estado, updated_at, respuesta, numero_factura, cufe')
        .eq('pedido_id', pedido.id)
        .maybeSingle();
      if (facturaError) {
        return internalError(`error consultando factura: ${facturaError.message}`, origin);
      }
      const factura = facturaData as FacturaRow | null;
      const decision = decidirEmision({
        estadoPedido: pedido.estado,
        factura,
        confirmar: body.confirmar_reemision === true,
        ahora: Date.now(),
      });
      if (decision.accion === 'rechazar') {
        return errorResponse({ code: decision.code, message: decision.message }, 409, origin);
      }
      if (decision.accion === 'devolver') {
        return new Response(
          JSON.stringify({
            ok: true,
            ya_emitida: true,
            estado: factura?.estado,
            numero_factura: factura?.numero_factura ?? null,
            cufe: factura?.cufe ?? null,
          }),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
          }
        );
      }
      if (!forceLive && monedaPedido === 'COP' && totalPedido > DIAN_TEST_MAX_COP) {
        return errorResponse(
          {
            code: 'DIAN_IMPORTE_SOBRE_TOPE',
            message: `Emision live bloqueada: total ${totalPedido} COP > tope prueba ${DIAN_TEST_MAX_COP}. Usa dry_run o force_live.`,
          },
          422,
          origin
        );
      }
      const turno = await tomarTurno(supabase, pedido.id, factura);
      if (turno.error) {
        return internalError(`error reservando la emision: ${turno.error}`, origin);
      }
      if (!turno.tomado) {
        return errorResponse(
          {
            code: 'EMISION_EN_CURSO',
            message: 'La factura de este pedido se esta emitiendo. Espera unos minutos.',
          },
          409,
          origin
        );
      }
    }

    const metadata = pedido.metadata ?? {};
    const draft = metadata['dian_draft'];
    if (!draft || typeof draft !== 'object') {
      if (!dryRun) {
        await guardarResultado(supabase, pedido.id, {
          estado: 'error',
          error: 'Borrador DIAN ausente en metadata.dian_draft',
        });
      }
      return badRequest('borrador DIAN ausente', origin);
    }

    let config: SiigoConfig;
    try {
      config = getSiigoConfig();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Configuracion Siigo invalida';
      if (!dryRun) {
        await guardarResultado(supabase, pedido.id, {
          estado: 'error',
          payload: draft,
          error: message,
        });
      }

      return new Response(
        JSON.stringify({ ok: false, error: 'PROVIDER_NOT_CONFIGURED', details: message }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
        }
      );
    }

    if (dryRun) {
      try {
        const typedDraft = draft as DianInvoiceDraft;
        await autenticar(config);
        const tarifas = typedDraft.lineas.map(l => l.tarifa_iva_pct);
        const tarifasSinMapa = tarifas.filter(t => config.taxMap[String(t)] === undefined);
        if (tarifasSinMapa.length > 0) {
          throw new Error(
            `SIIGO_TAX_MAP sin tarifa(s): ${[...new Set(tarifasSinMapa)].join(', ')}`
          );
        }
        return new Response(
          JSON.stringify({
            ok: true,
            dry_run: true,
            pedido_id: pedido.id,
            total: totalPedido,
            moneda: monedaPedido,
            tope_prueba_cop: DIAN_TEST_MAX_COP,
            siigo_auth: 'ok',
            lineas: typedDraft.lineas.length,
            tarifas_iva: [...new Set(tarifas)],
            cliente: {
              tipo_documento: typedDraft.cliente.tipo_documento,
              numero_documento: typedDraft.cliente.numero_documento,
              razon_social: typedDraft.cliente.razon_social,
            },
            totales: typedDraft.totales,
          }),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
          }
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return new Response(JSON.stringify({ ok: false, dry_run: true, error: message }), {
          status: 200,
          headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
        });
      }
    }

    try {
      const resultado = await emitirConSiigo(supabase, config, draft as DianInvoiceDraft);

      await guardarResultado(supabase, pedido.id, {
        estado: resultado.estado,
        numero_factura: resultado.numeroFactura,
        cufe: resultado.cufe,
        payload: resultado.payloadEnviado,
        respuesta: resultado.respuesta,
        error: resultado.error,
      });

      void trackEvent(
        FN_NAME,
        resultado.estado === 'emitida' ? 'factura_emitida' : 'factura_rechazada',
        {
          pedido_id: pedido.id,
          estado: resultado.estado,
          numero_factura: resultado.numeroFactura,
        },
        { nivel: resultado.estado === 'emitida' ? 'info' : 'warn' }
      );

      void pushFacturaToTwenty(supabase, pedido.id, {
        numeroFactura: resultado.numeroFactura,
        cufe: resultado.cufe,
        estado: resultado.estado,
      });

      const draftCliente = (draft as DianInvoiceDraft).cliente;
      if (resultado.estado === 'emitida') {
        await enviarEmailPlantilla(
          supabase,
          'factura_emitida_cliente',
          [draftCliente.email],
          {
            referencia: escapeHtml(pedido.id.slice(0, 8).toUpperCase()),
            cliente_nombre: escapeHtml(draftCliente.razon_social),
            numero_factura: escapeHtml(resultado.numeroFactura ?? 'En proceso de numeracion'),
            cufe: escapeHtml(resultado.cufe ?? 'En proceso de validacion DIAN'),
          },
          pedido.id
        );
      } else {
        await enviarEmailPlantilla(
          supabase,
          'factura_error_interna',
          DESTINATARIOS_INTERNOS,
          {
            referencia: escapeHtml(pedido.id.slice(0, 8).toUpperCase()),
            cliente_email: escapeHtml(draftCliente.email),
            error_factura: escapeHtml(resultado.error ?? resultado.estado),
          },
          pedido.id
        );
      }

      return new Response(
        JSON.stringify({
          ok: resultado.ok,
          estado: resultado.estado,
          numero_factura: resultado.numeroFactura,
          cufe: resultado.cufe,
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json', ...getCorsHeaders(origin) },
        }
      );
    } catch (err) {
      const incierto = err instanceof ResultadoIncierto;
      const detalle =
        err instanceof Error ? err.message : 'Error desconocido al emitir factura Siigo';
      const message = incierto
        ? `Siigo no confirmo el resultado (${detalle}). Revisa en Siigo si la factura existe antes de reemitir.`
        : detalle;
      await guardarResultado(supabase, pedido.id, {
        estado: 'error',
        payload: draft,
        respuesta: incierto ? { resultado_incierto: true } : {},
        error: message,
      });
      const draftCliente = (draft as DianInvoiceDraft).cliente;
      await enviarEmailPlantilla(
        supabase,
        'factura_error_interna',
        DESTINATARIOS_INTERNOS,
        {
          referencia: escapeHtml(pedido.id.slice(0, 8).toUpperCase()),
          cliente_email: escapeHtml(draftCliente.email),
          error_factura: escapeHtml(message),
        },
        pedido.id
      );
      return internalError(message, origin);
    }
  })
);
