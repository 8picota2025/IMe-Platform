/**
 * Precios de una solicitud de cotización, siempre desde el catálogo.
 *
 * Mismo criterio que la web y `crear-pago`: precio vigente (oferta o regular) o acuerdo
 * B2B sobre la base, más IVA. Los importes que envía el navegador no se usan; sólo sirven
 * para avisar al equipo si lo que vio el cliente era distinto.
 */
import {
  precioConIvaColombia,
  resolvePrecioBase,
} from '../../supabase/functions/_shared/precio-publico.ts';

type Locale = 'es' | 'en';

export interface ProductoPrecio {
  id: string;
  moneda: string | null;
  precio_regular: unknown;
  precio_oferta: unknown;
  oferta_inicio?: string | null;
  oferta_fin?: string | null;
}

export interface ListaPrecioB2b {
  descuentoPct: number;
  precios: ReadonlyMap<string, number>;
}

export interface LineaValorada {
  precio_unitario: number | null;
  subtotal: number | null;
  moneda: string;
}

export interface Valoracion<T> {
  lineas: Array<Omit<T, keyof LineaValorada> & LineaValorada>;
  /** Precio público de cada línea, para comparar con lo que mostró la web. */
  publicos: Array<number | null>;
  /** Suma de las líneas con precio; null si no hay ninguna o mezclan monedas. */
  total: number | null;
  moneda: string;
  pendientes: number;
}

/** Sólo códigos ISO: `Intl.NumberFormat` lanza una excepción con cualquier otro texto. */
export function normalizarMonedaCotizacion(valor: unknown): string {
  const codigo = typeof valor === 'string' ? valor.trim().toUpperCase() : '';
  return /^[A-Z]{3}$/.test(codigo) ? codigo : 'COP';
}

/** Como `aplicarListaPrecio` de crear-pago: el precio propio manda sobre el descuento. */
function baseConLista(
  lista: ListaPrecioB2b | null,
  productoId: string,
  base: number | null
): number | null {
  const propio = lista?.precios.get(productoId);
  if (propio !== undefined) return propio;
  if (!lista || base === null || !(lista.descuentoPct > 0)) return base;
  return Math.round(base * (1 - lista.descuentoPct / 100) * 100) / 100;
}

const conIva = (base: number | null) => (base === null ? null : precioConIvaColombia(base));

/** `catalogo` null: no se pudieron consultar los precios y todo queda por validar. */
export function valorarLineas<T extends { slug: string; cantidad: number }>(
  pedidos: readonly T[],
  catalogo: ReadonlyMap<string, ProductoPrecio> | null,
  lista: ListaPrecioB2b | null,
  monedaPorDefecto: string
): Valoracion<T> {
  const publicos: Array<number | null> = [];
  const lineas = pedidos.map(pedido => {
    const producto = catalogo?.get(pedido.slug);
    const base = producto ? resolvePrecioBase(producto) : null;
    const precio = producto ? conIva(baseConLista(lista, producto.id, base)) : null;
    publicos.push(conIva(base));
    return {
      ...pedido,
      precio_unitario: precio,
      subtotal: precio === null ? null : precio * pedido.cantidad,
      moneda: producto ? normalizarMonedaCotizacion(producto.moneda) : monedaPorDefecto,
    };
  });
  const conPrecio = lineas.filter(l => l.subtotal !== null);
  const monedas = new Set(conPrecio.map(l => l.moneda));
  return {
    lineas,
    publicos,
    total: monedas.size === 1 ? conPrecio.reduce((suma, l) => suma + (l.subtotal ?? 0), 0) : null,
    moneda: conPrecio[0]?.moneda ?? monedaPorDefecto,
    pendientes: lineas.length - conPrecio.length,
  };
}

function formatoMoneda(valor: number, moneda: string, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'es-CO', {
    style: 'currency',
    currency: moneda,
    maximumFractionDigits: moneda === 'COP' ? 0 : 2,
  }).format(valor);
}

/** Total sin símbolo: las plantillas añaden la moneda detrás. */
export function formatTotalCotizacion(total: number | null, locale: Locale): string {
  if (total === null) return locale === 'en' ? 'To be validated' : 'Por validar';
  return new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'es-CO', {
    maximumFractionDigits: 0,
  }).format(total);
}

/** Aclara que el total no incluye lo pendiente, si hay de las dos clases. */
export function avisoPreciosCliente(
  valoracion: Pick<Valoracion<unknown>, 'total' | 'moneda' | 'pendientes'>,
  locale: Locale
): string | null {
  if (valoracion.total === null || valoracion.pendientes === 0) return null;
  const total = formatoMoneda(valoracion.total, valoracion.moneda, locale);
  return locale === 'en'
    ? `Estimated total excluding products to be validated: ${total}`
    : `Total orientativo sin los productos por validar: ${total}`;
}

/** `sin_acreditar`: el correo tiene acuerdo, pero nada prueba que lo haya escrito su dueño. */
export type EstadoB2b = 'ninguno' | 'aplicado' | 'sin_acreditar';

/** Avisos en texto plano, sólo para el correo interno. */
export function avisosPreciosEquipo(
  pedidos: ReadonlyArray<{ precio_unitario?: unknown }>,
  valoracion: Valoracion<{ nombre: string }>,
  contexto: { b2b: EstadoB2b; fallo: boolean }
): string[] {
  if (contexto.fallo) {
    return ['No se pudieron consultar los precios del catálogo: revisar antes de ofertar.'];
  }
  const avisos: string[] = [];
  if (contexto.b2b === 'aplicado') avisos.push('Precios del acuerdo B2B del cliente.');
  if (contexto.b2b === 'sin_acreditar') {
    avisos.push(
      'Este correo tiene un acuerdo B2B sin aplicar: la solicitud llegó sin sesión y el correo no está confirmado. Se muestra el precio público.'
    );
  }
  valoracion.lineas.forEach((linea, i) => {
    const visto = Number(pedidos[i]?.precio_unitario ?? 0);
    const publico = valoracion.publicos[i] ?? null;
    if (!(visto > 0) || !Number.isFinite(visto) || visto === publico) return;
    const actual = publico === null ? 'por validar' : formatoMoneda(publico, linea.moneda, 'es');
    avisos.push(
      `Precio mostrado en la web distinto al del catálogo en ${linea.nombre}: ${formatoMoneda(visto, linea.moneda, 'es')} (catálogo: ${actual}).`
    );
  });
  return avisos;
}
