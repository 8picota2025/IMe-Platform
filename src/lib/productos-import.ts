/**
 * Reglas de la importación de productos (`admin-import`).
 *
 * La Edge Function escribe con service_role, así que aplica aquí lo que RLS exige en
 * `productos_admin_all`: sólo owner, admin y catalogo modifican un producto existente.
 * `ventas` importa fichas para sus cotizaciones: crea borradores y nada más.
 */

export type FilaProducto = Record<string, unknown>;

export interface ProductoExistente {
  id: string;
  slug?: string | null;
  sku?: string | null;
}

export type PlanImportacionProductos =
  | { ok: true; nuevas: FilaProducto[]; actualizaciones: FilaProducto[] }
  | { ok: false; code: 'FORBIDDEN' | 'CONFLICT'; message: string };

const ROLES_EDITAN_CATALOGO = new Set(['owner', 'admin', 'catalogo']);

export function puedeEditarCatalogo(rol: string): boolean {
  return ROLES_EDITAN_CATALOGO.has(rol);
}

function clave(valor: unknown): string {
  return typeof valor === 'string' ? valor.trim() : '';
}

/** Ficha PDF importada desde una cotización: la interfaz promete crear un borrador. */
function vieneDeCotizacion(fila: FilaProducto): boolean {
  const atributos = fila.atributos;
  return (
    typeof atributos === 'object' &&
    atributos !== null &&
    (atributos as FilaProducto).origen_ingesta === 'quote_pdf'
  );
}

export function planificarImportacionProductos(input: {
  filas: FilaProducto[];
  existentes: ProductoExistente[];
  rol: string;
}): PlanImportacionProductos {
  const edita = puedeEditarCatalogo(input.rol);
  const porSlug = new Map<string, ProductoExistente>();
  const porSku = new Map<string, ProductoExistente>();
  for (const producto of input.existentes) {
    if (clave(producto.slug)) porSlug.set(clave(producto.slug), producto);
    if (clave(producto.sku)) porSku.set(clave(producto.sku), producto);
  }

  const nuevas: FilaProducto[] = [];
  const actualizaciones: FilaProducto[] = [];

  for (const [index, fila] of input.filas.entries()) {
    const numero = index + 2;
    const slug = clave(fila.slug);
    const sku = clave(fila.sku);
    const bySku = sku ? porSku.get(sku) : undefined;
    const bySlug = slug ? porSlug.get(slug) : undefined;
    if (bySku && bySlug && bySku.id !== bySlug.id) {
      return {
        ok: false,
        code: 'CONFLICT',
        message: `Fila ${numero}: sku ${sku} ya pertenece a otro producto distinto del slug ${slug}.`,
      };
    }

    const id = (bySku ?? bySlug)?.id ?? fila.id;
    if (!id) {
      nuevas.push(edita ? fila : { ...fila, activo: false });
      continue;
    }
    if (!edita || vieneDeCotizacion(fila)) {
      return {
        ok: false,
        code: edita ? 'CONFLICT' : 'FORBIDDEN',
        message:
          `Fila ${numero}: el producto "${slug || sku}" ya existe y esta importación solo crea borradores nuevos. ` +
          'Búscalo en el catálogo o usa otra referencia. No se importó ninguna fila.',
      };
    }
    const cambios: FilaProducto = { ...fila, id };
    // Sin un valor explícito, el producto conserva su estado de publicación.
    if (typeof cambios.activo !== 'boolean') delete cambios.activo;
    actualizaciones.push(cambios);
  }

  return { ok: true, nuevas, actualizaciones };
}

/**
 * PostgREST une las columnas de todo el lote y pone NULL donde una fila no las trae:
 * cada escritura debe llevar filas con las mismas columnas.
 */
export function agruparPorColumnas(filas: FilaProducto[]): FilaProducto[][] {
  const grupos = new Map<string, FilaProducto[]>();
  for (const fila of filas) {
    const columnas = Object.keys(fila).sort().join('|');
    const grupo = grupos.get(columnas) ?? [];
    grupo.push(fila);
    grupos.set(columnas, grupo);
  }
  return [...grupos.values()];
}
