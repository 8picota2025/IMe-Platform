/**
 * Las 9 fichas Zuowei publicadas en el catálogo (PR #242).
 * ZW568, ZW598 y ZW518: «Registro sanitario INVIMA en trámite», sin número.
 * Las otras seis conservan la nota de no venta. La plantilla sigue `disponible`.
 */
const ZUOWEI_SKUS = new Set([
  'ZW568',
  'ZW598',
  'ZW518',
  'ZW302',
  'ZW365D-2',
  'ZW366S',
  'ZW186',
  'ZW501',
  'ZW502',
]);

/** Fichas cuya nota pública es el trámite, no «no disponible para venta». */
export const SKUS_INVIMA_TRAMITE = new Set(['ZW568', 'ZW598', 'ZW518']);

export const NOTA_TRAMITE_ES = 'Registro sanitario INVIMA en trámite';
export const NOTA_TRAMITE_EN = 'INVIMA sanitary registration in process';

const NOTA_ES = 'Producto sin registro sanitario INVIMA en Colombia; no disponible para venta.';
const NOTA_EN =
  'This product has no INVIMA health registration in Colombia; not available for sale.';

const ZUOWEI_SLUG = /zuowei-zw(?:568|598|518|302|365d-2|366s|186|501|502)$/;
const SLUG_TRAMITE = /zuowei-zw(?:568|598|518)(?:-|$)/i;

export function esFichaZuowei(producto: {
  sku?: string | null | undefined;
  slug?: string | null | undefined;
}): boolean {
  const sku = producto.sku?.trim().toUpperCase() ?? '';
  if (ZUOWEI_SKUS.has(sku)) return true;
  return ZUOWEI_SLUG.test((producto.slug ?? '').toLowerCase());
}

export function esZuoweiInvimaEnTramite(producto: {
  sku?: string | null | undefined;
  slug?: string | null | undefined;
}): boolean {
  const sku = producto.sku?.trim().toUpperCase() ?? '';
  if (SKUS_INVIMA_TRAMITE.has(sku)) return true;
  return SLUG_TRAMITE.test(producto.slug ?? '');
}

/** Nota visible de la ficha. Sin número de registro. */
export function notaRegulatoriaZuowei(
  producto: { sku?: string | null | undefined; slug?: string | null | undefined },
  locale: 'es' | 'en'
): string {
  if (esZuoweiInvimaEnTramite(producto)) {
    return locale === 'en' ? NOTA_TRAMITE_EN : NOTA_TRAMITE_ES;
  }
  return locale === 'en' ? NOTA_EN : NOTA_ES;
}

/** `disponible === false` en estas fichas: no hay checkout ni cotización de venta. */
export function fichaZuoweiSinVenta(producto: {
  sku?: string | null | undefined;
  slug?: string | null | undefined;
  disponible?: boolean | null | undefined;
}): boolean {
  return producto.disponible === false && esFichaZuowei(producto);
}

export function specMencionaInvima(item: {
  clave?: string;
  valor?: string;
  grupo?: string | null;
}): boolean {
  return /invima/i.test(`${item.grupo ?? ''} ${item.clave ?? ''} ${item.valor ?? ''}`);
}

function esNotaTramite(nota: string): boolean {
  return nota === NOTA_TRAMITE_ES || nota === NOTA_TRAMITE_EN;
}

/** Quita la promesa de precio y deja la nota regulatoria que corresponde a la ficha. */
export function textoSinPromesaDeVenta(texto: string, nota: string): string {
  const tramite = esNotaTramite(nota);
  let limpio = texto
    .replace(/Precio bajo cotización\.?/g, nota)
    .replace(/Price on request\.?/g, nota)
    .replace(
      /Producto sin registro sanitario INVIMA en Colombia; no disponible para venta\.?/g,
      nota
    )
    .replace(
      /This product has no INVIMA health registration in Colombia; not available for sale\.?/g,
      nota
    );
  if (tramite) {
    limpio = limpio
      .replace(/No está a la venta\.?/g, nota)
      .replace(/Not available for sale(?: in Colombia)?\.?/gi, nota);
  } else {
    limpio = limpio
      .replace(/[^\n]*INVIMA en tr[aá]mite[^\n]*/gi, '')
      .replace(/[^\n]*INVIMA sanitary registration in process[^\n]*/gi, '');
  }
  limpio = limpio.replace(/\n{3,}/g, '\n\n').trim();
  if (!limpio) return nota;
  if (limpio.includes(nota)) return limpio;
  if (!tramite && (limpio.includes(NOTA_ES) || limpio.includes(NOTA_EN))) return limpio;
  return `${limpio}\n\n${nota}`;
}
