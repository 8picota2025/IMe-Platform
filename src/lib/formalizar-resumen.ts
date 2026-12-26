import { htmlNotaCondiciones } from './condiciones-generales-oferta';

/**
 * Resumen visible en la página de aceptación.
 * `es-en` muestra etiquetas y textos fijos en castellano e inglés.
 * Los datos del cliente ya vienen saneados (nunca un correo o teléfono de I-ME).
 */

export interface LineaFormalizar {
  nombre: string;
  nombre_en?: string | null;
  notas?: string | null;
  notas_en?: string | null;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  moneda: string;
  /** Lo decide el servidor; si falta (función anterior), la línea se muestra con su precio. */
  precio_pendiente?: boolean;
}

export interface CotizacionFormalizarVista {
  nombre?: string | null;
  empresa?: string | null;
  email?: string | null;
  telefono?: string | null;
  nit?: string | null;
  direccion?: string | null;
  ciudad?: string | null;
  pais?: string | null;
  condiciones?: string | null;
  condiciones_en?: string | null;
  validez_hasta?: string | null;
  idioma?: string | null;
  moneda: string;
  total: number;
  iva_resumen?: string | null;
  lineas: LineaFormalizar[];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fila(etiqueta: string, valor: string | null | undefined): string {
  const texto = String(valor ?? '').trim();
  if (!texto || texto === '—') return '';
  return `<div><dt>${escapeHtml(etiqueta)}:</dt><dd>${escapeHtml(texto)}</dd></div>`;
}

export function htmlResumenFormalizar(
  cotizacion: CotizacionFormalizarVista,
  money: (valor: number, moneda: string) => string
): string {
  const bilingue = cotizacion.idioma === 'es-en';
  const et = (es: string, en: string) =>
    cotizacion.idioma === 'en' ? en : bilingue ? `${es} / ${en}` : es;
  const condicionesEn = String(cotizacion.condiciones_en ?? '').trim();
  const hayPendientes = cotizacion.lineas.some(linea => linea.precio_pendiente === true);
  const avisoPendiente = et(
    'Precio por validar, no incluido en este pago. Lo recibirás en otro presupuesto.',
    'Price to be confirmed, not included in this payment. You will receive it in a separate quote.'
  );
  const avisoTotal = et(
    'El total incluye solo los productos con precio.',
    'The total covers only the priced products.'
  );
  const lineas = cotizacion.lineas
    .map(linea => {
      const nombreEn = String(linea.nombre_en ?? '').trim();
      const notasEn = String(linea.notas_en ?? '').trim();
      const extra =
        bilingue && nombreEn && nombreEn.toLowerCase() !== linea.nombre.trim().toLowerCase()
          ? `<br><span>${escapeHtml(nombreEn)}</span>`
          : '';
      const notas = String(linea.notas ?? '').trim();
      const notasHtml = notas ? `<br><small>${escapeHtml(notas)}</small>` : '';
      const notasEnHtml =
        bilingue && notasEn && notasEn !== notas ? `<br><small>${escapeHtml(notasEn)}</small>` : '';
      const precios =
        linea.precio_pendiente === true
          ? `<td colspan="2">${escapeHtml(avisoPendiente)}</td>`
          : `<td>${money(linea.precio_unitario, linea.moneda)}</td>
        <td>${money(linea.subtotal, linea.moneda)}</td>`;
      return `<tr>
        <td>${escapeHtml(linea.nombre)}${extra}${notasHtml}${notasEnHtml}</td>
        <td>${linea.cantidad}</td>
        ${precios}
      </tr>`;
    })
    .join('');
  return `
    <dl class="formalizar__tarjeta formalizar__datos">
    ${fila(et('Razón social', 'Company'), cotizacion.empresa)}
    ${fila(et('NIT', 'Tax ID'), cotizacion.nit)}
    ${fila(et('Contacto', 'Contact'), cotizacion.nombre)}
    ${fila(et('Correo', 'Email'), cotizacion.email)}
    ${fila(et('Teléfono', 'Phone'), cotizacion.telefono)}
    ${fila(et('Dirección', 'Address'), cotizacion.direccion)}
    ${fila(et('Ciudad', 'City'), cotizacion.ciudad)}
    ${fila(et('País', 'Country'), cotizacion.pais)}
    ${fila(et('Validez', 'Valid until'), cotizacion.validez_hasta)}
    </dl>
    <div class="formalizar__tarjeta formalizar__tarjeta--tabla"><table class="formalizar__table">
      <thead><tr>
        <th>${et('Producto', 'Product')}</th>
        <th>${et('Cant.', 'Qty')}</th>
        <th>${et('Precio unitario', 'Unit price')}</th>
        <th>${et('Subtotal', 'Subtotal')}</th>
      </tr></thead>
      <tbody>${lineas}</tbody>
    </table></div>
    <div class="formalizar__importe">
    <p class="formalizar__total">${et('Total a pagar', 'Amount due')}: <strong>${money(cotizacion.total, cotizacion.moneda)}</strong></p>
    ${hayPendientes ? `<p>${escapeHtml(avisoTotal)}</p>` : ''}
    ${cotizacion.iva_resumen ? `<p>${escapeHtml(cotizacion.iva_resumen)}</p>` : ''}
    </div>
    <section class="formalizar__tarjeta"><h2>${et('Condiciones', 'Terms')}</h2>
    <pre class="formalizar__condiciones">${escapeHtml(cotizacion.condiciones ?? '')}</pre></section>
    ${
      bilingue && condicionesEn
        ? `<section class="formalizar__tarjeta"><h2>Terms</h2><pre class="formalizar__condiciones">${escapeHtml(condicionesEn)}</pre></section>`
        : ''
    }
    ${htmlNotaCondiciones(cotizacion.idioma === 'en' ? 'en' : bilingue ? 'es-en' : 'es')}
  `;
}

/** «Etiqueta: valor» va en filas; el resto (instrucciones) se muestra debajo como texto. */
export function htmlDatosBancarios(texto: string): string {
  const lineas = texto
    .split('\n')
    .map(linea => linea.trim())
    .filter(Boolean);
  const esDato = (linea: string) => /^[^:]{1,30}: \S/.test(linea);
  const datos = lineas.filter(esDato).map(linea => {
    const corte = linea.indexOf(': ');
    return fila(linea.slice(0, corte), linea.slice(corte + 2));
  });
  const notas = lineas
    .filter(linea => !esDato(linea))
    .map(linea => `<p class="formalizar__bank-nota">${escapeHtml(linea)}</p>`);
  return `${datos.length ? `<dl class="formalizar__bank">${datos.join('')}</dl>` : ''}${notas.join('')}`;
}

export function saludoFormalizar(
  nombre: string | null | undefined,
  idioma: string | null | undefined
): string {
  const quien = String(nombre ?? '').trim() || 'cliente';
  if (idioma === 'es-en') {
    return `Hola ${quien}. Revisa la oferta. Puedes pagar por transferencia. Wompi solo aplica a pesos colombianos (COP). / Hello ${quien}. Review the offer. You can pay by bank transfer. Wompi applies to Colombian pesos (COP) only.`;
  }
  return `Hola ${quien}. Revisa la oferta. Puedes pagar por transferencia o con Wompi.`;
}
