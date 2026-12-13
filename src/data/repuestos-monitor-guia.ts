import type { RepuestoPublico } from './repuestos-biomedicos';

/** Orden de la tabla de la guía. El precio sale de repuestos-precios.json. */
export const CODIGOS_TABLA_MONITOR = [
  'DOM-011',
  'DOM-012',
  'DOM-027',
  'DOM-045',
  'DOM-076',
  'DOM-009',
  'DOM-015',
  'DOM-028',
  'DOM-046',
  'DOM-017',
  'DOM-030',
  'DOM-016',
  'DOM-014',
  'DOM-018',
  'DOM-049',
  'DOM-075',
  'DOM-021',
  'DOM-024',
  'DOM-042',
  'DOM-035',
  'DOM-034',
  'DOM-050',
  'DOM-026',
] as const;

export const SLUG_GUIA_REPUESTOS_MONITOR = 'repuestos-accesorios-monitor-signos-vitales';
export const MARCA_TABLA_REPUESTOS_MONITOR = '<!-- tabla-repuestos-monitor -->';

export function filasTablaMonitor(repuestos: readonly RepuestoPublico[]): RepuestoPublico[] {
  const porCodigo = new Map(repuestos.map(item => [item.codigo, item]));
  return CODIGOS_TABLA_MONITOR.map(codigo => {
    const fila = porCodigo.get(codigo);
    if (!fila) throw new Error(`La guía de monitores no encuentra ${codigo} en el catálogo`);
    return fila;
  });
}
