/**
 * Asesor comercial RAG — cliente de la Edge Function `asesor`.
 * Cuando PUBLIC_OLLAMA_URL está configurado, llama a Ollama + Supabase
 * directamente desde el navegador (modo dev local, sin Edge Functions).
 *
 * REGLA RECTORA: asesor comercial, no clínico. Solo recomienda productos
 * recuperados del catálogo y solo afirma datos reales.
 */

import { getSupabaseClient } from './supabase';
import { asesorError, type ErrorAsesor } from './asesor-errors';
import {
  buildAsesorLocalSystemPrompt,
  detectarAccionHandoff,
  inferHandoffFromAssistantText,
  inferHandoffFromUserIntent,
  MAX_HANDOFF_SUMMARY_CHARS as SHARED_MAX_HANDOFF_SUMMARY_CHARS,
} from './asesor-guardrails';
import {
  buildAsesorStaticFallback,
  esConsultaContacto,
  esConsultaSitioOLegal,
  getAsesorKnowledgeBase,
} from './asesor-knowledge';
import { IME_WHATSAPP_DISPLAY } from './contacto-oficial';
import type { Locale } from '../i18n/utils';

export type { AsesorErrorClase, ErrorAsesor } from './asesor-errors';
export { asesorError, copyForAsesorError } from './asesor-errors';

const OLLAMA_URL = (import.meta.env['PUBLIC_OLLAMA_URL'] as string | undefined) ?? '';
const OLLAMA_CHAT_MODEL =
  (import.meta.env['PUBLIC_OLLAMA_CHAT_MODEL'] as string | undefined) ?? 'gemma4:12b';
const OLLAMA_EMBED_MODEL =
  (import.meta.env['PUBLIC_OLLAMA_EMBED_MODEL'] as string | undefined) ?? 'mxbai-embed-large';
export const ASESOR_CLIENT_VERSION = '2026-09-17-imeia-poll-resume-v1';
const MAX_HANDOFF_SUMMARY_CHARS = SHARED_MAX_HANDOFF_SUMMARY_CHARS;
/**
 * Shortlist conversacional: conservamos como máximo tres opciones de la última
 * respuesta del asesor. Es suficiente para comparar sin convertir seguimiento
 * en una nueva búsqueda de catálogo.
 */
const MAX_SHORTLIST_ANCHORS = 3;
const CATALOGO_INDEX_URL: Record<Locale, string> = {
  es: '/data/catalogo-index.es.json',
  en: '/data/catalogo-index.en.json',
};

function buildProductPath(locale: Locale, slug: string): string {
  return locale === 'en' ? `/en/products/${slug}/` : `/es/productos/${slug}/`;
}

function normalizeProductLandingPath(locale: Locale, slug: string, url: string): string {
  const fallback = buildProductPath(locale, slug);
  if (!url) return fallback;
  if (url === fallback.slice(0, -1)) return fallback;
  return url;
}

export interface MensajeAsesor {
  rol: 'usuario' | 'asesor';
  contenido: string;
  timestamp: Date;
}

export type ModoAsesor = 'rag' | 'keyword_degradado' | 'sin_resultados';
export type TipoHandoff = 'whatsapp' | 'cotizacion';

export interface ProductoSugerido {
  slug: string;
  nombre: string;
  imagen: string | null;
  urlLanding: string;
  score: number;
}

export interface AccionHandoff {
  tipo: TipoHandoff;
  resumen: string;
}

export type AsesorPageType =
  | 'home'
  | 'catalog'
  | 'product'
  | 'service'
  | 'knowledge'
  | 'legal'
  | 'contact'
  | 'other';

export interface AsesorNavigationContext {
  locale: Locale;
  current_url: string;
  page_type: AsesorPageType;
  page_title: string;
  product_id: string | null;
  product_slug: string | null;
  product_name: string | null;
  category_id: string | null;
  category_name: string | null;
  visible_product_ids: string[];
  comparison_product_ids: string[];
  quote_list_product_ids: string[];
  cart_product_ids: string[];
  referrer: string;
  session_id: string;
  conversation_id: string;
}

export interface RespuestaAsesor {
  texto: string;
  productos: ProductoSugerido[];
  accionHandoff: AccionHandoff | null;
  modo: ModoAsesor;
}

interface CatalogoPublicadoItem {
  slug: string;
  nombre: string;
  familia: { slug: string; nombre: string };
  tipo: { slug: string; nombre: string } | null;
  descripcion_corta: string;
  imagen_principal: string | null;
  texto_busqueda: string;
}

interface CatalogoPublicadoMatch extends ProductoSugerido {
  descripcionCorta: string;
  familiaNombre: string;
  tipoNombre: string | null;
}

export type ResultadoAsesor =
  | { ok: true; respuesta: RespuestaAsesor }
  | { ok: false; error: ErrorAsesor };

export type AsesorTransport = 'local_ollama' | 'supabase';

interface AsesorApiResponse {
  texto: string;
  productos: Array<{
    slug: string;
    nombre: string;
    imagen: string | null;
    url_landing: string;
    score: number;
  }>;
  accion_handoff: { tipo: TipoHandoff; resumen: string } | null;
  modo: ModoAsesor;
  status?: 'pending' | 'replied';
  turn_id?: string;
}

/** Móvil/middleboxes cortan HTTP largos. Poll corto evita eso. */
export const ASESOR_POLL_INTERVAL_MS = 2_000;
/** Typical routine latency is 30–90s; 180s covers 120s replies with slack. */
export const ASESOR_POLL_DEADLINE_MS = 180_000;

const SESSION_STORAGE_KEY = 'ime_asesor_session';
const HISTORIAL_STORAGE_KEY = 'ime_asesor_historial';
const catalogoPublicadoCache = new Map<Locale, Promise<CatalogoPublicadoItem[]>>();
const QUERY_STOPWORDS = new Set([
  'al',
  'con',
  'de',
  'del',
  'el',
  'en',
  'es',
  'la',
  'las',
  'le',
  'lo',
  'los',
  'me',
  'mi',
  'otros',
  'para',
  'por',
  'que',
  'se',
  'su',
  'sus',
  'un',
  'una',
  'y',
  'and',
  'are',
  'for',
  'of',
  'the',
  'to',
  'with',
]);
/** Tope de mensajes persistidos (8 turnos usuario+asesor = 16 mensajes), acorde
 * al MAX_HISTORIAL_TURNOS del Edge Function asesor. */
const MAX_HISTORIAL_MENSAJES = 16;

/** Identificador de sesión persistido en localStorage, usado para rate-limit y métricas. */
export function getSessionId(): string {
  try {
    const existente = localStorage.getItem(SESSION_STORAGE_KEY);
    if (existente) return existente;
    const nuevo = crypto.randomUUID();
    localStorage.setItem(SESSION_STORAGE_KEY, nuevo);
    return nuevo;
  } catch {
    return crypto.randomUUID();
  }
}

/**
 * Consulta al Asesor RAG. Devuelve un resultado tipado con error explícito
 * (rate-limit, no disponible, error genérico) para que la UI elija el estado adecuado.
 * Si PUBLIC_OLLAMA_URL está configurado, usa Ollama + Supabase directo (modo dev local).
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function isRetryableAsesorPollError(error: ErrorAsesor): boolean {
  return (
    error.clase === 'invoke_abort' || error.clase === 'invoke_timeout' || error.clase === 'generic'
  );
}

/**
 * Mientras un `turn_id` sigue pendiente, 5xx / 504 / cortes de red son
 * transitorios: el turno puede seguir `pending` aunque el poll falle.
 * 403, rate-limit y verificación siguen siendo terminales.
 */
export function isRetryableAsesorTurnPollError(error: ErrorAsesor): boolean {
  return (
    isRetryableAsesorPollError(error) ||
    error.clase === 'agent_timeout' ||
    error.clase === 'agent_unavailable'
  );
}

function attachTurnId(error: ErrorAsesor, turnId: string | undefined): ErrorAsesor {
  if (!turnId || error.turnId) return error;
  return { ...error, turnId };
}

export async function preguntarAsesor(params: {
  mensaje: string;
  historial: MensajeAsesor[];
  locale: Locale;
  turnstileToken?: string | undefined;
  navigationContext?: AsesorNavigationContext | undefined;
  /** Resume an existing turn (retry) instead of inserting a new row. */
  turnId?: string | undefined;
}): Promise<ResultadoAsesor> {
  const fallbackSitio = esConsultaSitioOLegal(params.mensaje)
    ? buildAsesorStaticFallback(params.locale, params.mensaje)
    : null;
  if (fallbackSitio) {
    return {
      ok: true,
      respuesta: {
        texto: fallbackSitio,
        productos: [],
        accionHandoff: esConsultaContacto(params.mensaje)
          ? detectarAccionHandoff({ mensaje: params.mensaje, texto: fallbackSitio })
          : null,
        modo: 'rag',
      },
    };
  }

  const transport = resolveAsesorTransport();

  if (transport === 'local_ollama') {
    try {
      const respuesta = await preguntarAsesorLocal(params);
      return { ok: true, respuesta };
    } catch (err) {
      console.warn('[asesor] Ollama local falló; no se enmascara como asesora', err);
      return { ok: false, error: asesorError('error', 'generic') };
    }
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    console.warn('[asesor] Supabase no configurado');
    return { ok: false, error: asesorError('no_disponible', 'supabase_missing') };
  }

  const sessionId = getSessionId();
  const historial = params.historial.slice(-8).map(m => ({ rol: m.rol, contenido: m.contenido }));
  const resumeTurnId = params.turnId?.trim();

  if (resumeTurnId) {
    return waitForAsesorTurn({
      supabase,
      turnId: resumeTurnId,
      sessionId,
      locale: params.locale,
      immediate: true,
    });
  }

  const started = await invokeAsesorEdge(supabase, {
    mensaje: params.mensaje,
    historial,
    locale: params.locale,
    turnstileToken: params.turnstileToken,
    sessionId,
    navigationContext: params.navigationContext,
  });

  if (!started.ok) {
    if (isRetryableAsesorPollError(started.error)) {
      const resumed = await invokeAsesorEdge(supabase, {
        sessionId,
        locale: params.locale,
        mensaje: params.mensaje,
        resume: true,
      });
      if (resumed.ok) {
        const resumedTurnId = turnIdFromPayload(resumed.data);
        if (resumedTurnId && isPendingPayload(resumed.data)) {
          return waitForAsesorTurn({
            supabase,
            turnId: resumedTurnId,
            sessionId,
            locale: params.locale,
            immediate: true,
          });
        }
        return decodeAsesorPayload(resumed.data, params.locale, resumedTurnId);
      }
    }
    return { ok: false, error: started.error };
  }

  const startedTurnId = turnIdFromPayload(started.data);
  if (isPendingPayload(started.data) && startedTurnId) {
    return waitForAsesorTurn({
      supabase,
      turnId: startedTurnId,
      sessionId,
      locale: params.locale,
      immediate: false,
    });
  }

  return decodeAsesorPayload(started.data, params.locale, startedTurnId);
}

async function waitForAsesorTurn(params: {
  supabase: NonNullable<ReturnType<typeof getSupabaseClient>>;
  turnId: string;
  sessionId: string;
  locale: Locale;
  immediate: boolean;
}): Promise<ResultadoAsesor> {
  const { supabase, turnId, sessionId, locale } = params;
  const deadline = Date.now() + ASESOR_POLL_DEADLINE_MS;
  let skipSleep = params.immediate;

  while (Date.now() < deadline) {
    if (!skipSleep) await sleep(ASESOR_POLL_INTERVAL_MS);
    skipSleep = false;

    const polled = await invokeAsesorEdge(supabase, {
      turnId,
      sessionId,
      locale,
    });

    if (!polled.ok) {
      if (isRetryableAsesorTurnPollError(polled.error)) {
        if (Date.now() < deadline) {
          console.warn('[asesor] poll transitorio, se reintenta', {
            turnId,
            clase: polled.error.clase,
          });
          continue;
        }
        break;
      }
      return { ok: false, error: attachTurnId(polled.error, turnId) };
    }

    if (!isPendingPayload(polled.data)) {
      const decoded = decodeAsesorPayload(polled.data, locale, turnId);
      if (!decoded.ok && isRetryableAsesorTurnPollError(decoded.error)) {
        if (Date.now() < deadline) {
          console.warn('[asesor] poll con payload transitorio, se reintenta', {
            turnId,
            clase: decoded.error.clase,
          });
          continue;
        }
        break;
      }
      return decoded;
    }
  }

  const lastChance = await invokeAsesorEdge(supabase, { turnId, sessionId, locale });
  if (lastChance.ok && !isPendingPayload(lastChance.data)) {
    const decoded = decodeAsesorPayload(lastChance.data, locale, turnId);
    if (decoded.ok || !isRetryableAsesorTurnPollError(decoded.error)) return decoded;
  }
  if (!lastChance.ok && !isRetryableAsesorTurnPollError(lastChance.error)) {
    return { ok: false, error: attachTurnId(lastChance.error, turnId) };
  }

  console.warn('[asesor] poll agotado sin respuesta del agente', { turnId });
  return {
    ok: false,
    error: asesorError('no_disponible', 'agent_poll_timeout', { turnId }),
  };
}

function turnIdFromPayload(data: unknown): string | undefined {
  if (isRecord(data) && typeof data.turn_id === 'string' && data.turn_id) return data.turn_id;
  return undefined;
}

function isPendingPayload(data: unknown): boolean {
  return isRecord(data) && data.status === 'pending';
}

function decodeAsesorPayload(
  data: unknown,
  locale: Locale,
  turnId: string | undefined
): ResultadoAsesor {
  const payloadError = mapAsesorEdgePayloadError(data);
  if (payloadError) {
    console.warn('[asesor] Edge asesor payload de error en 2xx', payloadError);
    return { ok: false, error: attachTurnId(payloadError, turnId) };
  }

  if (!isAsesorSuccessPayload(data)) {
    console.warn('[asesor] Edge asesor sin cuerpo de agente');
    return { ok: false, error: attachTurnId(asesorError('error', 'invalid_payload'), turnId) };
  }

  if (data.modo === 'keyword_degradado') {
    console.warn('[asesor] Edge devolvió keyword_degradado; no se muestra como IMEIA');
    return {
      ok: false,
      error: attachTurnId(asesorError('no_disponible', 'agent_unavailable'), turnId),
    };
  }

  return {
    ok: true,
    respuesta: {
      texto: data.texto,
      productos: (data.productos ?? []).map(p => ({
        slug: p.slug,
        nombre: p.nombre,
        imagen: p.imagen,
        urlLanding: normalizeProductLandingPath(locale, p.slug, p.url_landing),
        score: p.score,
      })),
      accionHandoff: data.accion_handoff,
      modo: data.modo === 'sin_resultados' ? 'sin_resultados' : 'rag',
    },
  };
}

type InvokeAsesorBody = {
  mensaje?: string;
  historial?: { rol: string; contenido: string }[];
  locale: Locale;
  turnstileToken?: string | undefined;
  sessionId: string;
  navigationContext?: AsesorNavigationContext | undefined;
  turnId?: string;
  resume?: boolean;
};

async function invokeAsesorEdge(
  supabase: NonNullable<ReturnType<typeof getSupabaseClient>>,
  body: InvokeAsesorBody
): Promise<{ ok: true; data: unknown } | { ok: false; error: ErrorAsesor }> {
  let data: unknown;
  let error: unknown;
  try {
    ({ data, error } = await supabase.functions.invoke('asesor', { body }));
  } catch (err) {
    const mapped = mapAsesorWidgetException(err);
    console.warn('[asesor] Edge asesor invoke lanzó', {
      clase: mapped.clase,
      poll: Boolean(body.turnId),
    });
    return { ok: false, error: mapped };
  }

  if (error) {
    const payload = coerceAsesorEdgePayload(data);
    const status = extractFunctionsInvokeStatus(error, payload);
    const mapped = mapAsesorInvokeFailure({ status, data: payload, error });
    console.warn('[asesor] Edge asesor error', {
      status,
      tipo: mapped.tipo,
      clase: mapped.clase,
      codes: mapped.codes ?? [],
      poll: Boolean(body.turnId),
    });
    const failed = resultFromMappedEdgeError(mapped, error);
    return { ok: false, error: failed.error };
  }

  return { ok: true, data: coerceAsesorEdgePayload(data) };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** supabase-js sometimes yields the Edge JSON body as a string. */
export function coerceAsesorEdgePayload(data: unknown): unknown {
  if (typeof data !== 'string') return data;
  const trimmed = data.trim();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return data;
  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    return data;
  }
}

function codeFromEdgePayload(data: unknown): string | null {
  const payload = coerceAsesorEdgePayload(data);
  if (!isRecord(payload)) return null;
  if (typeof payload.code === 'string') return payload.code;
  const error = payload.error;
  if (typeof error === 'string') {
    if (/forbidden|verificacion|anti-bot/i.test(error)) return 'FORBIDDEN';
    if (/agent_timeout/i.test(error)) return 'AGENT_TIMEOUT';
    if (/agent_unavailable/i.test(error)) return 'AGENT_UNAVAILABLE';
    if (/not_configured|no configurado/i.test(error)) return 'NOT_CONFIGURED';
    return null;
  }
  if (isRecord(error) && typeof error.code === 'string') return error.code;
  return null;
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.length > 0);
}

function detailsFromEdgePayload(data: unknown): {
  reason?: string;
  errorCodes: string[];
  message?: string;
} {
  const payload = coerceAsesorEdgePayload(data);
  if (!isRecord(payload)) return { errorCodes: [] };
  const error = isRecord(payload.error) ? payload.error : payload;
  const details = isRecord(error.details) ? error.details : {};
  const reason = typeof details.reason === 'string' ? details.reason : undefined;
  const errorCodes = stringList(details.errorCodes);
  const message = typeof error.message === 'string' ? error.message : undefined;
  return {
    ...(reason ? { reason } : {}),
    errorCodes,
    ...(message ? { message } : {}),
  };
}

function isAbortLike(error: unknown): boolean {
  return /AbortError|\baborted\b/i.test(collectErrorMessages(error).join(' '));
}

function isTimeoutLike(error: unknown): boolean {
  const blob = collectErrorMessages(error).join(' ');
  return /TimeoutError|timed? ?out/i.test(blob);
}

function mapForbiddenFailure(data: unknown): ErrorAsesor {
  const details = detailsFromEdgePayload(data);
  const codes = details.errorCodes;
  const blob = `${details.reason ?? ''} ${details.message ?? ''} ${codes.join(' ')}`;
  if (/Turno no pertenece|sesion/i.test(details.message ?? '')) {
    return asesorError('error', 'session_forbidden');
  }
  if (details.reason === 'missing_token' || codes.includes('missing_token')) {
    return asesorError('verificacion', 'missing_token', { codes });
  }
  if (details.reason === 'not_configured' || /not_configured/i.test(blob)) {
    return asesorError('verificacion', 'turnstile_not_configured', { codes });
  }
  if (codes.includes('siteverify_timeout') || /siteverify_timeout/i.test(blob)) {
    return asesorError('verificacion', 'siteverify_timeout', { codes });
  }
  return asesorError('verificacion', 'turnstile_forbidden', { codes });
}

function statusFromUnknown(value: unknown): number | null {
  if (typeof Response !== 'undefined' && value instanceof Response) return value.status;
  if (isRecord(value) && typeof value.status === 'number') return value.status;
  return null;
}

function collectErrorMessages(error: unknown, depth = 0): string[] {
  if (depth > 5 || error == null) return [];
  if (typeof error === 'string') return [error];
  const messages: string[] = [];
  if (error instanceof Error) {
    messages.push(error.name, error.message);
    messages.push(...collectErrorMessages(error.cause, depth + 1));
  }
  if (isRecord(error)) {
    if (typeof error.name === 'string') messages.push(error.name);
    if (typeof error.message === 'string') messages.push(error.message);
    messages.push(...collectErrorMessages(error.cause, depth + 1));
    messages.push(...collectErrorMessages(error.context, depth + 1));
  }
  return messages;
}

export function mapAsesorWidgetException(error: unknown): ErrorAsesor {
  const blob = collectErrorMessages(error).join(' ');
  if (/turnstile/i.test(blob)) return asesorError('verificacion', 'turnstile_client');
  if (/AbortError|\baborted\b/i.test(blob)) return asesorError('no_disponible', 'invoke_abort');
  if (/timed? ?out/i.test(blob)) return asesorError('no_disponible', 'invoke_timeout');
  return asesorError('error', 'generic');
}

function isAsesorSuccessPayload(data: unknown): data is AsesorApiResponse {
  if (!isRecord(data) || data.error) return false;
  if (typeof data.texto !== 'string' || !data.texto.trim()) return false;
  const modo = data.modo;
  return (
    modo == null || modo === 'rag' || modo === 'keyword_degradado' || modo === 'sin_resultados'
  );
}

/** Status of a failed `functions.invoke`, including when `context` is not a Response instance. */
export function extractFunctionsInvokeStatus(error: unknown, data: unknown): number | null {
  const code = codeFromEdgePayload(data);
  if (code === 'FORBIDDEN') return 403;
  if (code === 'NOT_CONFIGURED' || code === 'AGENT_UNAVAILABLE') return 503;
  if (code === 'AGENT_TIMEOUT') return 504;
  if (code === 'RATE_LIMITED') return 429;

  const directStatus = statusFromUnknown(error);
  if (directStatus !== null) return directStatus;

  if (isRecord(error)) {
    const contextStatus = statusFromUnknown(error.context);
    if (contextStatus !== null) return contextStatus;
  }

  const blob = collectErrorMessages(error).join(' ');
  if (/403|forbidden|anti-bot|verificacion/i.test(blob)) return 403;
  if (/429|rate.?limit/i.test(blob)) return 429;
  if (/504|timed? ?out|AbortError/i.test(blob)) return 504;
  if (/503|not.?configured|unavailable/i.test(blob)) return 503;
  return null;
}

export function mapAsesorEdgeStatus(status: number | null): ErrorAsesor {
  return mapAsesorInvokeFailure({ status, data: null, error: null });
}

export function mapAsesorInvokeFailure(params: {
  status: number | null;
  data: unknown;
  error: unknown;
}): ErrorAsesor {
  const code = codeFromEdgePayload(params.data);

  if (code === 'RATE_LIMITED' || params.status === 429) {
    return asesorError('rate_limited', 'rate_limited', { retryAfterSegundos: null });
  }
  if (code === 'AGENT_TIMEOUT') {
    return asesorError('no_disponible', 'agent_timeout');
  }
  if (code === 'AGENT_UNAVAILABLE') {
    return asesorError('no_disponible', 'agent_unavailable');
  }
  if (code === 'NOT_CONFIGURED') {
    const details = detailsFromEdgePayload(params.data);
    const msg = `${details.reason ?? ''} ${details.message ?? ''}`;
    if (/not_configured|no configurado|BLOQUEANTE_BACKEND|TURNSTILE/i.test(msg)) {
      return asesorError('verificacion', 'turnstile_not_configured');
    }
    return asesorError('no_disponible', 'agent_unavailable');
  }
  if (code === 'FORBIDDEN' || params.status === 403) {
    return mapForbiddenFailure(params.data);
  }
  if (isAbortLike(params.error)) {
    return asesorError('no_disponible', 'invoke_abort');
  }
  if (isTimeoutLike(params.error)) {
    return asesorError('no_disponible', 'invoke_timeout');
  }
  if (params.status === 504) return asesorError('no_disponible', 'agent_timeout');
  if (params.status === 503) return asesorError('no_disponible', 'agent_unavailable');
  return asesorError('error', 'generic');
}

function mapAsesorEdgePayloadError(data: unknown): ErrorAsesor | null {
  const code = codeFromEdgePayload(data);
  if (!code) return null;
  return mapAsesorInvokeFailure({ status: null, data, error: null });
}

function resultFromMappedEdgeError(
  mapped: ErrorAsesor,
  error: unknown
): { ok: false; error: ErrorAsesor } {
  if (mapped.tipo === 'rate_limited') {
    const retryAfter = retryAfterFromInvokeError(error);
    return {
      ok: false,
      error: asesorError('rate_limited', 'rate_limited', { retryAfterSegundos: retryAfter }),
    };
  }
  return { ok: false, error: mapped };
}

function retryAfterFromInvokeError(error: unknown): number | null {
  const context = isRecord(error) ? error.context : undefined;
  if (!context || typeof context !== 'object') return null;
  const headers = (context as { headers?: { get?: (name: string) => string | null } }).headers;
  const retryAfter = headers?.get?.('Retry-After');
  if (typeof retryAfter !== 'string' || retryAfter === '') return null;
  const parsed = Number(retryAfter);
  return Number.isFinite(parsed) ? parsed : null;
}

export function resolveAsesorTransport(
  hostname?: string,
  options?: { hasLocalOllamaUrl?: boolean }
): AsesorTransport {
  if (shouldUseLocalOllama(hostname, options?.hasLocalOllamaUrl)) return 'local_ollama';
  return 'supabase';
}

function getBrowserHostname(hostname?: string): string | null {
  if (hostname) return hostname.toLowerCase();
  if (typeof window === 'undefined') return null;
  return window.location.hostname.toLowerCase();
}

function shouldUseLocalOllama(hostname?: string, hasLocalOllamaUrl = Boolean(OLLAMA_URL)): boolean {
  if (!hasLocalOllamaUrl) return false;
  const browserHostname = getBrowserHostname(hostname);
  if (!browserHostname) return false;
  return ['localhost', '127.0.0.1', '::1'].includes(browserHostname);
}

export function parseStructuredAsesorResponse(texto: string, _locale: Locale) {
  try {
    const parsed = JSON.parse(extraerJsonOllama(texto)) as {
      texto?: unknown;
      productos_citados?: unknown;
      accion_handoff?: unknown;
    };
    const contenido =
      typeof parsed.texto === 'string' && parsed.texto.trim() ? parsed.texto.trim() : texto.trim();
    const productosCitados = Array.isArray(parsed.productos_citados)
      ? parsed.productos_citados.filter((slug): slug is string => typeof slug === 'string')
      : [];
    const handoff = parsed.accion_handoff;
    const accionHandoff =
      handoff &&
      typeof handoff === 'object' &&
      (((handoff as { tipo?: unknown }).tipo === 'whatsapp' &&
        typeof (handoff as { resumen?: unknown }).resumen === 'string') ||
        ((handoff as { tipo?: unknown }).tipo === 'cotizacion' &&
          typeof (handoff as { resumen?: unknown }).resumen === 'string'))
        ? {
            tipo: (handoff as { tipo: TipoHandoff }).tipo,
            resumen: String((handoff as { resumen: string }).resumen)
              .trim()
              .slice(0, MAX_HANDOFF_SUMMARY_CHARS),
          }
        : null;

    return {
      texto: contenido,
      productosCitados,
      accionHandoff,
    };
  } catch {
    const productosCitados = Array.from(
      texto.matchAll(/\[[^\]]+\]\((\/(?:es\/productos|en\/products)\/([a-z0-9-]+))\)/g),
      match => match[2]!
    );
    const accionHandoff = detectarAccionHandoff({
      mensaje: texto,
      texto,
      resumen: texto.trim().slice(0, MAX_HANDOFF_SUMMARY_CHARS),
    });

    return {
      texto: texto.trim(),
      productosCitados,
      accionHandoff,
    };
  }
}

/** Limpia el contenido de la conversación persistida (no la sessionId de rate-limit/métricas). */
export function resetHistorial(): void {
  try {
    sessionStorage.removeItem(HISTORIAL_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function resetCatalogoPublicadoCache(): void {
  catalogoPublicadoCache.clear();
}

/**
 * Persiste el historial de la conversación actual en sessionStorage (por
 * pestaña, se pierde al cerrarla — evita que sobreviva indefinidamente como
 * localStorage). Antes esta función no existía y una recarga de página
 * perdía todo el contexto de la conversación sin aviso.
 */
export function guardarHistorial(historial: MensajeAsesor[]): void {
  try {
    const recortado = historial.slice(-MAX_HISTORIAL_MENSAJES);
    sessionStorage.setItem(HISTORIAL_STORAGE_KEY, JSON.stringify(recortado));
  } catch {
    // ignore (modo privado, cuota excedida, etc.)
  }
}

export function obtenerHistorial(): MensajeAsesor[] {
  try {
    const raw = sessionStorage.getItem(HISTORIAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<{
      rol: 'usuario' | 'asesor';
      contenido: string;
      timestamp: string;
    }>;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is { rol: 'usuario' | 'asesor'; contenido: string; timestamp: string } =>
          !!item &&
          (item.rol === 'usuario' || item.rol === 'asesor') &&
          typeof item.contenido === 'string'
      )
      .map(item => ({
        rol: item.rol,
        contenido: item.contenido,
        timestamp: new Date(item.timestamp),
      }));
  } catch {
    return [];
  }
}

function inferHandoffType(texto: string): TipoHandoff | null {
  return inferHandoffFromAssistantText(texto) ?? inferHandoffFromUserIntent(texto);
}

function buildHandoffSummary(params: { mensaje: string; historial: MensajeAsesor[] }): string {
  const turns = [...params.historial, { rol: 'usuario' as const, contenido: params.mensaje }]
    .filter(turno => turno.rol === 'usuario')
    .slice(-4)
    .map(turno => turno.contenido.trim())
    .filter(Boolean);
  return turns.join(' | ').slice(0, MAX_HANDOFF_SUMMARY_CHARS);
}

function normalizarAccionHandoff(
  accionHandoff: AccionHandoff | null,
  params: { mensaje: string; historial: MensajeAsesor[] },
  texto: string
): AccionHandoff | null {
  if (accionHandoff?.tipo) {
    return {
      tipo: accionHandoff.tipo,
      resumen:
        accionHandoff.resumen?.trim().slice(0, MAX_HANDOFF_SUMMARY_CHARS) ||
        buildHandoffSummary(params),
    };
  }
  return detectarAccionHandoff({
    mensaje: params.mensaje,
    texto,
    resumen: buildHandoffSummary(params),
  });
}

async function cargarCatalogoPublicado(locale: Locale): Promise<CatalogoPublicadoItem[]> {
  if (typeof fetch !== 'function') return [];

  let promise = catalogoPublicadoCache.get(locale);
  if (!promise) {
    promise = fetch(CATALOGO_INDEX_URL[locale], {
      headers: { Accept: 'application/json' },
    })
      .then(async response => {
        if (!response.ok) return [];
        const data = (await response.json()) as unknown;
        if (!Array.isArray(data)) return [];
        return data.filter(
          (item): item is CatalogoPublicadoItem =>
            !!item &&
            typeof item === 'object' &&
            typeof (item as { slug?: unknown }).slug === 'string' &&
            typeof (item as { nombre?: unknown }).nombre === 'string'
        );
      })
      .catch(() => []);
    catalogoPublicadoCache.set(locale, promise);
  }

  return promise;
}

function tokenizarConsulta(texto: string): string[] {
  return normalizeSearchText(texto)
    .split(' ')
    .map(token => token.trim())
    .filter(token => token.length >= 2 && !QUERY_STOPWORDS.has(token));
}

function detectarIntencionCatalogo(texto: string): {
  infusion: boolean;
  camaDomiciliaria: boolean;
} {
  const normalizado = normalizeSearchText(texto);
  return {
    infusion: /\b(infusion|bomba|bombas|jeringa|jeringas|volumetrica|microdosis|uci)\b/.test(
      normalizado
    ),
    camaDomiciliaria: /\b(cama|camas|domicilio|domiciliaria|domiciliario|homecare|bed|beds)\b/.test(
      normalizado
    ),
  };
}

function esProductoTerapiaInfusion(item: CatalogoPublicadoItem): boolean {
  const nombre = normalizeSearchText(item.nombre);
  const familia = normalizeSearchText(item.familia.nombre);
  const tipo = normalizeSearchText(item.tipo?.nombre ?? '');
  const descripcion = normalizeSearchText(item.descripcion_corta);

  return (
    familia.includes('terapia de infusion') ||
    tipo.includes('bombas de infusion') ||
    tipo.includes('bombas de jeringa') ||
    nombre.includes('bomba de infusion') ||
    nombre.includes('bomba de jeringa') ||
    nombre.includes('volumetrica') ||
    descripcion.includes('microdosis') ||
    descripcion.includes('infusion')
  );
}

function esFalsoPositivoInfusion(item: CatalogoPublicadoItem): boolean {
  const searchable = normalizeSearchText(
    [item.nombre, item.familia.nombre, item.tipo?.nombre ?? '', item.descripcion_corta].join(' ')
  );

  return (
    searchable.includes('bomba de calor') ||
    searchable.includes('cuna de calor') ||
    searchable.includes('calor radiante') ||
    searchable.includes('carro de infusion') ||
    searchable.includes('carros de infusion') ||
    searchable.includes('desinfeccion') ||
    searchable.includes('esteriliz') ||
    searchable.includes('control de infecciones') ||
    searchable.includes('mobiliario')
  );
}

function puntuarCatalogoPublicado(item: CatalogoPublicadoItem, consulta: string): number {
  const consultaNormalizada = normalizeSearchText(consulta);
  const tokens = tokenizarConsulta(consulta);
  if (!consultaNormalizada || tokens.length === 0) return 0;
  const intencion = detectarIntencionCatalogo(consulta);

  const nombre = normalizeSearchText(item.nombre);
  const familia = normalizeSearchText(item.familia.nombre);
  const tipo = normalizeSearchText(item.tipo?.nombre ?? '');
  const descripcion = normalizeSearchText(item.descripcion_corta);
  const searchable = item.texto_busqueda || [nombre, familia, tipo, descripcion].join(' ');

  let score = 0;
  if (searchable.includes(consultaNormalizada)) score += 220;

  for (const token of tokens) {
    if (nombre === token) score += 80;
    else if (nombre.includes(token)) score += 55;

    if (tipo === token) score += 60;
    else if (tipo.includes(token)) score += 40;

    if (familia === token) score += 45;
    else if (familia.includes(token)) score += 30;

    if (descripcion.includes(token)) score += 18;
    if (searchable.includes(token)) score += 12;
  }

  if (
    tokens.some(token => ['cama', 'camas', 'bed', 'beds'].includes(token)) &&
    nombre.includes('cama')
  ) {
    score += 120;
  }

  if (
    tokens.some(token =>
      ['domicilio', 'domiciliario', 'home', 'homecare', 'domiciliary'].includes(token)
    ) &&
    searchable.includes('domicili')
  ) {
    score += 160;
  }

  if (intencion.infusion) {
    const pareceTerapiaInfusion = esProductoTerapiaInfusion(item);
    const candidatoNoEquivalente = esFalsoPositivoInfusion(item);

    if (pareceTerapiaInfusion) score += 260;
    if (tokens.some(token => token === 'bomba' || token === 'bombas') && nombre.includes('bomba')) {
      score += 90;
    }
    if (consultaNormalizada.includes('infusion') && pareceTerapiaInfusion) score += 100;
    if (consultaNormalizada.includes('jeringa') && tipo.includes('jeringa')) score += 140;
    if (consultaNormalizada.includes('volumetrica') && nombre.includes('volumetrica')) score += 140;
    if (consultaNormalizada.includes('uci') && descripcion.includes('uci')) score += 90;
    if (candidatoNoEquivalente) score -= 600;
    if (!pareceTerapiaInfusion) score -= 260;
  }

  if (intencion.camaDomiciliaria) {
    const pareceCamaDomiciliaria =
      nombre.includes('cama') &&
      (nombre.includes('domicili') || tipo.includes('domicili') || descripcion.includes('casa'));
    if (pareceCamaDomiciliaria) score += 180;
  }

  return score;
}

function buscarProductosMencionadosExplicitamente(
  items: CatalogoPublicadoItem[],
  mensaje: string
): CatalogoPublicadoItem[] {
  const consultaNormalizada = ` ${normalizeSearchText(mensaje)} `;
  if (!consultaNormalizada.trim()) return [];

  return items.filter(item => {
    const slug = normalizeSearchText(item.slug);
    const nombre = normalizeSearchText(item.nombre);
    const nombreTokens = nombre.split(' ').filter(token => token.length >= 3);
    const codigos = nombreTokens.filter(token => /^(?=.*\d)[a-z0-9]{2,}$/.test(token));
    const frasesCodigo = [slug, nombre]
      .flatMap(texto => {
        const tokens = texto.split(' ').filter(Boolean);
        return tokens.slice(0, -1).map((token, index) => `${token} ${tokens[index + 1]}`);
      })
      .filter(
        frase => /[a-z]/.test(frase) && /\d/.test(frase) && frase.replace(/\s+/g, '').length >= 4
      );

    if (slug && consultaNormalizada.includes(` ${slug} `)) return true;
    if (nombre && nombre.length >= 8 && consultaNormalizada.includes(` ${nombre} `)) return true;

    return (
      codigos.some(codigo => consultaNormalizada.includes(` ${codigo} `)) ||
      frasesCodigo.some(frase => consultaNormalizada.includes(` ${frase} `))
    );
  });
}

function perteneceAlMismoGrupoCatalogo(
  item: CatalogoPublicadoItem,
  productosBase: CatalogoPublicadoItem[]
): boolean {
  return productosBase.some(
    base =>
      item.slug === base.slug ||
      item.tipo?.slug === base.tipo?.slug ||
      item.familia.slug === base.familia.slug
  );
}

async function buscarCatalogoPublicado(
  mensaje: string,
  locale: Locale
): Promise<CatalogoPublicadoMatch[]> {
  const items = await cargarCatalogoPublicado(locale);
  if (items.length === 0) return [];
  const intencion = detectarIntencionCatalogo(mensaje);
  const productosExplicitos = buscarProductosMencionadosExplicitamente(items, mensaje);

  let matches = items
    .map(item => ({ item, score: puntuarCatalogoPublicado(item, mensaje) }))
    .map(match => ({
      ...match,
      score: productosExplicitos.some(producto => producto.slug === match.item.slug)
        ? match.score + 500
        : match.score,
    }))
    .filter(match => match.score >= 70)
    .sort((a, b) => b.score - a.score);

  if (productosExplicitos.length > 0) {
    matches = matches.filter(
      ({ item, score }) => score >= 110 && perteneceAlMismoGrupoCatalogo(item, productosExplicitos)
    );
  }

  if (intencion.infusion) {
    matches = matches.filter(
      ({ item, score }) =>
        score >= 120 && esProductoTerapiaInfusion(item) && !esFalsoPositivoInfusion(item)
    );
  }

  // Dedupe same display name (catalog sometimes has near-duplicate entries).
  const seenNames = new Set<string>();
  const deduped: typeof matches = [];
  for (const match of matches) {
    const key = normalizeSearchText(match.item.nombre);
    if (seenNames.has(key)) continue;
    seenNames.add(key);
    deduped.push(match);
  }

  return deduped.slice(0, 4).map(({ item, score }, index) => ({
    slug: item.slug,
    nombre: item.nombre,
    imagen: item.imagen_principal,
    urlLanding: buildProductPath(locale, item.slug),
    score: Math.min(1, Math.max(0.55, score / 300)) - index * 0.03,
    descripcionCorta: item.descripcion_corta,
    familiaNombre: item.familia.nombre,
    tipoNombre: item.tipo?.nombre ?? null,
  }));
}

/** Follow-ups that must reuse prior shortlist — never re-search adjectives alone. */
export function esSeguimientoDeShortlist(mensaje: string): boolean {
  const t = normalizeSearchText(mensaje);
  // "Cuál es el mejor de los dos?" / "cuál recomiendas entre esas"
  const comparativeAsk =
    /\b(cual|que|which|what)\b/.test(t) &&
    /\b(mejor|peor|mas|recomend|conviene|elig|prefier|versatil|completo|completa|adecuado|adecuada)\b/.test(
      t
    );
  const amongOptions =
    /\b(de los dos|de las dos|de los 2|de las 2|los dos|las dos|de los tres|de las tres|de los 3|de las 3|los tres|las tres|entre (esos|estas|esas|ellos|ellas)|esas opciones|estas opciones|los sugeridos|of the (two|three)|of those)\b/.test(
      t
    );
  const ordinalPick = /\b(el|la) (primer[oa]|segund[oa]|tercer[oa])\b/.test(t);
  const compareVerb = /\b(compara|comparacion|diferencia entre|diferencias entre)\b/.test(t);
  const patterns = [
    'mas completo',
    'mas versatil',
    'mas versatil y completo',
    'el mas completo',
    'el mas versatil',
    'la mas completa',
    'la mas versatil',
    'el mejor',
    'la mejor',
    'mejor de los',
    'mejor de las',
    'mejor de esos',
    'mejor de estas',
    'mejor opcion',
    'cual es el mas',
    'cual es la mas',
    'cual es el mejor',
    'cual es la mejor',
    'cual recomiendas',
    'cual me conviene',
    'cual elijo',
    'mas adecuado',
    'mas adecuada',
    'which is the most',
    'which is better',
    'most complete',
    'most versatile',
    'best of the',
  ];
  return (
    comparativeAsk ||
    amongOptions ||
    ordinalPick ||
    compareVerb ||
    patterns.some(p => t.includes(p))
  );
}

function extraerNombresProductosDeTexto(contenido: string): string[] {
  const names: string[] = [];
  // Normalize NBSP / odd spaces from pasted chat UIs before parsing numbered lists.
  const normalized = contenido.replace(/\u00a0/g, ' ').replace(/\r/g, '');
  const numbered = /^\s*\d+\.\s*(?:\*\*|__)?(.+?)(?:\*\*|__)?\s*(?:—|–|-|:)\s+/gm;
  for (const match of normalized.matchAll(numbered)) {
    const name = match[1]?.trim();
    if (name && name.length >= 4 && !names.includes(name)) names.push(name);
  }
  return names;
}

function extraerSlugsDeTexto(contenido: string): string[] {
  const slugs: string[] = [];
  const re = /\/(?:es\/productos|en\/products)\/([a-z0-9-]+)/gi;
  for (const match of contenido.matchAll(re)) {
    const slug = match[1]?.toLowerCase();
    if (slug && !slugs.includes(slug)) slugs.push(slug);
  }
  return slugs.slice(0, MAX_SHORTLIST_ANCHORS);
}

function resolverNombreExactoDeShortlist(
  items: CatalogoPublicadoItem[],
  nombre: string
): CatalogoPublicadoItem | null {
  const normalizado = normalizeSearchText(nombre);
  if (!normalizado) return null;

  // No usamos includes: "Monitor X" no puede anclar arbitrariamente
  // "Monitor X Plus". Si el nombre no identifica un único producto, no se
  // recupera y se pide confirmación de la shortlist.
  const coincidencias = items.filter(item => normalizeSearchText(item.nombre) === normalizado);
  return coincidencias.length === 1 ? coincidencias[0]! : null;
}

async function recuperarShortlistDelHistorial(
  historial: MensajeAsesor[],
  locale: Locale
): Promise<CatalogoPublicadoItem[]> {
  const items = await cargarCatalogoPublicado(locale);
  if (items.length === 0) return [];

  for (const msg of [...historial].reverse()) {
    if (msg.rol !== 'asesor') continue;
    const names = extraerNombresProductosDeTexto(msg.contenido);
    const slugs = extraerSlugsDeTexto(msg.contenido);
    if (names.length === 0 && slugs.length === 0) continue;

    const found: CatalogoPublicadoItem[] = [];
    for (const slug of slugs) {
      const hit = items.find(item => item.slug === slug);
      if (hit && !found.some(f => f.slug === hit.slug)) found.push(hit);
    }
    for (const name of names) {
      const hit = resolverNombreExactoDeShortlist(items, name);
      if (hit && !found.some(f => f.slug === hit.slug)) found.push(hit);
    }
    if (found.length > 0) return found.slice(0, MAX_SHORTLIST_ANCHORS);
  }
  return [];
}

function buildShortlistComparisonResponse(params: {
  shortlist: CatalogoPublicadoItem[];
  mensaje: string;
  historial: MensajeAsesor[];
  locale: Locale;
}): RespuestaAsesor {
  const intent = params.historial
    .filter(h => h.rol === 'usuario' && !esSeguimientoDeShortlist(h.contenido))
    .map(h => h.contenido)
    .join(' ');

  const ranked = params.shortlist
    .map(item => {
      const intentScore = intent ? puntuarCatalogoPublicado(item, intent) : 0;
      const completenessBoost = Math.min(90, (item.descripcion_corta?.length ?? 0) / 2);
      return { item, score: intentScore + completenessBoost };
    })
    .sort((a, b) => b.score - a.score);

  const winner = ranked[0]!.item;
  const lineas = params.shortlist.map((producto, index) => {
    const detalle =
      producto.descripcion_corta ||
      producto.tipo?.nombre ||
      producto.familia.nombre ||
      producto.slug;
    return `${index + 1}. **${producto.nombre}** — ${detalle}`;
  });

  const texto =
    params.locale === 'en'
      ? [
          `Of the options I already suggested, the most complete/versatile fit for your need is **${winner.nombre}**: ${winner.descripcion_corta || winner.tipo?.nombre || ''}`,
          '',
          'Shortlist comparison (same options only):',
          ...lineas,
          '',
          `If you want, we can prepare a quote or continue on WhatsApp (${IME_WHATSAPP_DISPLAY}).`,
        ].join('\n')
      : [
          `De las opciones que ya le sugerí, la más completa/versátil para lo que plantea es **${winner.nombre}**: ${winner.descripcion_corta || winner.tipo?.nombre || ''}`,
          '',
          'Comparación de la misma shortlist (sin cambiar de línea):',
          ...lineas,
          '',
          `Si quiere, armamos la cotización o seguimos por WhatsApp (${IME_WHATSAPP_DISPLAY}).`,
        ].join('\n');

  const tipo = inferHandoffType(params.mensaje);
  return {
    texto,
    productos: params.shortlist.map((item, index) => ({
      slug: item.slug,
      nombre: item.nombre,
      imagen: item.imagen_principal,
      urlLanding: buildProductPath(params.locale, item.slug),
      score: Math.max(0.55, 0.95 - index * 0.05),
    })),
    accionHandoff: tipo
      ? normalizarAccionHandoff({ tipo, resumen: buildHandoffSummary(params) }, params, texto)
      : normalizarAccionHandoff(
          { tipo: 'cotizacion', resumen: buildHandoffSummary(params) },
          params,
          texto
        ),
    // Intentionally not keyword_degradado: this is conversation-anchored, not a fresh search.
    modo: 'rag',
  };
}

function buildCatalogoPublicadoFollowUp(locale: Locale, mensaje: string): string {
  const normalizado = normalizeSearchText(mensaje);

  if (locale === 'en') {
    if (normalizado.includes('bed') || normalizado.includes('home')) {
      return 'If you tell us whether this is for recovery at home, long-term care or reduced mobility, we can narrow down which option fits best.';
    }
    return 'If you share the intended service or use scenario, we can narrow down which of these options fits best without overcomplicating the process.';
  }

  if (normalizado.includes('cama') || normalizado.includes('domicili')) {
    return 'Si nos cuenta si la necesita para recuperación en casa, cuidado prolongado o apoyo a movilidad, le acotamos enseguida cuál encaja mejor.';
  }

  return 'Si nos comparte el entorno de uso o el servicio clínico, le afinamos cuál de estas opciones encaja mejor sin convertir esto en un cuestionario.';
}

function renderCatalogoPublicadoTexto(
  productos: CatalogoPublicadoMatch[],
  locale: Locale,
  mensaje: string
): string {
  const consultaNormalizada = normalizeSearchText(mensaje);
  const preguntaExistencia =
    /\b(tienen|tienes|hay|manejan|cuentan con|disponen de|do you have|have you got)\b/i.test(
      mensaje
    );
  const apertura =
    locale === 'en'
      ? preguntaExistencia
        ? 'Yes, these catalog options fit what you are looking for:'
        : 'These catalog options best match what you are looking for:'
      : preguntaExistencia
        ? 'Sí, en nuestro catálogo tenemos estas opciones que encajan con lo que busca:'
        : 'Estas son las opciones de nuestro catálogo que mejor encajan con lo que plantea:';

  const lineas = productos.map((producto, index) => {
    const detalle =
      producto.descripcionCorta || producto.tipoNombre || producto.familiaNombre || producto.slug;
    return `${index + 1}. **${producto.nombre}** — ${detalle}`;
  });

  const followUp =
    productos.length >= 3 && consultaNormalizada.includes('compar')
      ? locale === 'en'
        ? 'If you want, we can compare the two most suitable options directly and explain the practical difference.'
        : 'Si quiere, comparamos directamente las dos opciones más adecuadas y le explicamos la diferencia práctica.'
      : buildCatalogoPublicadoFollowUp(locale, mensaje);

  return [apertura, '', ...lineas, '', followUp].join('\n');
}

function esSeguimientoPuroSinProducto(mensaje: string): boolean {
  let rest = normalizeSearchText(mensaje);
  const frases = [
    'mas completo',
    'mas versatil',
    'mas versatil y completo',
    'el mas completo',
    'el mas versatil',
    'la mas completa',
    'la mas versatil',
    'cual es el mas',
    'cual es la mas',
    'cual es el mejor',
    'cual es la mejor',
    'el mejor',
    'la mejor',
    'mejor de los',
    'mejor de las',
    'mejor de esos',
    'mejor de estas',
    'de los dos',
    'de las dos',
    'de los 2',
    'de las 2',
    'los dos',
    'las dos',
    'de los tres',
    'de los 3',
    'los tres',
    'los 3',
    'los sugeridos',
    'entre esos',
    'entre estos',
    'entre estas',
    'entre esas',
    'entre las tres',
    'entre las 3',
    'cual recomiendas',
    'cual me conviene',
    'cual elijo',
    'compara',
    'comparacion',
    'diferencia entre',
    'el primero',
    'el segundo',
    'el tercero',
    'esa opcion',
    'esas opciones',
    'esas tres',
    'esos tres',
    'de esas opciones',
    'de estas opciones',
    'mejor opcion',
    'mas adecuado',
    'mas adecuada',
    'which is the most',
    'which is better',
    'most complete',
    'most versatile',
    'of the three',
    'of the two',
    'of those',
    'best of the',
    'cual',
    'cuales',
    'que',
    'me',
    'dijo',
    'sugirio',
    'sugeriste',
    'opciones',
    'productos',
    'please',
    'which',
    'what',
    'mejor',
    'peor',
  ];
  for (const frase of frases) {
    rest = rest.split(frase).join(' ');
  }
  const tokens = rest.split(/\s+/).filter(token => token.length >= 4);
  return tokens.length === 0;
}

async function buildCatalogoPublicadoFallbackResponse(params: {
  mensaje: string;
  historial: MensajeAsesor[];
  locale: Locale;
}): Promise<RespuestaAsesor | null> {
  // "¿Cuál es el más versátil?" must NOT keyword-search adjectives (→ wrong lines).
  if (esSeguimientoDeShortlist(params.mensaje)) {
    const shortlist = await recuperarShortlistDelHistorial(params.historial, params.locale);
    if (shortlist.length > 0) {
      return buildShortlistComparisonResponse({
        shortlist,
        mensaje: params.mensaje,
        historial: params.historial,
        locale: params.locale,
      });
    }
    if (esSeguimientoPuroSinProducto(params.mensaje)) {
      const texto =
        params.locale === 'en'
          ? 'To say which option is most complete I need to stick to the products already suggested. Can you confirm the shortlist from my previous message?'
          : 'Para indicar cuál es la más completa/versátil debo anclarme a las opciones ya sugeridas. ¿Me confirma la shortlist del mensaje anterior?';
      return {
        texto,
        productos: [],
        accionHandoff: normalizarAccionHandoff(
          { tipo: 'whatsapp', resumen: buildHandoffSummary(params) },
          params,
          texto
        ),
        modo: 'rag',
      };
    }
    // e.g. "compara bombas de infusión" with empty history → normal search below
  }

  const productos = await buscarCatalogoPublicado(params.mensaje, params.locale);
  if (productos.length === 0) return null;

  const texto = renderCatalogoPublicadoTexto(productos, params.locale, params.mensaje);
  const tipo = inferHandoffType(params.mensaje);

  return {
    texto,
    productos: productos.map(
      ({ slug, nombre, imagen, urlLanding, score }): ProductoSugerido => ({
        slug,
        nombre,
        imagen,
        urlLanding,
        score,
      })
    ),
    accionHandoff: tipo
      ? normalizarAccionHandoff({ tipo, resumen: buildHandoffSummary(params) }, params, texto)
      : null,
    modo: 'keyword_degradado',
  };
}

/**
 * Matcher de catálogo publicado. NO se usa en el transporte supabase/producción:
 * un fallo de Edge, Turnstile o del agente debe ser error honesto, no shortlist
 * consultiva (lo que el usuario percibe como “Hermes”). Se conserva para tests
 * de relevancia del índice estático y para no perder esa lógica.
 */
export async function buildResilientFallbackResponse(params: {
  mensaje: string;
  historial: MensajeAsesor[];
  locale: Locale;
}): Promise<RespuestaAsesor | null> {
  const esConsultaSitio = esConsultaSitioOLegal(params.mensaje);
  if (esConsultaSitio) return null;

  const catalogoFallback = await buildCatalogoPublicadoFallbackResponse(params);
  if (catalogoFallback) return catalogoFallback;

  return null;
}

// ── Modo local Ollama (dev sin Edge Functions) ────────────────────────────────

interface ProductoMatch {
  id: string;
  slug: string;
  nombre_es: string;
  nombre_en: string | null;
  descripcion_corta_es: string | null;
  descripcion_corta_en: string | null;
  imagen_principal: string | null;
  tipo_comercial: string;
  score: number;
  sku?: string | null;
  disponible?: boolean | null;
  stock_estado?: string | null;
  invima_estado?: string | null;
  invima_rs?: string | null;
  invima_vigencia?: string | null;
}

interface ProductoDetalle {
  slug: string;
  descripcion_larga_es: string | null;
  descripcion_larga_en: string | null;
  especificaciones: Array<{ clave?: string; valor?: string; grupo?: string }> | null;
  aplicaciones_es: string[] | null;
  aplicaciones_en: string[] | null;
}

interface ArticuloMatch {
  slug: string;
  titulo_es: string;
  titulo_en: string | null;
  cuerpo_es: string | null;
  cuerpo_en: string | null;
  score: number;
}

const COMPARE_QUERY_REGEX =
  /\b(compara|comparar|comparativa|comparacion|vs|versus|diferencias?)\b/i;

function stripThink(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}

function extraerJsonOllama(content: string): string {
  const inicio = content.indexOf('{');
  const fin = content.lastIndexOf('}');
  if (inicio === -1 || fin === -1 || fin < inicio) return content;
  return content.slice(inicio, fin + 1);
}

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function esConsultaComparativa(texto: string): boolean {
  return COMPARE_QUERY_REGEX.test(texto);
}

async function buscarProductosPorNombreEnMensaje(
  supabase: NonNullable<ReturnType<typeof getSupabaseClient>>,
  mensaje: string
): Promise<ProductoMatch[]> {
  const mensajeNormalizado = normalizeSearchText(mensaje);
  if (!mensajeNormalizado) return [];

  const { data, error } = await supabase
    .from('productos')
    .select(
      'id, slug, nombre_es, nombre_en, descripcion_corta_es, descripcion_corta_en, imagen_principal, tipo_comercial'
    )
    .eq('activo', true);
  if (error) return [];

  return ((data ?? []) as ProductoMatch[])
    .map(producto => {
      const nombres = [producto.nombre_es, producto.nombre_en ?? '']
        .map(nombre => normalizeSearchText(nombre))
        .filter(Boolean);
      let score = 0;
      for (const nombre of nombres) {
        if (nombre.length >= 8 && mensajeNormalizado.includes(nombre)) {
          score = Math.max(score, 1);
          continue;
        }

        const mensajeTokens = mensajeNormalizado.split(' ').filter(token => token.length > 2);
        const nombreTokens = nombre.split(' ').filter(token => token.length > 2);
        const overlap = nombreTokens.filter(token => mensajeTokens.includes(token)).length;
        if (overlap >= 2) score = Math.max(score, overlap / Math.max(1, nombreTokens.length));
      }

      return score >= 0.6 ? { ...producto, score: Math.max(producto.score ?? 0, score) } : null;
    })
    .filter((producto): producto is ProductoMatch => Boolean(producto))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);
}

function buildAsesorSystemPrompt(): string {
  return buildAsesorLocalSystemPrompt();
}

function buildAsesorUserPrompt(params: {
  mensaje: string;
  historial: MensajeAsesor[];
  locale: Locale;
  contexto: Array<{
    slug: string;
    nombre: string;
    descripcion_corta: string;
    descripcion_larga: string;
    tipo_comercial: string;
    especificaciones: Array<{ clave?: string; valor?: string; grupo?: string }>;
    aplicaciones: string[];
  }>;
  articulos?: Array<{ slug: string; titulo: string; cuerpo: string }>;
}): string {
  const historialTexto = params.historial.length
    ? params.historial
        .slice(-8)
        .map(m => `${m.rol}: ${m.contenido}`)
        .join('\n')
    : '(sin historial previo)';

  const articulosTexto = params.articulos?.length
    ? `\nARTICULOS RELACIONADOS:\n${params.articulos.map(a => `[${a.titulo}]\n${a.cuerpo.slice(0, 800)}`).join('\n\n')}`
    : '\nARTICULOS RELACIONADOS:\n(sin articulos recuperados)';

  return `IDIOMA DEL USUARIO: ${params.locale}

BASE DE CONOCIMIENTO DEL SITIO:
${getAsesorKnowledgeBase(params.locale)}

CONTEXTO RECUPERADO (productos reales del catalogo):
Cada ítem puede traer url_canonica. Úsala tal cual. No construyas URLs desde el slug. Si no hay url_canonica, no mandes enlace.
${JSON.stringify(params.contexto)}
${articulosTexto}

HISTORIAL RECIENTE:
${historialTexto}

MENSAJE DEL USUARIO:
${params.mensaje}`;
}

function parsearRespuestaAsesor(
  content: string,
  slugsRecuperados: Set<string>
): { texto: string; productosCitados: string[]; accionHandoff: AccionHandoff | null } {
  try {
    const parsed = JSON.parse(extraerJsonOllama(content)) as {
      texto?: unknown;
      productos_citados?: unknown;
      accion_handoff?: unknown;
    };
    const texto = typeof parsed.texto === 'string' ? parsed.texto.trim() : content.trim();
    const productosCitados = Array.isArray(parsed.productos_citados)
      ? parsed.productos_citados.filter(
          (s): s is string => typeof s === 'string' && slugsRecuperados.has(s)
        )
      : [];
    let accionHandoff: AccionHandoff | null = null;
    const h = parsed.accion_handoff;
    if (h && typeof h === 'object') {
      const tipo = (h as { tipo?: unknown }).tipo;
      const resumen = (h as { resumen?: unknown }).resumen;
      if ((tipo === 'whatsapp' || tipo === 'cotizacion') && typeof resumen === 'string') {
        accionHandoff = { tipo, resumen: resumen.trim().slice(0, 400) };
      }
    }
    return { texto, productosCitados, accionHandoff };
  } catch {
    return { texto: content.trim(), productosCitados: [], accionHandoff: null };
  }
}

function buildFallbackTexto(
  contexto: Array<{
    slug: string;
    nombre: string;
    descripcion_corta: string;
    descripcion_larga: string;
    tipo_comercial: string;
    especificaciones: Array<{ clave?: string; valor?: string; grupo?: string }>;
    aplicaciones: string[];
  }>,
  locale: Locale,
  modo: ModoAsesor,
  consultaSitioOLegal: boolean,
  textoConsulta: string
): string {
  const staticFallback = consultaSitioOLegal
    ? buildAsesorStaticFallback(locale, textoConsulta)
    : null;
  const biomedicalFallback = buildBiomedicalFallback(contexto, locale, textoConsulta);
  const consultaComparativa = esConsultaComparativa(textoConsulta);

  if (biomedicalFallback && (!contexto.length || modo === 'sin_resultados')) {
    return biomedicalFallback;
  }

  if (modo === 'sin_resultados') {
    if (staticFallback) return staticFallback;
    return locale === 'en'
      ? 'I do not have enough product context to make a catalog recommendation, but I can still help qualify the technical need. Tell me the clinical service, expected workload, patient profile, infrastructure constraints and whether you need regulatory documentation for Colombia.'
      : 'No tengo suficiente contexto de producto para recomendar una referencia concreta, pero sí puedo ayudarte a cualificar la necesidad técnica. Indícame servicio clínico, volumen de uso, perfil de pacientes, restricciones de infraestructura y si necesitas soporte documental para Colombia.';
  }

  if (staticFallback && !contexto.length) return staticFallback;

  if (consultaComparativa && contexto.length >= 2) {
    const comparados = contexto.slice(0, 2);
    if (locale === 'en') {
      return [
        'With the currently available catalog context, I can compare these products at a descriptive level:',
        ...comparados.map(
          (producto, index) =>
            `${index + 1}. **${producto.nombre}** — ${producto.descripcion_corta || producto.descripcion_larga || 'No additional published description is available.'}`
        ),
        'For exact technical specifications, pricing, availability or a formal recommendation, please contact us on WhatsApp or request a quote.',
      ].join('\n');
    }

    return [
      'Con el contexto de catálogo disponible, puedo compararlos a nivel descriptivo:',
      ...comparados.map(
        (producto, index) =>
          `${index + 1}. **${producto.nombre}** — ${producto.descripcion_corta || producto.descripcion_larga || 'No hay una descripción adicional publicada disponible.'}`
      ),
      'Para especificaciones técnicas exactas, precio, disponibilidad o una recomendación formal, contáctanos por WhatsApp o solicita una cotización.',
    ].join('\n');
  }

  const top = contexto.slice(0, 3);
  if (!top.length) {
    return locale === 'en'
      ? 'Please contact us on WhatsApp for personalized advice.'
      : 'Contáctanos por WhatsApp para asesoría personalizada.';
  }

  const partes: string[] = [];
  if (locale === 'en') {
    partes.push(`Here are the catalog products that best match your request:\n`);
    top.forEach((p, i) => {
      partes.push(`${i + 1}. **${p.nombre}** — ${p.descripcion_corta}`);
      if (p.aplicaciones.length)
        partes.push(`   Applications: ${p.aplicaciones.slice(0, 3).join(', ')}.`);
      if (p.especificaciones.length) {
        const specs = p.especificaciones
          .slice(0, 3)
          .map(s => `${s.clave}: ${s.valor}`)
          .join(' · ');
        if (specs) partes.push(`   Specs: ${specs}.`);
      }
    });
    partes.push(
      `\nFor pricing, availability or a formal comparison, please contact us on WhatsApp or request a quote.`
    );
  } else {
    partes.push(`Estos son los productos del catálogo que mejor se ajustan a tu consulta:\n`);
    top.forEach((p, i) => {
      partes.push(`${i + 1}. **${p.nombre}** — ${p.descripcion_corta}`);
      if (p.aplicaciones.length)
        partes.push(`   Aplicaciones: ${p.aplicaciones.slice(0, 3).join(', ')}.`);
      if (p.especificaciones.length) {
        const specs = p.especificaciones
          .slice(0, 3)
          .map(s => `${s.clave}: ${s.valor}`)
          .filter(Boolean)
          .join(' · ');
        if (specs) partes.push(`   Especificaciones: ${specs}.`);
      }
    });
    partes.push(
      `\nPara precios, disponibilidad o una comparativa formal, contáctanos por WhatsApp o solicita una cotización.`
    );
  }
  return partes.join('\n');
}

export function buildBiomedicalFallback(
  contexto: Array<{
    nombre: string;
    descripcion_corta: string;
    descripcion_larga: string;
    especificaciones: Array<{ clave?: string; valor?: string; grupo?: string }>;
    aplicaciones: string[];
  }>,
  locale: Locale,
  textoConsulta: string
): string | null {
  const text = normalizeSearchText(textoConsulta);
  const has = (...terms: string[]) => terms.some(term => text.includes(normalizeSearchText(term)));

  if (locale === 'en') return null;

  if (has('invima', 'importar', 'registro sanitario', 'clasificacion')) {
    return [
      'Para importar o comercializar un equipo biomédico en Colombia, lo primero es confirmar **clasificación de riesgo INVIMA** y uso previsto del producto. En términos prácticos debes validar: registro sanitario o permiso aplicable, documentación del fabricante, ficha técnica, certificado de libre venta o equivalente, soporte de calidad, rotulado/manuales en español cuando aplique, trazabilidad del lote o serie y responsable de tecnovigilancia.',
      'Para un **monitor multiparamétrico**, normalmente se trata como dispositivo de riesgo moderado y la validación final depende de la referencia, accesorios, software, módulos y documentación vigente.',
      'Antes de comprar o importar, pide a I-ME o al fabricante: referencia exacta, país de origen, certificados vigentes, declaración de conformidad, manual técnico, accesorios incluidos, garantía, plan de mantenimiento y soporte local.',
    ].join('\n\n');
  }

  if (has('bomba') && has('volumetrica', 'jeringa', 'uci', 'infusion')) {
    return [
      'En UCI, una **bomba volumétrica** y una **bomba de jeringa** no reemplazan la misma necesidad. La volumétrica se usa para administrar volúmenes mayores y terapias continuas como hidratación, antibióticos o nutrición enteral/parenteral según protocolo institucional. La bomba de jeringa se usa cuando necesitas **microdosis precisas**, fármacos de alto riesgo, sedación, vasoactivos o medicamentos donde pequeños cambios de flujo importan.',
      'Para dimensionar una UCI de 10 camas, no basta contar camas: hay que estimar simultaneidad de terapias, criticidad del paciente, alarmas, biblioteca de medicamentos, batería, consumibles, compatibilidad de jeringas/equipos de infusión, mantenimiento preventivo y disponibilidad de repuestos.',
      'Como regla operativa, conviene levantar un inventario por cama: cuántas líneas IV promedio, cuántas drogas vasoactivas, cuántos turnos con sedación y qué protocolos de seguridad de medicación exige la institución.',
    ].join('\n\n');
  }

  if (has('ecografo', 'ecografo portatil', 'ultrasonido', 'dicom')) {
    return [
      'Para cotizar un **ecógrafo portátil con DICOM**, necesito cualificar el caso antes de recomendar referencia: servicio clínico (urgencias, UCI, gineco-obstetricia, vascular, anestesia, POCUS), tipos de estudio, volumen diario, transductores requeridos, necesidad de batería, conectividad WiFi/LAN, integración DICOM/PACS/HIS y nivel de portabilidad esperado.',
      'También hay que validar documentación regulatoria para Colombia, garantía, capacitación, disponibilidad de transductores y costo total de propiedad. En ecografía, el error típico es comprar el equipo base sin asegurar los transductores correctos; esos accesorios pueden definir si el equipo sirve o no para el flujo clínico.',
      'Si me das servicio clínico, ciudad, presupuesto orientativo y estudios principales, puedo ayudarte a estructurar una solicitud de cotización precisa.',
    ].join('\n\n');
  }

  if (has('monitor') && has('triage', 'urgencias', 'observacion', 'uci', 'multiparametrico')) {
    if (has('comparame', 'compara', 'comparar', 'basico', 'avanzado')) {
      return [
        'Un **monitor multiparamétrico básico** suele ser suficiente para observación, hospitalización o triage cuando necesitas constantes principales: ECG, SpO2, presión no invasiva, frecuencia respiratoria y temperatura. Lo crítico ahí es facilidad de uso, alarmas claras, batería, portabilidad y mantenimiento simple.',
        'Un **monitor de UCI avanzado** debe soportar pacientes críticos: más módulos, mejor gestión de alarmas, tendencias, conectividad a central de monitoreo, posibilidad de capnografía/EtCO2, presión invasiva u otros parámetros según protocolo. La diferencia no es solo “más funciones”; es continuidad de monitoreo, integración y seguridad operativa en pacientes inestables.',
        'Para decidir, dime si el uso será triage/observación o UCI, número de camas, si habrá monitor central, edad de pacientes y parámetros obligatorios.',
      ].join('\n\n');
    }

    return [
      'Para triage y observación en urgencias, yo miraría primero **robustez operativa**, no solo cantidad de parámetros. Mínimo: ECG, SpO2, NIBP, frecuencia respiratoria, temperatura, alarmas configurables, batería, pantalla legible, accesorios adulto/pediátrico y facilidad de limpieza entre pacientes.',
      'Si el flujo tiene pacientes inestables, traslados internos o alta rotación, pesan mucho la portabilidad, autonomía de batería, rapidez de toma de presión, tolerancia a movimiento en SpO2, disponibilidad de consumibles y soporte técnico local.',
      'Si nos comparte el volumen diario aproximado, si será triage puro u observación prolongada y si necesita integración o soporte documental INVIMA, le acotamos la referencia más adecuada sin hacerle perder tiempo.',
    ].join('\n\n');
  }

  if (has('cotizar', 'cotizacion', 'ips', 'hospital', 'clinica')) {
    const nombres = contexto
      .slice(0, 3)
      .map(producto => producto.nombre)
      .filter(Boolean);
    return [
      'Para una cotización institucional útil necesito estos datos: tipo de institución, ciudad, servicio clínico, uso previsto, volumen estimado, cantidad requerida, infraestructura disponible, accesorios/consumibles necesarios, requisitos de instalación, capacitación, garantía, mantenimiento y documentos regulatorios exigidos.',
      nombres.length
        ? `Con lo recuperado, podríamos revisar estas opciones del catálogo: **${nombres.join('**, **')}**.`
        : 'Si aún no hay una referencia definida, primero conviene cerrar especificaciones mínimas y luego comparar opciones reales del catálogo.',
      'Si nos comparte ese contexto en una sola respuesta, lo convertimos en una solicitud técnica útil para cotizar bien desde el inicio.',
    ].join('\n\n');
  }

  return null;
}

async function preguntarAsesorLocal(params: {
  mensaje: string;
  historial: MensajeAsesor[];
  locale: Locale;
}): Promise<RespuestaAsesor> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('no_disponible');

  const textoConsulta = [
    ...params.historial
      .filter(m => m.rol === 'usuario')
      .slice(-2)
      .map(m => m.contenido),
    params.mensaje,
  ]
    .join('\n')
    .slice(0, 2000);
  const consultaSitioOLegal = esConsultaSitioOLegal(params.mensaje);
  const consultaComparativa = esConsultaComparativa(params.mensaje);

  let productos: ProductoMatch[] = [];
  let articulos: ArticuloMatch[] = [];
  let modo: ModoAsesor = 'keyword_degradado';
  let vector: number[] | null = null;

  // 1. Embedding vectorial con Ollama
  try {
    const embedRes = await fetch(`${OLLAMA_URL}/api/embed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: OLLAMA_EMBED_MODEL, input: [textoConsulta] }),
    });
    if (embedRes.ok) {
      const embedJson = (await embedRes.json()) as { embeddings?: number[][] };
      vector = embedJson.embeddings?.[0] ?? null;
    }
  } catch {
    /* continúa sin vector */
  }

  // 2. Búsqueda vectorial de productos
  if (vector?.length) {
    try {
      const { data } = await supabase.rpc('match_productos', {
        query_embedding: vector,
        match_count: 5,
        filtro: null,
      });
      if (Array.isArray(data) && data.length > 0) {
        productos = data as ProductoMatch[];
        modo = 'rag';
      }
    } catch {
      /* keyword fallback */
    }
  }

  // 3. Búsqueda vectorial de artículos (en paralelo con productos)
  if (vector?.length) {
    try {
      const { data } = await supabase.rpc('match_articulos', {
        query_embedding: vector,
        match_count: 2,
      });
      articulos = (Array.isArray(data) ? data : []) as ArticuloMatch[];
    } catch {
      /* articulos sin embeddings aún, intenta keyword */
      try {
        const { data } = await supabase.rpc('buscar_articulos_keyword', {
          query_text: params.mensaje,
          match_count: 2,
        });
        articulos = (Array.isArray(data) ? data : []) as ArticuloMatch[];
      } catch {
        /* ignore */
      }
    }
  }

  // 4. Fallback keyword para productos
  if (!productos.length) {
    // Híbrido sin IA: OR + unaccent + SKU exacto + trigram, fusión RRF y umbral
    // ("no lo tenemos" cuando no supera el mínimo). El vector local (Ollama) no
    // comparte espacio con Voyage, por eso no se pasa aquí.
    const { data } = await supabase.rpc('buscar_productos_hibrido', {
      query_text: params.mensaje,
      match_count: 5,
    });
    productos = (Array.isArray(data) ? data : []) as ProductoMatch[];
  }

  if (!productos.length || (consultaComparativa && productos.length < 2)) {
    const directos = await buscarProductosPorNombreEnMensaje(supabase, params.mensaje);
    if (directos.length) {
      const merged = new Map(productos.map(producto => [producto.slug, producto]));
      for (const producto of directos) merged.set(producto.slug, producto);
      productos = [...merged.values()].sort((a, b) => b.score - a.score).slice(0, 6);
      if (productos.length) modo = 'keyword_degradado';
    }
  }

  if (!articulos.length && consultaSitioOLegal) {
    try {
      const { data } = await supabase.rpc('buscar_articulos_keyword', {
        query_text: params.mensaje,
        match_count: 2,
      });
      articulos = (Array.isArray(data) ? data : []) as ArticuloMatch[];
    } catch {
      /* ignore */
    }
  }

  if (!productos.length && !articulos.length && !consultaSitioOLegal) modo = 'sin_resultados';

  // 5. Fetch detalles completos de los productos encontrados
  let detalles: ProductoDetalle[] = [];
  if (productos.length) {
    try {
      const { data } = await supabase
        .from('productos')
        .select(
          'slug, descripcion_larga_es, descripcion_larga_en, especificaciones, aplicaciones_es, aplicaciones_en'
        )
        .in(
          'slug',
          productos.map(p => p.slug)
        );
      detalles = (data ?? []) as ProductoDetalle[];
    } catch {
      /* contexto parcial, continúa */
    }
  }
  const detalleMap = new Map(detalles.map(d => [d.slug, d]));

  // 6. Contexto enriquecido para el LLM
  const contexto = productos.map(p => {
    const d = detalleMap.get(p.slug);
    const descLarga = d
      ? ((params.locale === 'en'
          ? d.descripcion_larga_en || d.descripcion_larga_es
          : d.descripcion_larga_es) ?? '')
      : '';
    return {
      slug: p.slug,
      url_canonica:
        params.locale === 'en'
          ? `https://i-me.com.co/en/products/${p.slug}/`
          : `https://i-me.com.co/es/productos/${p.slug}/`,
      nombre: params.locale === 'en' ? p.nombre_en || p.nombre_es : p.nombre_es,
      descripcion_corta:
        params.locale === 'en'
          ? p.descripcion_corta_en || p.descripcion_corta_es || ''
          : p.descripcion_corta_es || '',
      descripcion_larga: descLarga.slice(0, 300),
      tipo_comercial: p.tipo_comercial,
      sku: p.sku ?? null,
      disponible: p.disponible ?? null,
      stock_estado: p.stock_estado ?? null,
      // Única fuente válida del estado INVIMA: no afirmar registro si no es 'vigente'.
      invima_estado: p.invima_estado ?? 'pendiente',
      invima_rs: p.invima_estado === 'vigente' ? (p.invima_rs ?? null) : null,
      especificaciones: (d?.especificaciones ?? []).slice(0, 12),
      aplicaciones: (d
        ? ((params.locale === 'en' ? d.aplicaciones_en || d.aplicaciones_es : d.aplicaciones_es) ??
          [])
        : []
      ).slice(0, 6),
    };
  });

  const articulosCtx = articulos.map(a => ({
    slug: a.slug,
    titulo: (params.locale === 'en' ? a.titulo_en || a.titulo_es : a.titulo_es) ?? '',
    cuerpo: ((params.locale === 'en' ? a.cuerpo_en || a.cuerpo_es : a.cuerpo_es) ?? '').slice(
      0,
      1200
    ),
  }));

  const toTarjeta = (p: ProductoMatch): ProductoSugerido => ({
    slug: p.slug,
    nombre: params.locale === 'en' ? p.nombre_en || p.nombre_es : p.nombre_es,
    imagen: p.imagen_principal,
    urlLanding: buildProductPath(params.locale, p.slug),
    score: p.score,
  });

  const textoFallback = buildFallbackTexto(
    contexto,
    params.locale,
    modo,
    consultaSitioOLegal,
    params.mensaje
  );

  // 7. Chat con Ollama (timeout extendido porque los modelos locales en CPU pueden tardar)
  const abortCtrl = new AbortController();
  const abortTimer = setTimeout(() => abortCtrl.abort(), 25_000);
  try {
    const chatRes = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: abortCtrl.signal,
      body: JSON.stringify({
        model: OLLAMA_CHAT_MODEL,
        messages: [
          { role: 'system', content: buildAsesorSystemPrompt() },
          {
            role: 'user',
            content: buildAsesorUserPrompt({
              mensaje: params.mensaje,
              historial: params.historial,
              locale: params.locale,
              contexto,
              articulos: articulosCtx,
            }),
          },
        ],
        stream: false,
        options: { temperature: 0.3, num_predict: 500, num_ctx: 4096 },
      }),
    });
    if (chatRes.ok) {
      const chatJson = (await chatRes.json()) as { message?: { content?: string } };
      const content = stripThink(chatJson.message?.content ?? '');
      const slugsSet = new Set(productos.map(p => p.slug));
      const parsed = parsearRespuestaAsesor(content, slugsSet);
      const citados = productos.filter(p => parsed.productosCitados.includes(p.slug));
      return {
        texto: parsed.texto,
        productos: citados.map(toTarjeta),
        accionHandoff: parsed.accionHandoff,
        modo,
      };
    }
  } catch {
    /* degraded — timeout o error de red */
  } finally {
    clearTimeout(abortTimer);
  }

  return {
    texto: textoFallback,
    productos: productos.slice(0, 3).map(toTarjeta),
    accionHandoff:
      consultaSitioOLegal && productos.length === 0
        ? null
        : { tipo: 'whatsapp', resumen: params.mensaje.slice(0, 280) },
    modo:
      consultaSitioOLegal && productos.length === 0
        ? 'rag'
        : modo === 'rag'
          ? 'keyword_degradado'
          : modo,
  };
}

export interface AsesorModule {
  preguntarAsesor: (params: {
    mensaje: string;
    historial: MensajeAsesor[];
    locale: Locale;
    turnstileToken?: string;
  }) => Promise<ResultadoAsesor>;
  resetHistorial: () => void;
  obtenerHistorial: () => MensajeAsesor[];
}
