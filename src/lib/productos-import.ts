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

const ACTIVO_SI = new Set(['1', 'true', 'yes', 'y', 'si', 'sí', 'x', 'verdadero']);
const ACTIVO_NO = new Set(['0', 'false', 'no', 'n', 'falso']);

/**
 * Columna `activo` del Excel. Vacía o con un valor desconocido devuelve null: el producto
 * nuevo nace en borrador y el existente conserva su estado (`planificarImportacionProductos`).
 */
export function leerActivoExcel(valor: unknown): { activo: boolean | null; reconocido: boolean } {
  const texto = String(valor ?? '')
    .trim()
    .toLowerCase();
  if (ACTIVO_SI.has(texto)) return { activo: true, reconocido: true };
  if (ACTIVO_NO.has(texto)) return { activo: false, reconocido: true };
  return { activo: null, reconocido: texto === '' };
}

/**
 * Booleanos de comercio/inventario en Excel. Vacío → null (no pisar el valor en vivo).
 * Desconocido → null + `reconocido: false`.
 */
export function leerBooleanoExcel(valor: unknown): {
  value: boolean | null;
  reconocido: boolean;
} {
  const texto = String(valor ?? '')
    .trim()
    .toLowerCase();
  if (!texto) return { value: null, reconocido: true };
  if (ACTIVO_SI.has(texto)) return { value: true, reconocido: true };
  if (ACTIVO_NO.has(texto)) return { value: false, reconocido: true };
  return { value: null, reconocido: false };
}

/**
 * Campos que el Excel no debe rellenar con defaults al actualizar: una celda vacía
 * conserva stock gestionado, disponibilidad Escenario A, modo dropship, precios e IVA.
 * En altas, omitirlos deja que la BD aplique su DEFAULT.
 */
export const CAMPOS_PRODUCTO_CONSERVAR_SI_NULO = [
  'stock',
  'gestionar_stock',
  'stock_estado',
  'backorder_policy',
  'disponible',
  'disponible_actualizado_at',
  'fulfillment_mode',
  'tipo_comercial',
  'precio',
  'precio_regular',
  'precio_oferta',
  'tarifa_iva_pct',
  'retencion_fuente_pct',
  'retencion_iva_pct',
  'retencion_ica_pct',
  'excluido_iva',
  'dian_codigo',
  'moneda',
] as const;

/** Quita `activo` no booleano y comercios nulos para no escribir NULL/default en upsert. */
export function omitirNulosProducto(fila: FilaProducto): FilaProducto {
  const out: FilaProducto = { ...fila };
  if (typeof out.activo !== 'boolean') delete out.activo;
  for (const campo of CAMPOS_PRODUCTO_CONSERVAR_SI_NULO) {
    if (out[campo] === null || out[campo] === undefined) delete out[campo];
  }
  return out;
}

function clave(valor: unknown): string {
  return typeof valor === 'string' ? valor.trim() : '';
}

/**
 * Ficha PDF importada desde una cotización: la interfaz promete crear un borrador.
 * `origen_ingesta` queda guardado en el producto y vuelve al reimportar un Excel exportado;
 * esa vía se reconoce por `source`, que el panel sobrescribe en cada importación.
 * Sólo afina el trato a quien edita el catálogo: los permisos dependen del rol.
 */
function vieneDeCotizacion(fila: FilaProducto): boolean {
  if (typeof fila.atributos !== 'object' || fila.atributos === null) return false;
  const atributos = fila.atributos as FilaProducto;
  return atributos.origen_ingesta === 'quote_pdf' && atributos.source !== 'excel_admin';
}

export function planificarImportacionProductos(input: {
  filas: FilaProducto[];
  existentes: ProductoExistente[];
  rol: string;
}): PlanImportacionProductos {
  const edita = puedeEditarCatalogo(input.rol);
  const porId = new Map(input.existentes.map(producto => [producto.id, producto]));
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

    const existente = bySku ?? bySlug ?? porId.get(clave(fila.id));
    if (!existente && (edita || !fila.id)) {
      // Sólo se publica con un valor explícito de quien edita el catálogo.
      // Celdas vacías (null) se omiten → DEFAULT de BD (stock no gestionado, etc.).
      const nueva = omitirNulosProducto({ ...fila });
      nuevas.push({ ...nueva, activo: edita && fila.activo === true });
      continue;
    }
    if (!edita || vieneDeCotizacion(fila)) {
      const referencia = clave(existente?.slug) || slug || sku;
      return {
        ok: false,
        code: edita ? 'CONFLICT' : 'FORBIDDEN',
        message:
          `Fila ${numero}: el producto "${referencia}" ya existe (publicado o en borrador) y esta importación solo crea productos nuevos. ` +
          (edita
            ? `Actualiza "${referencia}" desde el catálogo del panel. `
            : `Si está publicado, añádelo con el buscador; si es un borrador o hay que cambiarlo, pide a catálogo o administración que actualice "${referencia}". `) +
          'No se importó ninguna fila.',
      };
    }
    // Sin valor explícito: conservar publicación, stock, disponible, fulfillment y precios.
    actualizaciones.push(omitirNulosProducto({ ...fila, id: existente?.id }));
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
