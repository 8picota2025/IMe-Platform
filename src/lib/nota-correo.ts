/**
 * Nota corta y opcional del cuerpo del correo de cotización.
 * Es texto visible para el cliente; no se mezcla con `notas_internas`.
 */

export const NOTA_CORREO_MAX = 800;

export function normalizarNotaCorreo(value: unknown): string | null {
  const texto = String(value ?? '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, NOTA_CORREO_MAX);
  return texto || null;
}

export function escapeHtmlNotaCorreo(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Bloque HTML listo para insertar. Cadena vacía si no hay nota: no deja caja ni artefacto. */
export function htmlNotaCorreo(value: unknown): string {
  const nota = normalizarNotaCorreo(value);
  if (!nota) return '';
  const cuerpo = escapeHtmlNotaCorreo(nota).replace(/\n/g, '<br>');
  return `<p style="margin:16px 0;padding:12px 14px;border-left:3px solid #005e60;background:#f4f8f8">${cuerpo}</p>`;
}

/** Versión en texto plano, por si el envío incluye parte text. */
export function textoNotaCorreo(value: unknown): string {
  return normalizarNotaCorreo(value) ?? '';
}

/**
 * Si la plantilla no declara `{{nota_correo_html}}`, inserta el bloque cerca
 * del saludo. Si la nota está vacía, no toca el cuerpo.
 */
export function inyectarNotaCorreoHtml(
  plantillaHtml: string,
  cuerpoRenderizado: string,
  notaHtml: string
): string {
  if (!notaHtml) return cuerpoRenderizado;
  if (plantillaHtml.includes('nota_correo_html')) return cuerpoRenderizado;
  const marcaH2 = '</h2>';
  const iH2 = cuerpoRenderizado.indexOf(marcaH2);
  if (iH2 >= 0) {
    return (
      cuerpoRenderizado.slice(0, iH2 + marcaH2.length) +
      notaHtml +
      cuerpoRenderizado.slice(iH2 + marcaH2.length)
    );
  }
  const marcaP = '</p>';
  const iP = cuerpoRenderizado.indexOf(marcaP);
  if (iP >= 0) {
    return (
      cuerpoRenderizado.slice(0, iP + marcaP.length) +
      notaHtml +
      cuerpoRenderizado.slice(iP + marcaP.length)
    );
  }
  return notaHtml + cuerpoRenderizado;
}
