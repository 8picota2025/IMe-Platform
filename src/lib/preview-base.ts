/**
 * En la vista previa del PR el sitio vive bajo /<n>/.
 * Los enlaces internos de las landings deben quedarse en esa carpeta.
 * En producción PUBLIC_PREVIEW_BASE está vacío y la ruta no cambia.
 */
export function conBaseVistaPrevia(path: string): string {
  const base = String(import.meta.env['PUBLIC_PREVIEW_BASE'] ?? '')
    .trim()
    .replace(/\/$/, '');
  if (!base || !path.startsWith('/') || path.startsWith('//')) return path;
  if (path === base || path.startsWith(`${base}/`)) return path;
  return `${base}${path}`;
}
