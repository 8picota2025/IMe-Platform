/**
 * Única fuente de las Condiciones Generales de la oferta
 * (texto jurídico del 17-12-2026). Correo, PDF y página pública
 * leen de aquí. El castellano es literal; el inglés es traducción fiel.
 */

export const SITIO_PUBLICO = 'https://i-me.com.co';

export const RUTA_CONDICIONES_GENERALES = {
  es: '/es/legal/condiciones-generales/',
  en: '/en/legal/general-conditions/',
} as const;

/** Política de tratamiento ya publicada. No se redacta otra. */
export const RUTA_POLITICA_DATOS = {
  es: '/es/legal/privacidad/',
  en: '/en/legal/privacy/',
} as const;

export const FRASE_POLITICA_DATOS = {
  es: 'política de tratamiento de datos',
  en: 'personal data processing policy',
} as const;

const MARCADOR_ENLACE = '[enlace]';

export type LocaleCondiciones = 'es' | 'en';
export type IdiomaCondiciones = LocaleCondiciones | 'es-en';

export function urlCondicionesGenerales(locale: LocaleCondiciones = 'es'): string {
  return `${SITIO_PUBLICO}${RUTA_CONDICIONES_GENERALES[locale]}`;
}

export function urlPoliticaDatos(locale: LocaleCondiciones = 'es'): string {
  return `${SITIO_PUBLICO}${RUTA_POLITICA_DATOS[locale]}`;
}

/** (A) Cuerpo del correo. Conserva el marcador [enlace]. */
export const PARRAFOS_CORREO_ES = [
  'Estimado cliente:',
  'Gracias por su interés en INTERNATIONAL MEDICAL ENTERPRISE IME S.A.S. Adjuntamos el presupuesto solicitado, con el detalle de producto, cantidades, valores e impuestos.',
  'La oferta tiene una vigencia de 30 días calendario, y los pedidos formalizados dentro de los 10 días posteriores a su recepción pueden acceder a un descuento de hasta el 3 %.',
  'El presupuesto se rige por nuestras Condiciones Generales, incluidas al pie del PDF y disponibles en [enlace].',
  'Quedamos atentos: +57 313 724 7353.',
] as const;

export const PARRAFOS_CORREO_EN = [
  'Dear customer:',
  'Thank you for your interest in INTERNATIONAL MEDICAL ENTERPRISE IME S.A.S. Please find attached the quotation you requested, with the product detail, quantities, amounts and taxes.',
  'The offer is valid for 30 calendar days, and orders formalized within 10 days after receipt may qualify for a discount of up to 3 %.',
  'The quotation is governed by our General Conditions, included at the foot of the PDF and available at [enlace].',
  'We remain at your disposal: +57 313 724 7353.',
] as const;

export const TITULO_CONDICIONES_ES =
  'CONDICIONES GENERALES DE LA OFERTA — INTERNATIONAL MEDICAL ENTERPRISE IME S.A.S.';

export const TITULO_CONDICIONES_EN =
  'GENERAL CONDITIONS OF THE OFFER — INTERNATIONAL MEDICAL ENTERPRISE IME S.A.S.';

/** (B) Cláusulas, texto literal en castellano. */
export const CLAUSULAS_ES = [
  '1. Alcance. Estas condiciones aplican a todo presupuesto de I-ME. Lo indicado en la cotización particular (producto, cantidad, precio, plazos, garantía y forma de pago) prevalece sobre ellas. La disponibilidad se confirma al formalizar el pedido.',
  '2. Precio e impuestos. Valores en pesos colombianos, con el IVA y demás impuestos discriminados según corresponda. Precio sujeto a variaciones mínimas por cambio de moneda u otros factores externos, que se informarán antes de formalizar el pedido. Una vez formalizado el pedido, el precio queda fijo.',
  '3. Vigencia y descuento. La oferta tiene una vigencia de 30 días calendario, salvo que la cotización indique otro plazo. Descuento de hasta el 3 % para pedidos válidos formalizados dentro de los 10 días posteriores a la recepción del presupuesto.',
  '4. Pago. El pago se hace por transferencia bancaria a la cuenta a nombre de I-ME. El anticipo y el saldo son los que indique la cotización particular.',
  '5. Entrega. El plazo es orientativo, normalmente de 4 a 8 semanas calendario según el fabricante, y prevalece el plazo indicado en cada cotización. Se cuenta desde la formalización de la orden de compra y la recepción del anticipo, cuando lo haya. La entrega se hace en las instalaciones del cliente, en la ciudad acordada. El transporte a ciudades principales está incluido, y los destinos especiales se cotizan aparte.',
  '6. Registro sanitario y especificaciones. Los equipos se ofrecen con el registro sanitario o permiso INVIMA aplicable. El número de registro y su vigencia, así como las referencias, modelos, voltajes y especificaciones técnicas, se confirman antes de formalizar el pedido. Un producto cuyo registro no esté confirmado no se entrega.',
  '7. Garantía. Se aplica la garantía de fábrica según el fabricante y la ficha técnica, con el tiempo y alcance que indique la cotización, sin perjuicio de la garantía legal cuando aplique. La garantía cubre defectos de fabricación. No cubre mal uso, manipulación inadecuada, intervenciones no autorizadas ni causas externas.',
  '8. Instalación y puesta en marcha (cuando aplique). Incluye instalación, puesta en funcionamiento, verificación básica y capacitación inicial al personal designado. Está sujeta a que el lugar cumpla las condiciones técnicas, de infraestructura y de acceso.',
  '9. Pólizas. En operaciones de más de $10.000.000 COP se podrán constituir pólizas de buen manejo del anticipo y de cumplimiento. Su expedición queda sujeta a la aprobación de la aseguradora y a la formalización contractual.',
  '10. Datos personales. I-ME trata los datos del cliente únicamente para gestionar la oferta y el pedido, conforme a su política de tratamiento de datos.',
] as const;

export const CLAUSULAS_EN = [
  '1. Scope. These conditions apply to every I-ME quotation. What is stated in the particular quotation (product, quantity, price, timelines, warranty and method of payment) prevails over them. Availability is confirmed when the order is formalized.',
  '2. Price and taxes. Amounts in Colombian pesos, with VAT and other taxes itemized as applicable. The price is subject to minimal variations due to exchange rates or other external factors, which will be reported before the order is formalized. Once the order is formalized, the price is fixed.',
  '3. Validity and discount. The offer is valid for 30 calendar days, unless the quotation states another term. A discount of up to 3 % applies to valid orders formalized within 10 days after receipt of the quotation.',
  '4. Payment. Payment is made by bank transfer to the account in the name of I-ME. The advance and the balance are those stated in the particular quotation.',
  "5. Delivery. The lead time is indicative, normally 4 to 8 calendar weeks depending on the manufacturer, and the lead time stated in each quotation prevails. It is counted from formalization of the purchase order and receipt of the advance, when there is one. Delivery is made at the customer's premises, in the agreed city. Transport to main cities is included, and special destinations are quoted separately.",
  '6. Sanitary registration and specifications. The equipment is offered with the applicable sanitary registration or INVIMA permit. The registration number and its validity, as well as references, models, voltages and technical specifications, are confirmed before the order is formalized. A product whose registration is not confirmed is not delivered.',
  "7. Warranty. The manufacturer's warranty applies according to the manufacturer and the technical data sheet, for the period and scope stated in the quotation, without prejudice to the statutory warranty where it applies. The warranty covers manufacturing defects. It does not cover misuse, improper handling, unauthorized work or external causes.",
  '8. Installation and commissioning (where applicable). It includes installation, start-up, basic verification and initial training of the designated staff. It is subject to the site meeting the technical, infrastructure and access conditions.',
  "9. Bonds. For transactions over $10,000,000 COP, advance-payment handling bonds and performance bonds may be arranged. Their issue is subject to the insurer's approval and to contractual formalization.",
  "10. Personal data. I-ME processes the customer's data solely to manage the offer and the order, in accordance with its personal data processing policy.",
] as const;

export const CIERRE_ES = [
  'Gracias por su confianza.',
  'INTERNATIONAL MEDICAL ENTERPRISE IME S.A.S. — Calidad, respaldo y confianza en cada solución.',
] as const;

export const CIERRE_EN = [
  'Thank you for your trust.',
  'INTERNATIONAL MEDICAL ENTERPRISE IME S.A.S. — Quality, support and trust in every solution.',
] as const;

export interface BloqueCondiciones {
  texto: string;
  destacado?: boolean;
  fraseEnlace?: string;
  urlEnlace?: string;
}

function localeDe(idioma: IdiomaCondiciones): LocaleCondiciones {
  return idioma === 'en' ? 'en' : 'es';
}

export function parrafosCorreo(locale: LocaleCondiciones): readonly string[] {
  return locale === 'en' ? PARRAFOS_CORREO_EN : PARRAFOS_CORREO_ES;
}

export function bloquesCondiciones(locale: LocaleCondiciones): BloqueCondiciones[] {
  const titulo = locale === 'en' ? TITULO_CONDICIONES_EN : TITULO_CONDICIONES_ES;
  const clausulas = locale === 'en' ? CLAUSULAS_EN : CLAUSULAS_ES;
  const cierre = locale === 'en' ? CIERRE_EN : CIERRE_ES;
  const frase = FRASE_POLITICA_DATOS[locale];
  const urlDatos = urlPoliticaDatos(locale);
  return [
    { texto: titulo, destacado: true },
    ...clausulas.map(texto =>
      texto.includes(frase) ? { texto, fraseEnlace: frase, urlEnlace: urlDatos } : { texto }
    ),
    ...cierre.map(texto => ({ texto, destacado: true })),
  ];
}

const ESTILO_PARRAFO =
  'margin:0 0 12px;font-family:Segoe UI,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5;white-space:normal';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parrafoHtml(texto: string, enlace?: { frase: string; url: string }): string {
  if (!enlace || !texto.includes(enlace.frase)) {
    return `<p style="${ESTILO_PARRAFO}">${escapeHtml(texto)}</p>`;
  }
  const [antes = '', despues = ''] = texto.split(enlace.frase);
  const ancla = `<a href="${enlace.url}" style="color:#005e60">${escapeHtml(enlace.frase)}</a>`;
  return `<p style="${ESTILO_PARRAFO}">${escapeHtml(antes)}${ancla}${escapeHtml(despues)}</p>`;
}

/** (A) en HTML, con [enlace] sustituido por la URL pública. */
export function htmlCuerpoCorreoPresupuesto(idioma: IdiomaCondiciones = 'es'): string {
  const locales: LocaleCondiciones[] = idioma === 'es-en' ? ['es', 'en'] : [localeDe(idioma)];
  return locales
    .map(locale => {
      const url = urlCondicionesGenerales(locale);
      const ancla = `<a href="${url}" style="color:#005e60">${url}</a>`;
      return parrafosCorreo(locale)
        .map(parrafo => parrafoHtml(parrafo).replace(escapeHtml(MARCADOR_ENLACE), ancla))
        .join('');
    })
    .join('');
}

/** (B) en HTML de texto normal, sin monoespaciado. El punto 10 enlaza la política publicada. */
export function htmlCondicionesGenerales(idioma: IdiomaCondiciones = 'es'): string {
  const locales: LocaleCondiciones[] = idioma === 'es-en' ? ['es', 'en'] : [localeDe(idioma)];
  return locales
    .map(locale =>
      bloquesCondiciones(locale)
        .map(bloque =>
          parrafoHtml(
            bloque.texto,
            bloque.fraseEnlace && bloque.urlEnlace
              ? { frase: bloque.fraseEnlace, url: bloque.urlEnlace }
              : undefined
          )
        )
        .join('')
    )
    .join('');
}

/**
 * Notas propias de la cotización (entrega, garantía de esa oferta),
 * encima de las condiciones generales. Texto normal, no monoespaciado.
 */
export function htmlNotasDeEstaCotizacion(texto: string, idioma: IdiomaCondiciones = 'es'): string {
  const limpio = texto.replace(/\r\n/g, '\n').trim();
  if (!limpio) return '';
  const rotulo =
    idioma === 'en'
      ? 'For this quotation'
      : idioma === 'es-en'
        ? 'De esta cotización / For this quotation'
        : 'De esta cotización';
  const cuerpo = escapeHtml(limpio).replace(/\n/g, '<br>');
  return `<p style="${ESTILO_PARRAFO}"><strong>${rotulo}</strong></p><p style="${ESTILO_PARRAFO}">${cuerpo}</p>`;
}

/** Una línea para vistas y correos de seguimiento. No repite las cláusulas. */
export function htmlNotaCondiciones(idioma: IdiomaCondiciones = 'es'): string {
  if (idioma === 'es-en') {
    return `<p style="${ESTILO_PARRAFO}">Este presupuesto se rige por las <a href="${urlCondicionesGenerales('es')}" style="color:#005e60">Condiciones Generales</a>. / This quotation is governed by the <a href="${urlCondicionesGenerales('en')}" style="color:#005e60">General Conditions</a>.</p>`;
  }
  if (idioma === 'en') {
    return `<p style="${ESTILO_PARRAFO}">This quotation is governed by the <a href="${urlCondicionesGenerales('en')}" style="color:#005e60">General Conditions</a>.</p>`;
  }
  return `<p style="${ESTILO_PARRAFO}">Este presupuesto se rige por las <a href="${urlCondicionesGenerales('es')}" style="color:#005e60">Condiciones Generales</a>.</p>`;
}

export function textoNotaCondiciones(idioma: IdiomaCondiciones = 'es'): string {
  if (idioma === 'en') return `General Conditions: ${urlCondicionesGenerales('en')}`;
  if (idioma === 'es-en') {
    return `Condiciones Generales: ${urlCondicionesGenerales('es')}`;
  }
  return `Condiciones Generales: ${urlCondicionesGenerales('es')}`;
}

/** Fragmento de plantilla: notas de la cotización arriba, (B) bajo el rótulo Condiciones. */
export function bloqueCondicionesPlantilla(rotulo: string): string {
  return (
    '{{condiciones_cotizacion_html}}' +
    `<p style="margin:16px 0 8px;font-family:Segoe UI,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.45"><strong>${rotulo}</strong></p>` +
    '{{condiciones_generales_html}}'
  );
}
