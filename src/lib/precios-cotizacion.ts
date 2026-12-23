/**
 * Precios de una solicitud de cotización, siempre desde el catálogo.
 *
 * Mismo criterio que la web y `crear-pago`: precio vigente (oferta o regular) o acuerdo
 * B2B sobre la base, más el IVA que corresponda al producto y al destino. Los importes que envía el navegador no se usan; sólo sirven
 * para avisar al equipo si lo que vio el cliente era distinto.
 */
import {
  desgloseLinea,
  roundMoney,
  tratamientoDesdeProducto,
  type TratamientoIva,
} from './cotizacion-iva.ts';
import {
  resolvePrecioBase,
  resolvePrecioPublico,
} from '../../supabase/functions/_shared/precio-publico.ts';

type Locale = 'es' | 'en';

export interface ProductoPrecio {
  id: string;
  moneda: string | null;
  precio_regular: unknown;
  precio_oferta: unknown;
  oferta_inicio?: string | null;
  oferta_fin?: string | null;
  tarifa_iva_pct?: number | string | null;
  excluido_iva?: boolean | null;
}

export interface ListaPrecioB2b {
  descuentoPct: number;
  precios: ReadonlyMap<string, number>;
}

/**
 * - `colombia`: el cliente eligió mercado CO; IVA según cada producto.
 * - `referencia`: no se sabe el destino; mismos importes, con aviso.
 * - `sin_impuestos`: venta internacional o en USD, como en el checkout.
 */
export type RegimenImpuestos = 'colombia' | 'referencia' | 'sin_impuestos';

interface Importes {
  precio_unitario: number | null;
  subtotal: number | null;
  moneda: string;
}
type SinImportes<T> = Omit<T, keyof Importes>;

export interface Valoracion<T> {
  /** Lo que se guarda: precio neto y tratamiento de IVA, como espera el modelo de oferta. */
  lineas: Array<SinImportes<T> & Importes & { tratamiento_iva?: TratamientoIva }>;
  /** Lo que se muestra en los correos: importes con los impuestos que correspondan. */
  lineasCorreo: Array<SinImportes<T> & Importes & { por_validar: boolean }>;
  /** Precio que publica la web para cada línea, para comparar con lo que vio el cliente. */
  publicos: Array<number | null>;
  /**
   * Suma de `lineasCorreo` con precio; null si no hay ninguna o mezclan monedas. Es el mismo
   * total que calcula /comercial a partir de `lineas`.
   */
  total: number | null;
  moneda: string;
  pendientes: number;
  regimen: RegimenImpuestos;
  sinImpuestos: boolean;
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

export interface DestinoSolicitud {
  mercado?: unknown;
  /** Indicativo del teléfono. */
  pais?: unknown;
  moneda?: unknown;
}

const texto = (v: unknown) => (typeof v === 'string' ? v.trim().toUpperCase() : '');

/**
 * El mercado elegido manda, igual que en crear-pago. Sin mercado (lista de cotización y
 * formulario de contacto) sólo se conoce el indicativo del teléfono.
 */
export function regimenImpuestos(solicitud: DestinoSolicitud): RegimenImpuestos {
  if (texto(solicitud.moneda) === 'USD') return 'sin_impuestos';
  const mercado = texto(solicitud.mercado);
  if (mercado) return mercado === 'CO' ? 'colombia' : 'sin_impuestos';
  const pais = texto(solicitud.pais).replace(/^\+/, '');
  return !pais || pais === '57' || pais === 'CO' ? 'referencia' : 'sin_impuestos';
}

/** Prefijo del teléfono si es lo único por lo que la solicitud va sin IVA; si no, null. */
export function prefijoSinIva(solicitud: DestinoSolicitud): string | null {
  const { pais, ...resto } = solicitud;
  return regimenImpuestos(solicitud) === 'sin_impuestos' && regimenImpuestos(resto) === 'referencia'
    ? `+${texto(pais).replace(/^\+/, '').slice(0, 8)}`
    : null;
}

/** Pesos enteros, como la web y el editor de ofertas; otras monedas, dos decimales. */
const redondear = (valor: number, moneda: string) =>
  moneda === 'COP' ? Math.round(valor) : Math.round(valor * 100) / 100;

export function valorarLineas<T extends { slug: string; cantidad: number }>(
  pedidos: readonly T[],
  opciones: {
    /** null: no se pudieron consultar los precios y todo queda por validar. */
    catalogo: ReadonlyMap<string, ProductoPrecio> | null;
    lista: ListaPrecioB2b | null;
    /** Sólo cuenta si ninguna línea tiene precio: si no, manda la del producto. */
    moneda: string;
    regimen: RegimenImpuestos;
  }
): Valoracion<T> {
  const lineas: Valoracion<T>['lineas'] = [];
  const lineasCorreo: Valoracion<T>['lineasCorreo'] = [];
  const publicos: Array<number | null> = [];
  for (const pedido of pedidos) {
    const producto = opciones.catalogo?.get(pedido.slug);
    const moneda = producto ? normalizarMonedaCotizacion(producto.moneda) : opciones.moneda;
    const base = producto ? resolvePrecioBase(producto) : null;
    const acordado = producto ? baseConLista(opciones.lista, producto.id, base) : null;
    const neto = acordado === null ? null : redondear(acordado, moneda);
    const tratamiento: TratamientoIva =
      opciones.regimen === 'sin_impuestos' || moneda !== 'COP'
        ? 'excluido'
        : tratamientoDesdeProducto(producto);
    const importe = (precio: number, cantidad: number) =>
      desgloseLinea({ precioUnitario: precio, cantidad, tratamiento, impuestosIncluidos: false });

    publicos.push(producto ? resolvePrecioPublico(producto) : null);
    lineas.push({
      ...pedido,
      precio_unitario: neto,
      subtotal: neto === null ? null : importe(neto, pedido.cantidad).base,
      moneda,
      ...(producto ? { tratamiento_iva: tratamiento } : {}),
    });
    lineasCorreo.push({
      ...pedido,
      precio_unitario: neto === null ? null : importe(neto, 1).total,
      subtotal: neto === null ? null : importe(neto, pedido.cantidad).total,
      moneda,
      por_validar: neto === null,
    });
  }
  const conPrecio = lineasCorreo.filter(l => !l.por_validar);
  const moneda = conPrecio[0]?.moneda ?? opciones.moneda;
  const mismaMoneda = conPrecio.length > 0 && conPrecio.every(l => l.moneda === moneda);
  return {
    lineas,
    lineasCorreo,
    publicos,
    total: mismaMoneda ? roundMoney(conPrecio.reduce((n, l) => n + (l.subtotal ?? 0), 0)) : null,
    moneda,
    pendientes: lineas.length - conPrecio.length,
    regimen: opciones.regimen,
    sinImpuestos: opciones.regimen === 'sin_impuestos' || moneda !== 'COP',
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
export function formatTotalCotizacion(
  total: number | null,
  moneda: string,
  locale: Locale
): string {
  if (total === null) return locale === 'en' ? 'To be validated' : 'Por validar';
  return new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'es-CO', {
    maximumFractionDigits: moneda === 'COP' ? 0 : 2,
  }).format(total);
}

/**
 * Notas bajo las líneas: el total, si excluye algo o la plantilla no lo trae
 * (`mostrarTotal`), y qué impuestos incluyen los importes.
 */
export function avisosPreciosCliente(
  valoracion: Pick<
    Valoracion<unknown>,
    'total' | 'moneda' | 'pendientes' | 'regimen' | 'sinImpuestos'
  >,
  locale: Locale,
  mostrarTotal: boolean
): string[] {
  const en = locale === 'en';
  const { total, moneda, pendientes } = valoracion;
  if (total === null) return [];
  const avisos: string[] = [];
  if (pendientes > 0 || mostrarTotal) {
    const etiqueta = en ? 'Estimated total' : 'Total orientativo';
    const salvo =
      pendientes === 0
        ? ''
        : en
          ? ' excluding products to be validated'
          : ' sin los productos por validar';
    avisos.push(`${etiqueta}${salvo}: ${formatoMoneda(total, moneda, locale)}`);
  }
  if (valoracion.sinImpuestos) {
    avisos.push(
      en
        ? 'Prices exclude taxes: VAT and other taxes are not included.'
        : 'Precios sin impuestos: no incluyen IVA ni otros impuestos.'
    );
  } else if (valoracion.regimen === 'referencia') {
    avisos.push(
      en
        ? 'Reference price for Colombia; taxes depend on the product and destination.'
        : 'Precio de referencia para Colombia; los impuestos dependen del producto y del destino.'
    );
  }
  return avisos;
}

/** `sin_acreditar`: el correo tiene acuerdo, pero nada prueba que lo haya escrito su dueño. */
export type EstadoB2b = 'ninguno' | 'aplicado' | 'sin_acreditar';

/** Avisos en texto plano, sólo para el correo interno. */
export function avisosPreciosEquipo(
  pedidos: ReadonlyArray<{ precio_unitario?: unknown }>,
  valoracion: Valoracion<{ nombre: string }>,
  contexto: { b2b: EstadoB2b; fallo: boolean; prefijo: string | null }
): string[] {
  if (contexto.fallo) {
    return ['No se pudieron consultar los precios del catálogo: revisar antes de ofertar.'];
  }
  const avisos: string[] = [];
  if (contexto.prefijo) {
    avisos.push(
      `Sin IVA por el prefijo del teléfono (${contexto.prefijo}); confirma el destino antes de enviar la oferta.`
    );
  }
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
      `Precio mostrado en la web distinto al publicado en ${linea.nombre}: ${formatoMoneda(visto, linea.moneda, 'es')} (la web publica ahora: ${actual}).`
    );
  });
  return avisos;
}
