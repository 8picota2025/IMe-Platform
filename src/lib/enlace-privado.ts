/**
 * Datos privados en la URL (enlace de cotización, sesión, datos personales):
 * no deben llegar a GA4/GTM, Clarity, Sentry ni a la analítica propia.
 *
 * Dos barreras:
 *  1. En las rutas de formalización, AnalyticsHead guarda `id` y `t` en
 *     sessionStorage y los quita de la barra de direcciones antes de cargar
 *     ningún tag. GTM, Clarity y el page_view automático leen `location` por
 *     su cuenta, y la siguiente página lo recibe como referrer: limpiar solo
 *     nuestras llamadas no basta.
 *  2. `limpiarUrlAnalitica` limpia toda URL que enviamos nosotros.
 */

/** Parámetros que nunca se envían a analítica. En minúsculas. */
export const PARAMS_PRIVADOS = [
  't',
  'amp;t',
  'id',
  'amp;id',
  'token',
  'token_hash',
  'access_token',
  'refresh_token',
  'code',
  'nombre',
  'name',
  'email',
  'correo',
  'telefono',
  'phone',
  'mensaje',
  'message',
  'nit',
  'numero_documento',
  'asesor_resumen',
];

/** Rutas cuyo enlace lleva el secreto de la cotización. */
export const RUTA_ENLACE_COTIZACION = '^/(es/cotizacion/formalizar|en/quote/formalize)/?$';
export const PARAMS_ENLACE_COTIZACION = ['id', 't', 'amp;id', 'amp;t'];
export const CLAVE_ENLACE_COTIZACION = 'ime_enlace_cotizacion';

const PRIVADOS = new Set(PARAMS_PRIVADOS);

/** Quita los parámetros privados de una query; intacta si no hay ninguno. */
export function limpiarSearchAnalitica(search: string): string {
  const params = new URLSearchParams(search);
  const privados = [...params.keys()].filter(clave => PRIVADOS.has(clave.toLowerCase()));
  if (privados.length === 0) return search;
  for (const clave of privados) params.delete(clave);
  const resto = params.toString();
  return resto ? `?${resto}` : '';
}

/**
 * URL apta para analítica: sin parámetros privados ni fragmento (Supabase
 * devuelve la sesión y el asesor su resumen en `#`). Conserva utm_*, gclid, etc.
 */
export function limpiarUrlAnalitica(href: string): string {
  const [sinHash = ''] = href.split('#', 1);
  const corte = sinHash.indexOf('?');
  if (corte < 0) return sinHash;
  return sinHash.slice(0, corte) + limpiarSearchAnalitica(sinHash.slice(corte));
}

function almacenSesion(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/** Lee `id` y `t` del enlace de cotización, de la URL o de lo guardado en esta pestaña. */
export function leerEnlaceCotizacion(
  search: string = window.location.search,
  storage: Pick<Storage, 'getItem'> | null = almacenSesion()
): { id: string; token: string } {
  let params = new URLSearchParams(search);
  if (!PARAMS_ENLACE_COTIZACION.some(clave => params.has(clave))) {
    params = new URLSearchParams(storage?.getItem(CLAVE_ENLACE_COTIZACION) ?? '');
  }
  // Al copiar el enlace desde el correo, `&` puede quedar como la entidad `&amp;`.
  const leer = (clave: string) => (params.get(clave) ?? params.get(`amp;${clave}`) ?? '').trim();
  return { id: leer('id'), token: leer('t') };
}

interface MigaConUrls {
  data?: Record<string, unknown>;
}
interface EventoConUrls {
  request?: { url?: string; query_string?: unknown; headers?: Record<string, string> };
  breadcrumbs?: MigaConUrls[];
}

/** Sentry `beforeBreadcrumb`: navegación (`from`/`to`) y peticiones (`url`). */
export function limpiarMigaSentry<T extends MigaConUrls>(miga: T): T {
  for (const clave of ['from', 'to', 'url']) {
    const valor = miga.data?.[clave];
    if (miga.data && typeof valor === 'string') miga.data[clave] = limpiarUrlAnalitica(valor);
  }
  return miga;
}

/** Sentry `beforeSend`: URL de la página, referrer y migas ya registradas. */
export function limpiarEventoSentry<T extends EventoConUrls>(evento: T): T {
  const { request } = evento;
  if (request) {
    if (request.url) request.url = limpiarUrlAnalitica(request.url);
    delete request.query_string;
    const headers = request.headers ?? {};
    for (const [clave, valor] of Object.entries(headers)) {
      if (clave.toLowerCase() === 'referer') headers[clave] = limpiarUrlAnalitica(valor);
    }
  }
  evento.breadcrumbs?.forEach(limpiarMigaSentry);
  return evento;
}
