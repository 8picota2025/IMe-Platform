/**
 * Notas de trabajo que quedaron guardadas en el catálogo («sin PDF en mock IME», «no respondió al
 * fetch 2026-10-18»). No son información del producto: se quitan al leer los datos.
 */
const NOTA_INTERNA =
  /mock IME|IME mock|\bal? fetch \d{4}|enrichment time|metadata Desktop|ficha PDF pendiente|landing se enriquece|landing is enriched|contenido SEO|SEO content|published on this web sheet/i;

/** Fin de frase. «Ref. SKD-A» no lo es. */
const FIN_DE_FRASE = /(?<=[.!?])(?<!\b(?:Ref|No|Mod)\.)[ \t]+/i;

export function esNotaInterna(texto: string): boolean {
  return NOTA_INTERNA.test(texto);
}

/** Quita solo las frases que son notas internas; el resto queda igual. */
export function quitarNotasInternas(texto: string): string {
  if (!esNotaInterna(texto)) return texto;
  return texto
    .split('\n')
    .map(linea =>
      esNotaInterna(linea)
        ? linea
            .split(FIN_DE_FRASE)
            .filter(frase => !esNotaInterna(frase))
            .join(' ')
        : linea
    )
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function quitarPreguntasInternas<T extends { q: string; a: string }>(preguntas: T[]): T[] {
  return preguntas
    .map(item => ({ ...item, a: quitarNotasInternas(item.a) }))
    .filter(item => item.a !== '');
}

/** Igual que `quitarNotasInternas`, para el contenido anidado de una landing. */
export function quitarNotasInternasEn<T>(valor: T): T {
  if (typeof valor === 'string') return quitarNotasInternas(valor) as T;
  if (Array.isArray(valor)) return valor.map(item => quitarNotasInternasEn(item)) as T;
  if (valor && typeof valor === 'object') {
    return Object.fromEntries(
      Object.entries(valor).map(([clave, item]) => [clave, quitarNotasInternasEn(item)])
    ) as T;
  }
  return valor;
}
