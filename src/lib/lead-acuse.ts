/**
 * Acuses de recibo al correo que escribe el visitante (`registrar-lead-comercial` y
 * `registrar-cotizacion`).
 *
 * Reglas:
 * - El de leads sólo se envía si el captcha quedó verificado; sin él, el lead se guarda y
 *   el equipo recibe el aviso interno igualmente. El de cotización se envía siempre.
 * - No repite texto libre del formulario. El único dato propio es el nombre, acotado.
 *   El mensaje completo va únicamente en el aviso interno.
 */

import { CAMPANA_INVIMA_CONOCIMIENTO } from './invima-prediagnostico.ts';

const MAX_SALUDO_CHARS = 30;
const TRATAMIENTO = '(?:dra?|doctora?|sra?|srta|ing|lic|enf|prof|arq|mrs?|ms)';
const TRATAMIENTO_RE = new RegExp(`^${TRATAMIENTO}\\.?$`, 'i');
const TRATAMIENTO_PEGADO_RE = new RegExp(`^(${TRATAMIENTO}\\.)(?=\\p{L})`, 'iu');
/** Correo, dígitos, controles e invisibles, variantes del punto, enlaces y dominios. */
const NO_APTO_RE = /[@\p{N}\p{C}\u2028\u2029．。｡]|:\/\/|\p{L}\.\p{L}{2,}/u;
const SEPARADOR_RE = /[(,&/|;:·–—[]| - /;
const PALABRA_RE = /^(?:[\p{L}\p{M}'’-]+\.?|(?:\p{L}\.)+)$/u;
const PARTICULAS = new Set(
  'de del la las lo los el y e da das do dos di van von der den of the and'.split(' ')
);

type Metadata = Record<string, unknown> | null | undefined;

/**
 * Saludo corto: tratamiento, si lo hay, y como mucho las dos primeras palabras del nombre.
 * Devuelve '' si el valor trae enlaces, correo, cifras o caracteres de control en cualquier
 * parte, o si no queda nada que parezca un nombre (la plantilla se lee igual).
 */
export function nombreParaAcuse(nombre: string | null | undefined): string {
  const original = (nombre ?? '').trim().replace(TRATAMIENTO_PEGADO_RE, '$1 ');
  if (!original || NO_APTO_RE.test(original)) return '';

  const palabras = (original.split(SEPARADOR_RE)[0] ?? '').split(/\s+/).filter(Boolean);
  if (!palabras.every(palabra => PALABRA_RE.test(palabra))) return '';

  const tratamiento = TRATAMIENTO_RE.test(palabras[0] ?? '') ? palabras.slice(0, 1) : [];
  const elegidas = palabras.slice(tratamiento.length, tratamiento.length + 2);
  while (elegidas.length > 0) {
    const saludo = [...tratamiento, ...elegidas].join(' ');
    const ultima = elegidas[elegidas.length - 1] ?? '';
    if (saludo.length <= MAX_SALUDO_CHARS && !PARTICULAS.has(ultima.toLowerCase())) return saludo;
    elegidas.pop();
  }
  return '';
}

export function captchaVerificado(metadata: Metadata): boolean {
  return metadata?.turnstile === 'verified';
}

export function debeEnviarAcuseCliente(lead: {
  email: string | null;
  metadata: Metadata;
}): boolean {
  return Boolean(lead.email) && captchaVerificado(lead.metadata);
}

/** El evento sí confirma sin captcha (su widget puede fallar), pero con texto fijo. */
export function nombreParaAcuseEvento(nombre: string, metadata: Metadata): string {
  return captchaVerificado(metadata) ? nombreParaAcuse(nombre) : '';
}

const MENSAJE_ACUSE = {
  es: 'Tu mensaje quedó registrado con esta solicitud.',
  en: 'Your message was recorded with this request.',
} as const;

/** Variables de `cotizacion_confirmacion_cliente_{es,en}`, ya seguras para HTML. */
export function variablesAcuseCliente(input: {
  referencia: string;
  nombre: string;
  /** Identificador ya validado con `isKnownCampaign`. */
  campaign: string;
  locale: 'es' | 'en';
  fecha: string;
}): Record<string, string> {
  const en = input.locale === 'en';
  const resumen =
    input.campaign === CAMPANA_INVIMA_CONOCIMIENTO
      ? en
        ? 'INVIMA pre-assessment'
        : 'Pre-diagnóstico INVIMA'
      : en
        ? `${input.campaign} lead`
        : `Lead comercial (${input.campaign})`;
  return {
    referencia: input.referencia,
    cliente_nombre: nombreParaAcuse(input.nombre),
    cliente_email: '',
    empresa: '',
    telefono: '',
    mensaje: MENSAJE_ACUSE[input.locale],
    items_html: `<li>${resumen}</li>`,
    total: en ? 'To be confirmed' : 'Por validar',
    moneda: 'COP',
    fecha: input.fecha,
  };
}

export interface ProductoCatalogoAcuse {
  sku?: string | null;
  especificaciones?: unknown;
}

function monedaParaAcuse(moneda: unknown): string {
  return typeof moneda === 'string' && /^[A-Z]{3}$/.test(moneda) ? moneda : 'COP';
}

/** La referencia pedida sólo se muestra si es la del catálogo, y con el texto del catálogo. */
function modeloDeCatalogo(
  pedido: string | undefined,
  producto: ProductoCatalogoAcuse | undefined
): string | null {
  const buscado = pedido?.trim().toLowerCase();
  if (!buscado || !producto) return null;
  const candidatos: unknown[] = [producto.sku];
  if (Array.isArray(producto.especificaciones)) {
    for (const item of producto.especificaciones as Array<Record<string, unknown> | null>) {
      if (/^(modelo|model)$/i.test(String(item?.clave ?? '').trim())) candidatos.push(item?.valor);
    }
  }
  for (const valor of candidatos) {
    if (typeof valor === 'string' && valor.trim().toLowerCase() === buscado) return valor.trim();
  }
  return null;
}

/**
 * Líneas de producto del acuse. `nombre` debe venir ya de la base de datos; la ficha se
 * deriva del slug y el modelo del catálogo, nunca de lo que envía el formulario.
 */
export function productosParaAcuse<
  T extends { slug: string; nombre: string; modelo?: string; url?: string; moneda?: string },
>(
  productos: readonly T[],
  catalogo: ReadonlyMap<string, ProductoCatalogoAcuse>,
  locale: 'es' | 'en'
): Array<Omit<T, 'modelo' | 'url' | 'moneda'> & { url: string; moneda: string; modelo?: string }> {
  return productos.map(({ modelo, url: _url, moneda, ...resto }) => {
    const referencia = modeloDeCatalogo(modelo, catalogo.get(resto.slug));
    return {
      ...resto,
      url: `https://i-me.com.co/${locale === 'en' ? 'en/products' : 'es/productos'}/${resto.slug}/`,
      moneda: monedaParaAcuse(moneda),
      ...(referencia ? { modelo: referencia } : {}),
    };
  });
}

/** Variables de los acuses de `registrar-cotizacion`. `itemsHtml` y `total` ya escapados. */
export function variablesAcuseCotizacion(input: {
  referencia: string;
  nombre: string;
  locale: 'es' | 'en';
  itemsHtml: string;
  total: string;
  moneda: string;
  fecha: string;
}): Record<string, string> {
  return {
    referencia: input.referencia,
    cliente_nombre: nombreParaAcuse(input.nombre),
    cliente_email: '',
    empresa: '',
    telefono: '',
    mensaje: MENSAJE_ACUSE[input.locale],
    items_html: input.itemsHtml,
    total: input.total,
    moneda: monedaParaAcuse(input.moneda),
    fecha: input.fecha,
  };
}
