/**
 * Huella de lo que cobra una oferta: líneas, precios, IVA, moneda y total.
 *
 * enviar-cotizacion la guarda en `metadata.oferta_enviada_huella`. Si la oferta
 * cambia después por cualquier vía (CMS, OCR, MCP…), deja de coincidir y el enlace
 * que ya tiene el cliente no cobra hasta que se reenvíe.
 */
import { hashTokenSha256, parseLineasOferta } from './cotizacion-oferta.ts';

export interface OfertaCobrable {
  productos?: unknown;
  moneda?: string | null;
  impuestos_incluidos?: boolean | null;
  precio_total_ofertado?: number | string | null;
  metadata?: unknown;
}

export async function huellaOferta(oferta: OfertaCobrable): Promise<string> {
  const lineas = parseLineasOferta(oferta.productos).map(l => [
    l.slug || l.nombre,
    l.cantidad,
    l.precio_unitario,
    l.tratamiento_iva ?? null,
    l.precio_pendiente_validar === true,
    l.moneda.toUpperCase(),
  ]);
  return await hashTokenSha256(
    JSON.stringify([
      lineas,
      String(oferta.moneda ?? '').toUpperCase(),
      oferta.impuestos_incluidos === true,
      Math.round(Number(oferta.precio_total_ofertado ?? 0) * 100),
    ])
  );
}

/** `false` en ofertas enviadas antes de guardar la huella: no hay con qué comparar. */
export async function ofertaCambioTrasEnvio(oferta: OfertaCobrable): Promise<boolean> {
  const metadata = (oferta.metadata ?? {}) as { oferta_enviada_huella?: unknown };
  const enviada = metadata.oferta_enviada_huella;
  return typeof enviada === 'string' && enviada !== (await huellaOferta(oferta));
}
