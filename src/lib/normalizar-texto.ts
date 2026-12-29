/** Aparte de catalogo.ts: el navegador lo usa y no debe cargar la capa de datos. */

/**
 * Minúsculas + sin acentos, para búsqueda y comparación tolerante.
 */
export function normalizarTexto(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}
