/**
 * Datos privados en la URL (enlace de cotización, sesión, datos personales):
 * no deben llegar a GA4/GTM, Clarity, Sentry ni a la analítica propia.
 *
 * Dos barreras:
 *  1. En las rutas de formalización, AnalyticsHead guarda `id` y `t` en
 *     sessionStorage, bajo una clave aleatoria que queda en la URL (`?e=`), y
 *     los quita de la barra de direcciones antes de cargar ningún tag. Si no se
 *     puede guardar, ese documento no carga tags. GTM, Clarity y el page_view automático leen `location` por
 *     su cuenta, y la siguiente página lo recibe como referrer: limpiar solo
 *     nuestras llamadas no basta.
 *  2. `limpiarUrlAnalitica` limpia toda URL que enviamos nosotros.
 */

/** Parámetros que nunca se envían a analítica. En minúsculas. */
export const PARAMS_PRIVADOS = [
  'e', // clave local del enlace guardado: no es secreta, pero fragmentaría los informes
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
/** Prefijo en sessionStorage; le sigue el valor de `?e=`. */
export const CLAVE_ENLACE_COTIZACION = 'ime_enlace_cotizacion:';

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

/**
 * Lee `id` y `t` del enlace de cotización: de la URL o de lo guardado con su
 * clave `?e=`. Sin clave no se usa «la última»: podría ser otra cotización.
 */
export function leerEnlaceCotizacion(
  search: string = window.location.search,
  storage: Pick<Storage, 'getItem'> | null = almacenSesion()
): { id: string; token: string } {
  let params = new URLSearchParams(search);
  if (!PARAMS_ENLACE_COTIZACION.some(clave => params.has(clave))) {
    const clave = params.get('e');
    params = new URLSearchParams(
      (clave && storage?.getItem(CLAVE_ENLACE_COTIZACION + clave)) || ''
    );
  }
  // Al copiar el enlace desde el correo, `&` puede quedar como la entidad `&amp;`.
  const leer = (clave: string) => (params.get(clave) ?? params.get(`amp;${clave}`) ?? '').trim();
  return { id: leer('id'), token: leer('t') };
}

/** Enlace a la misma cotización en el otro idioma: lleva la clave `?e=`, nunca `id` ni `t`. */
export function hrefConClaveEnlace(href: string, search: string): string {
  const clave = new URLSearchParams(search).get('e');
  return clave ? `${href.split('?', 1)[0]}?${new URLSearchParams({ e: clave })}` : href;
}

declare global {
  interface Window {
    __imeEnlaceExpuesto?: boolean;
  }
}

/**
 * El secreto sigue en la URL (almacenamiento bloqueado o lleno): ni tags de
 * terceros ni analítica propia. La marca de AnalyticsHead vale para todo el
 * documento: un tag cargado después vería el secreto al pulsar Atrás.
 */
export function enlaceCotizacionExpuesto(): boolean {
  if (window.__imeEnlaceExpuesto) return true;
  const { pathname = '', search = '' } = window.location;
  if (!new RegExp(RUTA_ENLACE_COTIZACION).test(pathname)) return false;
  const params = new URLSearchParams(search);
  return PARAMS_ENLACE_COTIZACION.some(clave => params.has(clave));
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
