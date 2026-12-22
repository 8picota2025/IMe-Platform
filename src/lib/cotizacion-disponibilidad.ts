/**
 * Disponibilidad al formalizar una cotización.
 *
 * Bloquea solo `disponible = false`, la señal del proveedor. `activo = false`
 * significa "sin publicar en la web" y es normal en una oferta: al importar un
 * producto desde el editor de cotizaciones se crea inactivo.
 */
export interface FichaDisponibilidad {
  disponible?: boolean | null;
}

/** Nombres de las líneas cuyo producto de catálogo ya no está disponible. */
export function lineasNoDisponibles(
  lineas: Array<{ slug: string; nombre: string }>,
  productosPorSlug: Map<string, FichaDisponibilidad>
): string[] {
  return lineas
    .filter(linea => productosPorSlug.get(linea.slug)?.disponible === false)
    .map(linea => linea.nombre);
}
