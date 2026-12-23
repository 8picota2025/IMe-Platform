/**
 * Registra una solicitud de cotizacion y dispara los emails: aviso interno
 * (root@ + comercial1@, o comercial1@ para compra a valorar) con el resumen completo
 * y confirmación de recepción al cliente. Los emails son best-effort: si
 * fallan, la solicitud queda registrada igualmente. Si falla la sync con
 * Twenty CRM se envía además una alerta interna.
 *
 * Solo admite productos activos del catálogo y descarta ofertas no solicitadas
 * (`src/lib/filtro-solicitudes.ts`): lo rechazado no genera fila, CRM ni correos.
 *
 * Los importes salen del catálogo (y del acuerdo B2B si el correo está acreditado), nunca
 * del navegador; la respuesta HTTP no incluye precios. Sin precio se dice «por validar».
 *
 * El canary autenticado (origen `canary_ci` + secreto) solo comprueba
 * validación, CORS y rate-limit: no persiste, ni genera CRM, correo o métricas.
 */

import { handleCors, getCorsHeaders } from '../_shared/cors.ts';
import { badRequest, errorResponse, internalError } from '../_shared/errors.ts';
import { getServerSupabase } from '../_shared/supabase-server.ts';
import { checkRateLimit, clientIp } from '../_shared/rate-limit.ts';
import { isCanaryRequest, rateLimitIdentificador } from '../_shared/canary.ts';
import {
  enviarEmailPlantilla,
  DESTINATARIOS_COMPRAS,
  DESTINATARIOS_INTERNOS,
  escapeHtml,
  itemsToHtml,
} from '../_shared/email.ts';
import { withTelemetry, trackEvent } from '../_shared/telemetry.ts';
import { syncCotizacionWithTwenty } from '../_shared/twenty-crm.ts';
import {
  productosParaAcuse,
  variablesAcuseCotizacion,
  type ProductoCatalogoAcuse,
} from '../../../src/lib/lead-acuse.ts';
import {
  avisosPreciosCliente,
  avisosPreciosEquipo,
  formatTotalCotizacion,
  normalizarMonedaCotizacion,
  prefijoSinIva,
  regimenImpuestos,
  valorarLineas,
} from '../../../src/lib/precios-cotizacion.ts';
import { formatPhoneForEmail, resolveSubmittedPhone } from '../../../src/lib/visitor-phone.ts';
import {
  SLUG_CATALOGO_RE,
  detectarSpam,
  mensajeRechazo,
  productosNoListados,
} from '../../../src/lib/filtro-solicitudes.ts';
import { consultarPrecios } from './precios.ts';

const FN_NAME = 'registrar-cotizacion';

interface CotizacionBody {
  tipo_solicitud?: string;
  origen?: string;
  locale?: string;
  nombre?: string;
  empresa?: string;
  email?: string;
  telefono?: string;
  telefono_raw?: string;
  telefono_pais?: string;
  mensaje?: string;
  consentimiento_datos?: boolean;
  /** Campo trampa: invisible para personas. */
  website?: string;
  productos?: Array<{
    slug?: string;
    nombre?: string;
    cantidad?: number;
    url?: string;
    modelo?: string;
    /** Lo que mostró la web: sólo para avisar al equipo si difiere del catálogo. */
    precio_unitario?: number;
  }>;
  mercado?: string;
  moneda?: string;
  cupon_codigo?: string;
  fiscal?: unknown;
  lead_id?: string;
  campaign?: string;
  landing_path?: string;
  referrer?: string;
  analytics_session_id?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
}

interface DbErrorLike {
  code?: string;
  message?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type EmailLocale = 'es' | 'en';

function normalizeLocale(locale: unknown): EmailLocale {
  return locale === 'en' ? 'en' : 'es';
}

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const clean = value.trim().slice(0, max);
  return clean || null;
}

const SITIO = 'https://i-me.com.co';

/**
 * Solo URLs del propio sitio: el enlace acaba en correos internos y al cliente.
 * Las rutas relativas (tarjetas de catálogo) se resuelven contra el dominio.
 */
function cleanProductUrl(value: unknown): string | null {
  const raw = cleanText(value, 500);
  if (!raw) return null;
  try {
    const url = new URL(raw, SITIO);
    return url.protocol === 'https:' && /(^|\.)i-me\.com\.co$/.test(url.hostname)
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function shouldRetryLegacyInsert(error: DbErrorLike | null): boolean {
  if (!error) return false;
  const message = (error.message ?? '').toLowerCase();
  return (
    error.code === '42703' ||
    error.code === 'PGRST204' ||
    (message.includes('column') && message.includes('solicitudes_cotizacion')) ||
    message.includes('schema cache')
  );
}

Deno.serve(
  withTelemetry(FN_NAME, async req => {
    const origin = req.headers.get('origin');
    const corsRes = handleCors(req);
    if (corsRes) return corsRes;
    if (req.method !== 'POST') return badRequest('Metodo no soportado', origin);

    const supabase = getServerSupabase();

    const body = (await req.json().catch(() => ({}))) as CotizacionBody;
    const tipoSolicitud =
      body.tipo_solicitud === 'compra_a_valorar' ? 'compra_a_valorar' : 'cotizacion';
    const locale = normalizeLocale(body.locale);
    const referencia = crypto.randomUUID();
    const nombre = (body.nombre ?? '').trim().slice(0, 120);
    const email = (body.email ?? '').trim().slice(0, 200);
    const phone = resolveSubmittedPhone({
      telefono: body.telefono,
      telefono_raw: body.telefono_raw,
      telefono_pais: body.telefono_pais,
    });
    const telefono = phone.phone.slice(0, 40);
    const telefonoRaw = phone.raw.slice(0, 80);
    const empresa = (body.empresa ?? '').trim().slice(0, 160);
    let mensaje = (body.mensaje ?? '').trim().slice(0, 2000);
    const mercado = (body.mercado ?? 'CO').trim().slice(0, 8) || 'CO';
    const origen = (body.origen ?? 'web').trim().slice(0, 80) || 'web';
    // Marcador explícito, reservado al canary del flujo crítico. No inferir QA
    // por email, nombre o texto: esos datos también pueden ser comerciales.
    const esQaFlujo = origen === 'canary_ci' && isCanaryRequest(req);
    const cuponCodigo = body.cupon_codigo?.trim().slice(0, 80) || null;
    let leadComercialId: string | null = null;
    const requestedLeadId = cleanText(body.lead_id, 80);
    if (requestedLeadId && UUID_RE.test(requestedLeadId)) {
      const { data: linkedLead } = await supabase
        .from('leads_comerciales')
        .select('id')
        .eq('id', requestedLeadId)
        .maybeSingle();
      leadComercialId = (linkedLead as { id?: string } | null)?.id ?? null;
    }
    const attribution = {
      campaign: cleanText(body.campaign, 80),
      landing_path: cleanText(body.landing_path, 500),
      referrer: cleanText(body.referrer, 500),
      analytics_session_id: cleanText(body.analytics_session_id, 80),
      utm_source: cleanText(body.utm_source, 120),
      utm_medium: cleanText(body.utm_medium, 120),
      utm_campaign: cleanText(body.utm_campaign, 160),
      utm_content: cleanText(body.utm_content, 160),
      utm_term: cleanText(body.utm_term, 160),
    };

    const pedidos = (Array.isArray(body.productos) ? body.productos : []).slice(0, 50).map(p => {
      const modelo = cleanText(p.modelo, 120);
      const slug = String(p.slug ?? '').slice(0, 200);
      // Sin URL (carrito, formulario de contacto) se deriva la ficha del slug.
      const url =
        cleanProductUrl(p.url) ??
        (/^[a-z0-9-]+$/.test(slug)
          ? `${SITIO}/${locale}/${locale === 'en' ? 'products' : 'productos'}/${slug}/`
          : null);
      return {
        slug,
        nombre: String(p.nombre ?? '').slice(0, 300),
        cantidad: Math.max(1, Math.min(9999, Math.floor(Number(p.cantidad)) || 1)),
        ...(modelo ? { modelo } : {}),
        ...(url ? { url } : {}),
        precio_unitario: p.precio_unitario,
      };
    });

    if (!mensaje && pedidos.length > 0) {
      const lineas = pedidos.map(p => `- ${p.nombre}${p.cantidad > 1 ? ` (x${p.cantidad})` : ''}`);
      mensaje =
        locale === 'en'
          ? `Quote request for:\n${lineas.join('\n')}`
          : `Solicitud de cotización para:\n${lineas.join('\n')}`;
    }

    if (!nombre || !mensaje) return badRequest('nombre y mensaje son obligatorios', origin);
    if (!EMAIL_RE.test(email)) return badRequest('email invalido', origin);
    if (body.consentimiento_datos !== true) {
      return badRequest('consentimiento_datos es obligatorio', origin);
    }

    if (cleanText(body.website, 200)) return badRequest('Solicitud invalida', origin);
    const spam = detectarSpam(nombre, empresa, mensaje, ...pedidos.map(p => p.nombre));
    if (spam) {
      // Solo el motivo: sin datos de quien escribe.
      void trackEvent(FN_NAME, 'solicitud_rechazada', { motivo: spam, origen }, { nivel: 'warn' });
      return errorResponse(
        { code: 'SOLICITUD_RECHAZADA', message: mensajeRechazo('spam', locale) },
        422,
        origin
      );
    }

    // Rate limit solo tras validar: intentos inválidos no queman cuota de hospitales/NAT.
    const ip = clientIp(req);
    const limite = await checkRateLimit(
      supabase,
      rateLimitIdentificador(req, 'cotizacion', ip),
      'cotizacion'
    );
    if (limite.limited) {
      const retry = limite.retryAfterSeconds ?? 3600;
      return new Response(
        JSON.stringify({
          ok: false,
          error: {
            code: 'RATE_LIMIT',
            message:
              locale === 'en'
                ? 'Too many quote requests. Please wait a few minutes and try again.'
                : 'Demasiadas solicitudes de cotización. Espera unos minutos e intenta de nuevo.',
            retry_after_seconds: retry,
          },
        }),
        {
          status: 429,
          headers: {
            ...getCorsHeaders(origin),
            'Content-Type': 'application/json',
            'Retry-After': String(retry),
          },
        }
      );
    }

    // El canary autenticado termina aquí (validación + CORS + rate-limit): una
    // fila de prueba dispararía el trigger CRM y ensuciaría tablero y métricas.
    if (esQaFlujo) {
      return new Response(
        JSON.stringify({
          ok: true,
          qa: true,
          emails: { interno: false, cliente: false, alerta_fallo: false },
          twenty: { status: 'skipped' },
        }),
        {
          status: 200,
          headers: { ...getCorsHeaders(origin), 'Content-Type': 'application/json' },
        }
      );
    }

    // Solo productos activos del catálogo. El nombre sale de la base, no del cliente.
    const activos = new Map<
      string,
      { nombre_es: string; nombre_en: string | null } & ProductoCatalogoAcuse
    >();
    const slugs = [...new Set(pedidos.map(p => p.slug).filter(s => SLUG_CATALOGO_RE.test(s)))];
    if (slugs.length > 0) {
      const { data, error } = await supabase
        .from('productos')
        .select('slug, nombre_es, nombre_en, sku, especificaciones')
        .in('slug', slugs)
        .eq('activo', true);
      if (error) {
        console.error('registrar-cotizacion: error consultando catalogo', error.message);
        return internalError('No se pudo validar el catalogo', origin);
      }
      for (const fila of data ?? []) activos.set(fila.slug, fila);
    }
    const noListados = productosNoListados(pedidos, activos);
    if (noListados.length > 0) {
      void trackEvent(
        FN_NAME,
        'solicitud_rechazada',
        { motivo: 'producto_no_listado', origen, productos_count: noListados.length },
        { nivel: 'warn' }
      );
      return errorResponse(
        {
          code: 'PRODUCTO_NO_LISTADO',
          message: mensajeRechazo(
            'no_listado',
            locale,
            noListados.map(p => p.nombre)
          ),
        },
        422,
        origin
      );
    }
    const precios = await consultarPrecios(
      supabase,
      slugs,
      req.headers.get('authorization'),
      email
    );
    const destino = {
      mercado: body.mercado,
      pais: body.telefono_pais,
      moneda: body.moneda,
    };
    const valoracion = valorarLineas(
      pedidos.map(p => {
        const fila = activos.get(p.slug);
        return {
          ...p,
          nombre: (locale === 'en' && fila?.nombre_en) || fila?.nombre_es || p.nombre,
        };
      }),
      {
        catalogo: precios.catalogo,
        lista: precios.lista,
        moneda: normalizarMonedaCotizacion(body.moneda),
        regimen: regimenImpuestos(destino),
      }
    );
    // `productos` lleva precios netos (los lee /comercial); los correos usan `lineasCorreo`.
    const { lineas: productos, lineasCorreo, total: totalEstimado, moneda } = valoracion;

    const solicitudBase = {
      nombre,
      empresa,
      email,
      telefono,
      productos,
      mensaje:
        tipoSolicitud === 'compra_a_valorar'
          ? `[COMPRA_A_VALORAR ${referencia}]\n${mensaje}`
          : mensaje,
      consentimiento_datos: true,
      consentimiento_timestamp: new Date().toISOString(),
      leida: false,
    };

    const solicitudEnriquecida = {
      ...solicitudBase,
      tipo_solicitud: tipoSolicitud,
      origen,
      locale,
      mercado,
      moneda,
      total_estimado: totalEstimado,
      cupon_codigo: cuponCodigo,
      lead_comercial_id: leadComercialId,
      ...attribution,
      metadata: {
        fiscal: body.fiscal ?? null,
        attribution,
        ...(telefonoRaw ? { telefono_raw: telefonoRaw } : {}),
        ...(typeof body.telefono_pais === 'string' && body.telefono_pais.trim()
          ? { telefono_pais: body.telefono_pais.trim().slice(0, 8) }
          : {}),
      },
      crm_sync_status: 'pending',
    };

    let solicitudId: string | null;
    {
      const inserted = await supabase
        .from('solicitudes_cotizacion')
        .insert(solicitudEnriquecida)
        .select('id')
        .maybeSingle();
      if (shouldRetryLegacyInsert(inserted.error)) {
        console.warn(
          'registrar-cotizacion: esquema legacy detectado, reintentando insert compatible',
          inserted.error?.message
        );
        const legacy = await supabase
          .from('solicitudes_cotizacion')
          .insert(solicitudBase)
          .select('id')
          .maybeSingle();
        if (legacy.error) {
          console.error('registrar-cotizacion: error insertando', legacy.error.message);
          return internalError('No se pudo registrar la solicitud', origin);
        }
        solicitudId = (legacy.data as { id?: string } | null)?.id ?? null;
      } else if (inserted.error) {
        console.error('registrar-cotizacion: error insertando', inserted.error.message);
        return internalError('No se pudo registrar la solicitud', origin);
      } else {
        solicitudId = (inserted.data as { id?: string } | null)?.id ?? null;
      }
    }

    // Evento de negocio para el funnel semanal (docs/observabilidad.md).
    // Sin PII en detalle: solo conteo de productos, nunca email/nombre/telefono.
    void trackEvent(FN_NAME, 'cotizacion_registrada', {
      productos_count: productos.length,
      tipo_solicitud: tipoSolicitud,
    });

    // Las plantillas de compra a valorar ya traen el total.
    const avisosPrecio = avisosPreciosCliente(
      valoracion,
      locale,
      tipoSolicitud !== 'compra_a_valorar'
    );
    const notasHtml = (notas: string[]) =>
      notas.map(nota => `<li>${escapeHtml(nota)}</li>`).join('');
    const vars = {
      referencia: escapeHtml(referencia),
      cliente_nombre: escapeHtml(nombre),
      cliente_email: escapeHtml(email),
      empresa: escapeHtml(empresa),
      telefono: escapeHtml(formatPhoneForEmail(phone, locale)),
      // <br>: las plantillas usan <p>{{mensaje}}</p> y el resumen es multilínea.
      mensaje: escapeHtml(mensaje).replace(/\n/g, '<br>'),
      items_html: productos.length
        ? itemsToHtml(lineasCorreo, locale) +
          notasHtml([
            ...avisosPrecio,
            ...avisosPreciosEquipo(pedidos, valoracion, {
              b2b: precios.b2b,
              fallo: precios.catalogo === null,
              prefijo: prefijoSinIva(destino),
            }),
          ])
        : locale === 'en'
          ? '<li>(no specific products)</li>'
          : '<li>(sin productos especificos)</li>',
      total: escapeHtml(formatTotalCotizacion(totalEstimado, moneda, locale)),
      moneda: escapeHtml(moneda),
      fecha: new Date().toLocaleString('es-CO', { timeZone: 'America/Bogota' }),
    };

    // El acuse va a una dirección sin comprobar: referencia y productos del catálogo,
    // sin el texto libre del formulario, que sólo recibe el equipo.
    const varsCliente = variablesAcuseCotizacion({
      referencia: vars.referencia,
      nombre,
      locale,
      itemsHtml: productos.length
        ? itemsToHtml(productosParaAcuse(lineasCorreo, activos, locale), locale) +
          notasHtml(avisosPrecio)
        : vars.items_html,
      total: vars.total,
      moneda,
      fecha: vars.fecha,
    });

    const plantillaInterna =
      tipoSolicitud === 'compra_a_valorar' ? 'compra_valorar_interna' : 'cotizacion_interna';
    const plantillaCliente =
      tipoSolicitud === 'compra_a_valorar'
        ? `compra_valorar_confirmacion_cliente_${locale}`
        : `cotizacion_confirmacion_cliente_${locale}`;
    const destinatariosInternos =
      tipoSolicitud === 'compra_a_valorar' ? DESTINATARIOS_COMPRAS : DESTINATARIOS_INTERNOS;

    const emails = { interno: false, cliente: false, alerta_fallo: false };
    try {
      const [interno, cliente] = await Promise.all([
        enviarEmailPlantilla(supabase, plantillaInterna, destinatariosInternos, vars, referencia),
        enviarEmailPlantilla(supabase, plantillaCliente, [email], varsCliente, referencia),
      ]);
      emails.interno = interno.ok;
      emails.cliente = cliente.ok;
      if (!interno.ok) console.error('registrar-cotizacion: email interno', interno.detalle);
      if (!cliente.ok) console.error('registrar-cotizacion: email cliente', cliente.detalle);
    } catch (err) {
      console.error(
        'registrar-cotizacion: email exception',
        err instanceof Error ? err.message : err
      );
    }

    // Twenty CRM: best-effort. No bloquea respuesta al cliente.
    const twenty = await syncCotizacionWithTwenty({
      nombre,
      email,
      telefono,
      empresa,
      mensaje,
      origen,
      tipoSolicitud,
      productos: productos.map(p => ({
        nombre: p.nombre,
        slug: p.slug,
        cantidad: p.cantidad,
      })),
      totalEstimado,
      moneda,
      attribution: {
        landingPath: attribution.landing_path,
        referrer: attribution.referrer,
        sessionId: attribution.analytics_session_id,
        utmSource: attribution.utm_source,
        utmMedium: attribution.utm_medium,
        utmCampaign: attribution.utm_campaign,
        utmContent: attribution.utm_content,
        utmTerm: attribution.utm_term,
      },
    });
    if (twenty.skipped) {
      console.warn('registrar-cotizacion: Twenty skipped (secrets ausentes)');
    } else if (!twenty.ok) {
      console.error('registrar-cotizacion: Twenty sync failed', twenty.error);
      void trackEvent(FN_NAME, 'cotizacion_twenty_failed', {
        tipo_solicitud: tipoSolicitud,
      });
      try {
        const alerta = await enviarEmailPlantilla(
          supabase,
          'cotizacion_flujo_fallido_interna',
          DESTINATARIOS_INTERNOS,
          {
            ...vars,
            etapa_fallo: 'Sincronización Twenty CRM',
            error_flujo: escapeHtml(twenty.error ?? 'Error desconocido'),
          },
          referencia
        );
        emails.alerta_fallo = alerta.ok;
        if (!alerta.ok) console.error('registrar-cotizacion: alerta de fallo', alerta.detalle);
      } catch (err) {
        console.error(
          'registrar-cotizacion: excepción enviando alerta de fallo',
          err instanceof Error ? err.message : err
        );
      }
    } else {
      void trackEvent(FN_NAME, 'cotizacion_twenty_synced', {
        tipo_solicitud: tipoSolicitud,
        productos_count: productos.length,
      });
    }
    if (solicitudId) {
      await supabase
        .from('solicitudes_cotizacion')
        .update({
          crm_sync_status: twenty.skipped ? 'skipped' : twenty.ok ? 'synced' : 'failed',
          crm_sync_error:
            twenty.ok || twenty.skipped ? null : (twenty.error ?? 'Twenty sync failed'),
          crm_sync_last_attempt_at: new Date().toISOString(),
          twenty_person_id: twenty.data?.personId ?? null,
          twenty_company_id: twenty.data?.companyId ?? null,
          twenty_opportunity_id: twenty.data?.opportunityId ?? null,
        })
        .eq('id', solicitudId);
    }

    return new Response(
      JSON.stringify({
        ok: true,
        emails,
        twenty: twenty.skipped
          ? { status: 'skipped' }
          : twenty.ok
            ? {
                status: 'synced',
                opportunityId: twenty.data?.opportunityId,
                personId: twenty.data?.personId,
                companyId: twenty.data?.companyId,
              }
            : { status: 'failed' },
      }),
      {
        status: 200,
        headers: { ...getCorsHeaders(origin), 'Content-Type': 'application/json' },
      }
    );
  })
);
