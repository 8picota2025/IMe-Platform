/**
 * Contraste entre lo que cobró la pasarela y lo que debía el pedido, y turno
 * para ejecutar los efectos de un pago una sola vez.
 */

export interface PedidoCobrado {
  id: string;
  total: number | string | null;
  moneda: string | null;
  proveedor_pago: string | null;
  solicitud_cotizacion_id: string | null;
  items: unknown;
}

interface CobroLeido {
  centavos: number | null;
  moneda: string | null;
  referencia: string | null;
}

/** Transacción de Wompi o sesión de Stripe, tal como la devuelve su API. */
function leerCobro(raw: unknown): CobroLeido {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const importe = r.amount_in_cents ?? r.amount_total;
  const texto = (v: unknown) => (typeof v === 'string' && v ? v : null);
  return {
    centavos: typeof importe === 'number' && Number.isFinite(importe) ? importe : null,
    moneda: texto(r.currency)?.toUpperCase() ?? null,
    referencia: texto(r.reference) ?? texto(r.client_reference_id),
  };
}

const centavos = (valor: unknown) => Math.round(Number(valor) * 100);

function importesEsperados(pedido: PedidoCobrado): number[] {
  const total = centavos(pedido.total);
  // El carrito internacional cobra en Stripe la suma de sus ítems, que puede no
  // ser el total (redondeo fiscal a unidades, cupones). Es un pago legítimo.
  if (pedido.proveedor_pago !== 'stripe' || pedido.solicitud_cotizacion_id) return [total];
  const items = Array.isArray(pedido.items) ? pedido.items : [];
  const suma = items.reduce(
    (acc: number, i: { cantidad?: unknown; precio_unitario?: unknown }) =>
      acc + centavos(i.precio_unitario) * Number(i.cantidad),
    0
  );
  return [total, suma];
}

/**
 * Describe la diferencia, o `null` si el cobro corresponde al pedido. El total
 * guardado es el que se firmó, ya con IVA, envío y retenciones: no se recalcula.
 * Tolera un centavo de redondeo. Un dato que la pasarela no envía no es una
 * diferencia: no se retiene un pago por eso.
 */
export function diferenciaDeCobro(
  pedido: PedidoCobrado,
  raw: unknown,
  /** Referencia por la que se preguntó: id del pedido o, en cobros antiguos, IME-Q-… */
  referencia: string
): string | null {
  const cobro = leerCobro(raw);
  if (cobro.referencia && cobro.referencia !== referencia && cobro.referencia !== pedido.id) {
    return `La referencia cobrada (${cobro.referencia}) no es la del pedido.`;
  }
  const moneda = String(pedido.moneda ?? 'COP').toUpperCase();
  if (cobro.moneda && cobro.moneda !== moneda) {
    return `Se cobro en ${cobro.moneda} y el pedido esta en ${moneda}.`;
  }
  const { centavos: cobrado } = cobro;
  if (cobrado !== null && !importesEsperados(pedido).some(e => Math.abs(e - cobrado) <= 1)) {
    return `Se cobro ${cobrado / 100} ${moneda} y el pedido es de ${Number(pedido.total)} ${moneda}.`;
  }
  return null;
}

// ── Turno de efectos ─────────────────────────────────────────

/** Estado guardado en la fila `pago_efectos` de pedido_eventos. */
export interface EstadoEfectos {
  estado: 'en_curso' | 'pendiente' | 'completo';
  turno: string;
  desde: string;
  hechos: string[];
}

/** Más que lo que puede vivir una función: quien lo tenía ya no sigue. */
const TURNO_CADUCA_MS = 5 * 60 * 1000;

export function leerEstadoEfectos(metadata: unknown): EstadoEfectos {
  const m = (metadata && typeof metadata === 'object' ? metadata : {}) as Partial<EstadoEfectos>;
  return {
    estado: m.estado === 'completo' || m.estado === 'en_curso' ? m.estado : 'pendiente',
    turno: String(m.turno ?? ''),
    desde: String(m.desde ?? ''),
    hechos: Array.isArray(m.hechos) ? m.hechos.map(String) : [],
  };
}

export function decidirTurno(
  previo: EstadoEfectos,
  ahora: number
): 'completo' | 'en_curso' | 'tomar' {
  if (previo.estado === 'completo') return 'completo';
  if (previo.estado === 'pendiente') return 'tomar';
  const desde = Date.parse(previo.desde);
  return Number.isFinite(desde) && ahora - desde < TURNO_CADUCA_MS ? 'en_curso' : 'tomar';
}

/**
 * UUID fijo para un texto. `pedido_eventos.id` es clave primaria: insertar con
 * un id derivado de pedido y tipo garantiza una sola fila sin añadir un índice.
 */
export async function uuidDeterminista(texto: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  const b = new Uint8Array(hash).slice(0, 16);
  b[6] = (b[6]! & 0x0f) | 0x80;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
