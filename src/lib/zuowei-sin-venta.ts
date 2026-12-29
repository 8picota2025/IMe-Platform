/**
 * Las 9 fichas Zuowei publicadas en el catálogo (PR #242).
 * Todas indican «Registro sanitario INVIMA en trámite», sin número. La plantilla sigue `disponible`.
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

export const NOTA_TRAMITE_ES = 'Registro sanitario INVIMA en trámite';
export const NOTA_TRAMITE_EN = 'INVIMA sanitary registration in process';

const ZUOWEI_SLUG = /zuowei-zw(?:568|598|518|302|365d-2|366s|186|501|502)$/;

export function esFichaZuowei(producto: {
  sku?: string | null | undefined;
  slug?: string | null | undefined;
}): boolean {
  const sku = producto.sku?.trim().toUpperCase() ?? '';
  if (ZUOWEI_SKUS.has(sku)) return true;
  return ZUOWEI_SLUG.test((producto.slug ?? '').toLowerCase());
}

/** Nota visible de la ficha. Sin número de registro. */
export function notaRegulatoriaZuowei(locale: 'es' | 'en'): string {
  return locale === 'en' ? NOTA_TRAMITE_EN : NOTA_TRAMITE_ES;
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

/** Quita la promesa de precio y las notas antiguas, y deja la nota regulatoria. */
export function textoSinPromesaDeVenta(texto: string, nota: string): string {
  const limpio = texto
    .replace(/Precio bajo cotización\.?/g, nota)
    .replace(/Price on request\.?/g, nota)
    .replace(
      /Producto sin registro sanitario INVIMA en Colombia(?:; no disponible para venta)?/g,
      nota
    )
    .replace(
      /This product has no INVIMA health registration in Colombia(?:; not available for sale)?/g,
      nota
    )
    .replace(/No está a la venta\.?/g, nota)
    .replace(/Not available for sale(?: in Colombia)?\.?/gi, nota)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (!limpio) return nota;
  return limpio.includes(nota) ? limpio : `${limpio}\n\n${nota}`;
}
