/**
 * Envio de emails transaccionales via Resend con plantillas editables
 * (tabla email_templates) y fallback a defaults en codigo.
 * Todos los envios se registran en email_log (best-effort).
 */

import { lineasDeResumen } from '../../../src/lib/quote-specs-summary.ts';
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { resultadoPlantillaInactiva } from '../../../src/lib/cotizacion-oferta.ts';
import { bloqueCondicionesPlantilla } from '../../../src/lib/condiciones-generales-oferta.ts';
import { construirPayloadResend } from '../../../src/lib/email-payload.ts';
import { inyectarNotaCorreoHtml } from '../../../src/lib/nota-correo.ts';

export const DESTINATARIOS_INTERNOS = (
  Deno.env.get('MAILER_INTERNAL') ?? 'root@i-me.com.co,comercial1@i-me.com.co'
)
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);

export const DESTINATARIOS_COMPRAS = (Deno.env.get('MAILER_COMPRAS') ?? 'comercial1@i-me.com.co')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

type EmailLocale = 'es' | 'en' | 'es-en';

function formatMoney(value: unknown, moneda: unknown, locale: EmailLocale = 'es'): string {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '';
  const currency = typeof moneda === 'string' && moneda ? moneda : 'COP';
  return new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'es-CO', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'COP' ? 0 : 2,
  }).format(amount);
}

export function itemsToHtml(
  items: Array<{
    nombre?: string;
    nombre_en?: string | null;
    cantidad?: number;
    modelo?: string;
    url?: string;
    precio_unitario?: number | null;
    subtotal?: number | null;
    moneda?: string;
    /** Sin precio: se dice «por validar» en vez de un importe. */
    por_validar?: boolean;
    notas?: string;
    notas_en?: string | null;
  }>,
  locale: EmailLocale = 'es'
): string {
  const fallbackName = locale === 'en' ? 'Product' : 'Producto';
  const unitLabel = locale === 'en' ? 'Unit' : locale === 'es-en' ? 'Unitario / Unit' : 'Unitario';
  const totalLabel =
    locale === 'en' ? 'Line total' : locale === 'es-en' ? 'Total / Line total' : 'Total';
  const pendingLabel =
    locale === 'en'
      ? 'to be validated'
      : locale === 'es-en'
        ? 'por validar / to be validated'
        : 'por validar';

  return items
    .map(i => {
      const cantidad = Number(i.cantidad ?? 1);
      const nombreEs = escapeHtml(String(i.nombre ?? fallbackName));
      const nombreEn = String(i.nombre_en ?? '').trim();
      const nombre =
        locale === 'es-en' &&
        nombreEn &&
        nombreEn.toLowerCase() !==
          String(i.nombre ?? '')
            .trim()
            .toLowerCase()
          ? `${nombreEs}<br><span style="color:#3d5a63">${escapeHtml(nombreEn)}</span>`
          : nombreEs;
      const precio = i.por_validar ? '' : formatMoney(i.precio_unitario, i.moneda, locale);
      const subtotal = i.por_validar ? '' : formatMoney(i.subtotal, i.moneda, locale);
      const valores =
        precio || subtotal || i.por_validar
          ? ` - ${unitLabel}: ${precio || pendingLabel} · ${totalLabel}: ${subtotal || pendingLabel}`
          : '';
      const modelo = i.modelo
        ? ` (${locale === 'en' ? 'Model' : 'Ref.'} ${escapeHtml(String(i.modelo))})`
        : '';
      const enlace = i.url
        ? `<br>${locale === 'en' ? 'Product page' : 'Ficha'}: <a href="${escapeHtml(String(i.url))}">${escapeHtml(String(i.url))}</a>`
        : '';
      const resumen = lineasDeResumen(i.notas)
        .map(linea => `<br>&bull; ${escapeHtml(linea)}`)
        .join('');
      const resumenEn =
        locale === 'es-en'
          ? lineasDeResumen(i.notas_en)
              .map(linea => `<br>&bull; ${escapeHtml(linea)}`)
              .join('')
          : '';
      return `<li>${cantidad} x ${nombre}${modelo}${valores}${resumen}${resumenEn}${enlace}</li>`;
    })
    .join('');
}

const DEFAULTS: Record<string, { asunto: string; html: string }> = {
  venta_interna: {
    asunto: 'Nueva venta {{referencia}} - {{total}} COP',
    html: '<h2>Nueva venta confirmada</h2><p>Pedido: <strong>{{referencia}}</strong></p><p>Cliente: {{cliente_nombre}} ({{cliente_email}})</p><p>Total: <strong>{{total}} {{moneda}}</strong></p><ul>{{items_html}}</ul><p>Fecha: {{fecha}}</p>',
  },
  cotizacion_interna: {
    asunto: 'Nueva cotizacion de {{cliente_nombre}} - I-ME',
    html: '<h2>Nueva solicitud de cotizacion</h2><p>Nombre: {{cliente_nombre}}</p><p>Empresa: {{empresa}}</p><p>Email: {{cliente_email}}</p><p>Telefono: {{telefono}}</p><ul>{{items_html}}</ul><p>Mensaje: {{mensaje}}</p>',
  },
  cotizacion_flujo_fallido_interna: {
    asunto: 'Acción requerida: falló flujo de cotización {{referencia}}',
    html: '<h2>Fallo en flujo crítico de cotización</h2><p><strong>Referencia:</strong> {{referencia}}</p><p><strong>Cliente:</strong> {{cliente_nombre}} ({{cliente_email}})</p><p><strong>Etapa:</strong> {{etapa_fallo}}</p><p><strong>Error:</strong> {{error_flujo}}</p><p>La solicitud quedó registrada. Revise CRM y el log operativo antes de reintentar.</p>',
  },
  pedido_confirmacion_cliente: {
    asunto: 'Confirmacion de tu pedido {{referencia}} - I-ME',
    html: '<h2>Gracias por tu compra, {{cliente_nombre}}</h2><p>Hemos recibido el pago de tu pedido <strong>{{referencia}}</strong>.</p><p>Total: <strong>{{total}} {{moneda}}</strong></p><ul>{{items_html}}</ul><p>Equipo I-ME</p>',
  },
  factura_emitida_cliente: {
    asunto: 'Factura electronica emitida para tu pedido {{referencia}} - I-ME',
    html: '<h2>Hola {{cliente_nombre}}</h2><p>Tu factura electronica fue emitida para el pedido <strong>{{referencia}}</strong>.</p><p><strong>Factura:</strong> {{numero_factura}}<br><strong>CUFE:</strong> {{cufe}}</p><p>Siigo tambien enviara el documento al correo de facturacion registrado.</p><p>Equipo I-ME</p>',
  },
  factura_error_interna: {
    asunto: 'Accion requerida: factura electronica {{referencia}} no emitida',
    html: '<h2>Factura electronica no emitida</h2><p>Pedido: <strong>{{referencia}}</strong></p><p>Cliente: {{cliente_email}}</p><p>Error: {{error_factura}}</p><p>Revisa la factura en el CMS y reintenta solo despues de corregir los datos fiscales.</p>',
  },
  cotizacion_confirmacion_cliente: {
    asunto: 'Hemos recibido tu solicitud de cotizacion - I-ME',
    html: '<h2>Hola {{cliente_nombre}}</h2><p>Recibimos tu solicitud de presupuesto y te contactaremos en breve.</p><p><strong>Referencia:</strong> {{referencia}}</p><p><strong>Resumen solicitado:</strong></p><ul>{{items_html}}</ul><p><strong>Mensaje recibido:</strong></p><pre>{{mensaje}}</pre><p>Equipo I-ME<br>comercial1@i-me.com.co</p>',
  },
  evento_confirmacion_cliente: {
    asunto: 'Gracias por participar - I-ME',
    html:
      '<h2>Hola {{cliente_nombre}}</h2>' +
      '<p>Gracias por participar. Nos pondremos en contacto con usted para entregarle su regalo.</p>' +
      '<p>Equipo I-ME</p>',
  },
  cotizacion_confirmacion_cliente_es: {
    asunto: 'Hemos recibido tu solicitud de presupuesto - I-ME',
    html: '<h2>Hola {{cliente_nombre}}</h2><p>Recibimos tu solicitud de presupuesto y te contactaremos en breve.</p><p><strong>Referencia:</strong> {{referencia}}</p><p><strong>Resumen solicitado:</strong></p><ul>{{items_html}}</ul><p><strong>Mensaje recibido:</strong></p><pre>{{mensaje}}</pre><p>Equipo I-ME<br>comercial1@i-me.com.co</p>',
  },
  cotizacion_confirmacion_cliente_en: {
    asunto: 'We received your quote request - I-ME',
    html: '<h2>Hello {{cliente_nombre}}</h2><p>We received your quote request and our commercial team will contact you shortly.</p><p><strong>Reference:</strong> {{referencia}}</p><p><strong>Request summary:</strong></p><ul>{{items_html}}</ul><p><strong>Message received:</strong></p><pre>{{mensaje}}</pre><p>I-ME Team<br>comercial1@i-me.com.co</p>',
  },
  cotizacion_oferta_cliente: {
    asunto: 'Tu cotizacion I-ME — pago por transferencia {{referencia}}',
    html:
      '<div style="font-family:Segoe UI,Helvetica,Arial,sans-serif;color:#14201f;font-size:16px;line-height:1.5">{{cuerpo_juridico}}{{nota_correo_html}}<p><strong>Referencia:</strong> {{referencia}}</p><p><strong>Cliente:</strong> {{cliente_nombre}}</p><p><strong>Total a pagar:</strong> {{total}} {{moneda}}</p><p>{{iva_resumen}}</p><p><strong>Validez:</strong> {{validez}}</p><p><strong>Productos:</strong></p><ul>{{items_html}}</ul>' +
      bloqueCondicionesPlantilla('Condiciones') +
      '<p><strong>Datos bancarios:</strong></p><pre style="font-family:Segoe UI,Helvetica,Arial,sans-serif;font-size:15px;white-space:pre-wrap">{{datos_bancarios}}</pre>{{pago_wompi_html}}<p><a href="{{formalizar_url_href}}" style="display:inline-block;padding:12px 20px;background:#0b3d4a;color:#fff;text-decoration:none;border-radius:4px">Pagar por transferencia</a></p><p>Si el boton no funciona, copia este enlace:<br>{{formalizar_url}}</p><p>Equipo I-ME<br>comercial1@i-me.com.co</p></div>',
  },
  cotizacion_oferta_cliente_es: {
    asunto: 'Tu cotizacion I-ME — pago por transferencia {{referencia}}',
    html:
      '<div style="font-family:Segoe UI,Helvetica,Arial,sans-serif;color:#14201f;font-size:16px;line-height:1.5">{{cuerpo_juridico}}{{nota_correo_html}}<p><strong>Referencia:</strong> {{referencia}}</p><p><strong>Cliente:</strong> {{cliente_nombre}}</p><p><strong>Total a pagar:</strong> {{total}} {{moneda}}</p><p>{{iva_resumen}}</p><p><strong>Validez:</strong> {{validez}}</p><p><strong>Productos:</strong></p><ul>{{items_html}}</ul>' +
      bloqueCondicionesPlantilla('Condiciones') +
      '<p><strong>Datos bancarios:</strong></p><pre style="font-family:Segoe UI,Helvetica,Arial,sans-serif;font-size:15px;white-space:pre-wrap">{{datos_bancarios}}</pre>{{pago_wompi_html}}<p><a href="{{formalizar_url_href}}" style="display:inline-block;padding:12px 20px;background:#0b3d4a;color:#fff;text-decoration:none;border-radius:4px">Pagar por transferencia</a></p><p>Si el boton no funciona, copia este enlace:<br>{{formalizar_url}}</p><p>Equipo I-ME<br>comercial1@i-me.com.co</p></div>',
  },
  cotizacion_oferta_cliente_en: {
    asunto: 'Your I-ME quote — pay by bank transfer {{referencia}}',
    html:
      '<div style="font-family:Segoe UI,Helvetica,Arial,sans-serif;color:#14201f;font-size:16px;line-height:1.5">{{cuerpo_juridico}}{{nota_correo_html}}<p><strong>Reference:</strong> {{referencia}}</p><p><strong>Customer:</strong> {{cliente_nombre}}</p><p><strong>Amount due:</strong> {{total}} {{moneda}}</p><p>{{iva_resumen}}</p><p><strong>Valid until:</strong> {{validez}}</p><p><strong>Products:</strong></p><ul>{{items_html}}</ul>' +
      bloqueCondicionesPlantilla('Terms') +
      '<p><strong>Bank details:</strong></p><pre style="font-family:Segoe UI,Helvetica,Arial,sans-serif;font-size:15px;white-space:pre-wrap">{{datos_bancarios}}</pre>{{pago_wompi_html}}<p><a href="{{formalizar_url_href}}" style="display:inline-block;padding:12px 20px;background:#0b3d4a;color:#fff;text-decoration:none;border-radius:4px">Pay by bank transfer</a></p><p>If the button does not work, copy this link:<br>{{formalizar_url}}</p><p>I-ME Team<br>comercial1@i-me.com.co</p></div>',
  },
  presupuesto: {
    asunto: 'Presupuesto I-ME {{referencia}} — {{cliente_nombre}}',
    html:
      '<div style="font-family:Segoe UI,Helvetica,Arial,sans-serif;color:#14201f">' +
      '<div style="background:#005e60;color:#fff;padding:18px 20px;border-radius:10px 10px 0 0">' +
      '<div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.85">I-ME International Medical Enterprise</div>' +
      '<div style="font-size:22px;font-weight:700;margin-top:4px">Presupuesto</div>' +
      '<div style="margin-top:6px;font-size:13px">Ref. {{referencia}}</div></div>' +
      '<div style="border:1px solid #d7e3e2;border-top:0;padding:18px 20px;border-radius:0 0 10px 10px;font-size:16px;line-height:1.5">' +
      '{{cuerpo_juridico}}' +
      '{{nota_correo_html}}' +
      '<p><strong>Datos del cliente</strong><br>Nombre: {{cliente_nombre}}<br>Empresa: {{cliente_empresa}}<br>Email: {{cliente_email}}<br>Teléfono: {{cliente_telefono}}</p>' +
      '<p><strong>Asesor comercial</strong><br>{{nombre_comercial}}<br>{{correo_comercial}} · {{telefono_comercial}}</p>' +
      '<p><strong>Total a pagar:</strong> {{total}} {{moneda}} · <strong>Validez:</strong> {{validez}}</p>' +
      '<p>{{iva_resumen}}</p>' +
      '<p><strong>Productos</strong></p><ul>{{items_html}}</ul>' +
      bloqueCondicionesPlantilla('Condiciones') +
      '<p><strong>Datos bancarios</strong></p><pre style="font-family:Segoe UI,Helvetica,Arial,sans-serif;font-size:15px;white-space:pre-wrap">{{datos_bancarios}}</pre>' +
      '{{pago_wompi_html}}' +
      '<p>Puedes pagar por transferencia bancaria o con Wompi.</p>' +
      '<p><a href="{{formalizar_url_href}}" style="display:inline-block;padding:12px 20px;background:#005e60;color:#fff;text-decoration:none;border-radius:8px">Formalizar / pagar por transferencia</a></p>' +
      '<p style="font-size:12px;color:#5b6b6a">Si el botón no funciona:<br>{{formalizar_url}}</p>' +
      '<p>Saludos,<br>{{nombre_comercial}}<br>I-ME<br>{{correo_comercial}} · {{telefono_comercial}}</p></div></div>',
  },
  presupuesto_es_en: {
    asunto: 'Presupuesto / Quote I-ME {{referencia}} — {{cliente_nombre}}',
    html:
      '<div style="font-family:Segoe UI,Helvetica,Arial,sans-serif;color:#14201f">' +
      '<div style="background:#005e60;color:#fff;padding:18px 20px;border-radius:10px 10px 0 0">' +
      '<div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.85">I-ME International Medical Enterprise</div>' +
      '<div style="font-size:22px;font-weight:700;margin-top:4px">Presupuesto / Quotation</div>' +
      '<div style="margin-top:6px;font-size:13px">Ref. {{referencia}}</div></div>' +
      '<div style="border:1px solid #d7e3e2;border-top:0;padding:18px 20px;border-radius:0 0 10px 10px;font-size:16px;line-height:1.5">' +
      '{{cuerpo_juridico}}' +
      '{{nota_correo_html}}' +
      '<p><strong>Datos del cliente / Client</strong><br>Razón social / Company: {{cliente_empresa}}<br>NIT / Tax ID: {{cliente_nit}}<br>Contacto / Contact: {{cliente_nombre}}<br>Correo / Email: {{cliente_email}}<br>Teléfono / Phone: {{cliente_telefono}}<br>Dirección / Address: {{cliente_direccion}}<br>Ciudad / City: {{cliente_ciudad}}<br>País / Country: {{cliente_pais}}</p>' +
      '<p><strong>Emisor / Issuer</strong><br>International Medical Enterprise IME S.A.S.<br>NIT 901871720<br>{{correo_comercial}} · {{telefono_comercial}}<br>i-me.com.co</p>' +
      '<p><strong>Total a pagar / Amount due:</strong> {{total}} {{moneda}} · <strong>Validez / Valid until:</strong> {{validez}}</p>' +
      '<p>{{iva_resumen}}</p>' +
      '<p><strong>Productos / Products</strong></p><ul>{{items_html}}</ul>' +
      bloqueCondicionesPlantilla('Condiciones / Terms') +
      '<p><strong>Datos bancarios / Bank details</strong></p><pre style="font-family:Segoe UI,Helvetica,Arial,sans-serif;font-size:15px;white-space:pre-wrap">{{datos_bancarios}}</pre>' +
      '{{pago_wompi_html}}' +
      '<p>Puedes pagar por transferencia bancaria. Wompi aplica solo a pesos colombianos (COP).<br>You can pay by bank transfer. Wompi applies to Colombian pesos (COP) only.</p>' +
      '<p><a href="{{formalizar_url_href}}" style="display:inline-block;padding:12px 20px;background:#005e60;color:#fff;text-decoration:none;border-radius:8px">Formalizar / Accept and pay</a></p>' +
      '<p style="font-size:12px;color:#5b6b6a">Si el botón no funciona / If the button does not work:<br>{{formalizar_url}}</p>' +
      '<p>Saludos / Regards,<br>{{nombre_comercial}}<br>I-ME<br>{{correo_comercial}} · {{telefono_comercial}}</p></div></div>',
  },
  transferencia_recibida_interna: {
    asunto: 'Comprobante pendiente de validacion {{referencia}}',
    html: '<h2>Comprobante de transferencia recibido</h2><p>Pedido: <strong>{{referencia}}</strong></p><p>Cliente: {{cliente_nombre}} ({{cliente_email}})</p><p>Total: <strong>{{total}} {{moneda}}</strong></p><p>Validar el comprobante en el CMS de pedidos.</p>',
  },
  transferencia_recibida_cliente: {
    asunto: 'Recibimos tu comprobante — pedido {{referencia}}',
    html: '<h2>Hola {{cliente_nombre}}</h2><p>Recibimos tu comprobante de transferencia para el pedido <strong>{{referencia}}</strong> por <strong>{{total}} {{moneda}}</strong>.</p><p>Nuestro equipo validara el pago y te confirmara por este correo.</p><p>Equipo I-ME</p>',
  },
  pago_por_revisar_interna: {
    asunto: 'REVISAR PAGO: {{motivo}} — {{referencia}}',
    html: '<h2>{{motivo}}</h2><p><strong>Referencia:</strong> {{referencia}}</p><p>{{detalle}}</p><p><strong>Accion:</strong> {{accion}}</p>',
  },
  transferencia_comprobante_rechazado: {
    asunto: 'Comprobante no valido — reintenta la formalizacion {{referencia}}',
    html: '<h2>Hola {{cliente_nombre}}</h2><p>Revisamos el comprobante de transferencia asociado a tu presupuesto <strong>{{referencia}}</strong> y <strong>no pudo ser validado</strong>.</p><p><strong>Motivo:</strong> {{motivo}}</p><p>Por favor vuelve a realizar el pago (si aplica) y carga un comprobante valido para completar la formalizacion.</p><p><strong>Total ofertado:</strong> {{total}} {{moneda}}</p><p><a href="{{formalizar_url_href}}" style="display:inline-block;padding:12px 20px;background:#0b3d4a;color:#fff;text-decoration:none;border-radius:4px">Reintentar validacion del presupuesto</a></p><p>Si el boton no funciona, copia este enlace:<br>{{formalizar_url}}</p><p>Si tienes dudas, responde a este correo o escribenos a comercial1@i-me.com.co.</p>{{nota_condiciones}}<p>Equipo I-ME</p>',
  },
  transferencia_comprobante_rechazado_es: {
    asunto: 'Comprobante no valido — reintenta la formalizacion {{referencia}}',
    html: '<h2>Hola {{cliente_nombre}}</h2><p>Revisamos el comprobante de transferencia asociado a tu presupuesto <strong>{{referencia}}</strong> y <strong>no pudo ser validado</strong>.</p><p><strong>Motivo:</strong> {{motivo}}</p><p>Por favor vuelve a realizar el pago (si aplica) y carga un comprobante valido para completar la formalizacion.</p><p><strong>Total ofertado:</strong> {{total}} {{moneda}}</p><p><a href="{{formalizar_url_href}}" style="display:inline-block;padding:12px 20px;background:#0b3d4a;color:#fff;text-decoration:none;border-radius:4px">Reintentar validacion del presupuesto</a></p><p>Si el boton no funciona, copia este enlace:<br>{{formalizar_url}}</p><p>Si tienes dudas, responde a este correo o escribenos a comercial1@i-me.com.co.</p>{{nota_condiciones}}<p>Equipo I-ME</p>',
  },
  transferencia_comprobante_rechazado_en: {
    asunto: 'Payment receipt not valid — retry formalization {{referencia}}',
    html: '<h2>Hello {{cliente_nombre}}</h2><p>We reviewed the bank transfer receipt for your quote <strong>{{referencia}}</strong> and it <strong>could not be validated</strong>.</p><p><strong>Reason:</strong> {{motivo}}</p><p>Please transfer again if needed and upload a valid receipt to complete formalization.</p><p><strong>Quoted total:</strong> {{total}} {{moneda}}</p><p><a href="{{formalizar_url_href}}" style="display:inline-block;padding:12px 20px;background:#0b3d4a;color:#fff;text-decoration:none;border-radius:4px">Retry quote validation</a></p><p>If the button does not work, copy this link:<br>{{formalizar_url}}</p><p>Questions? Reply to this email or write to comercial1@i-me.com.co.</p>{{nota_condiciones}}<p>I-ME Team</p>',
  },
  compra_valorar_interna: {
    asunto: 'Compra a valorar {{referencia}} - {{total}} {{moneda}}',
    html: '<h2>Compra a valorar desde carrito</h2><p><strong>Accion requerida:</strong> validar precio unitario, disponibilidad, impuestos, envio y total final.</p><p>Referencia: <strong>{{referencia}}</strong></p><p>Cliente: {{cliente_nombre}} ({{cliente_email}})</p><p>Empresa: {{empresa}}</p><p>Telefono: {{telefono}}</p><p>Total orientativo: <strong>{{total}} {{moneda}}</strong></p><p>Productos:</p><ul>{{items_html}}</ul><p>Mensaje:</p><pre>{{mensaje}}</pre><p>Fecha: {{fecha}}</p>',
  },
  compra_valorar_confirmacion_cliente: {
    asunto: 'Recibimos tu solicitud de compra a valorar - I-ME',
    html: '<h2>Hola {{cliente_nombre}}</h2><p>Recibimos tu carrito. El pago online esta temporalmente no disponible, por eso nuestro equipo validara precio unitario, disponibilidad, impuestos, envio y total final antes de confirmar.</p><p><strong>Referencia:</strong> {{referencia}}</p><p>Total orientativo: <strong>{{total}} {{moneda}}</strong></p><p>Resumen solicitado:</p><ul>{{items_html}}</ul><p>Te contactaremos con la valoracion final.</p><p>Equipo I-ME</p>',
  },
  compra_valorar_confirmacion_cliente_es: {
    asunto: 'Recibimos tu solicitud de compra a valorar - I-ME',
    html: '<h2>Hola {{cliente_nombre}}</h2><p>Recibimos tu carrito. El pago online esta temporalmente no disponible, por eso nuestro equipo validara precio unitario, disponibilidad, impuestos, envio y total final antes de confirmar.</p><p><strong>Referencia:</strong> {{referencia}}</p><p>Total orientativo: <strong>{{total}} {{moneda}}</strong></p><p>Resumen solicitado:</p><ul>{{items_html}}</ul><p>Te contactaremos con la valoracion final.</p><p>Equipo I-ME</p>',
  },
  compra_valorar_confirmacion_cliente_en: {
    asunto: 'We received your purchase valuation request - I-ME',
    html: '<h2>Hello {{cliente_nombre}}</h2><p>We received your cart. Online payment is temporarily unavailable, so our team will validate unit prices, availability, taxes, shipping and final total before confirmation.</p><p><strong>Reference:</strong> {{referencia}}</p><p>Estimated total: <strong>{{total}} {{moneda}}</strong></p><p>Request summary:</p><ul>{{items_html}}</ul><p>We will contact you with the final valuation.</p><p>I-ME Team</p>',
  },
  pedido_estado_cliente: {
    asunto: 'Tu pedido {{referencia}} esta {{estado_label}} - I-ME',
    html: '<h2>Hola {{cliente_nombre}}</h2><p>Tu pedido <strong>{{referencia}}</strong> cambio de estado: <strong>{{estado_label}}</strong>.</p>{{tracking_html}}<p>Equipo I-ME</p>',
  },
  // CMS comercial: envio de catalogo/productos desde un comercial (rol
  // `ventas`) a un contacto externo. Vars: nombre_destinatario,
  // nombre_comercial, centro_medico, mensaje, lista_productos_html,
  // correo_comercial, telefono_comercial. `mensaje` y `lista_productos_html`
  // deben venir pre-escapados por el llamador (ver comercial-templates.ts).
  comercial_catalogo: {
    asunto: 'Catalogo I-ME para {{centro_medico}}',
    html:
      '<h2>Hola {{nombre_destinatario}}</h2>' +
      '<p>Soy <strong>{{nombre_comercial}}</strong>, asesor(a) comercial de I-ME International Medical Enterprise' +
      ' para {{centro_medico}}.</p>' +
      '<p>{{mensaje}}</p>' +
      '<p><strong>Productos compartidos:</strong></p>' +
      '<ul>{{lista_productos_html}}</ul>' +
      '<p>Quedo atento(a) a tus comentarios para coordinar una cotizacion o demostracion.</p>' +
      '<p>Saludos,<br>{{nombre_comercial}}<br>I-ME International Medical Enterprise<br>' +
      '{{correo_comercial}} · {{telefono_comercial}}</p>',
  },
};

// Respaldo para nuevas plantillas de estado si una migracion aun no fue aplicada.
for (const estado of [
  'pendiente',
  'pendiente_validacion',
  'pagado',
  'procesando',
  'preparando',
  'enviado',
  'entregado',
  'retrasado',
  'rechazado',
  'expirado',
  'cancelado',
  'reembolsado',
  'error_verificacion',
]) {
  DEFAULTS[`pedido_estado_${estado}_es`] = {
    asunto: 'Actualizacion de tu pedido {{referencia}} — {{estado_label}}',
    html: '<h2>Hola {{cliente_nombre}}</h2><p>{{mensaje_estado}}</p><p><strong>Pedido:</strong> {{referencia}}</p>{{tracking_html}}{{action_html}}<p>Equipo I-ME</p>',
  };
  DEFAULTS[`pedido_estado_${estado}_en`] = {
    asunto: 'Order {{referencia}} update — {{estado_label}}',
    html: '<h2>Hello {{cliente_nombre}}</h2><p>{{mensaje_estado}}</p><p><strong>Order:</strong> {{referencia}}</p>{{tracking_html}}{{action_html}}<p>I-ME Team</p>',
  };
}

function render(tpl: string, vars: Record<string, string>): string {
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, k: string) => vars[k] ?? '');
}

export interface EnvioResultado {
  ok: boolean;
  detalle?: string;
  /** Id del mensaje en Resend del último destinatario enviado (si el proveedor lo devolvió). */
  messageId?: string;
  /** Ids por destinatario, en orden de envío. */
  messageIds?: string[];
}

export interface EmailAdjunto {
  filename: string;
  content: string;
}

export interface EnviarEmailOpciones {
  failOnInactive?: boolean;
  idempotencyKey?: string;
  subjectOverride?: string;
  /** Dirección Reply-To (p. ej. el email del asesor). Sin valor no se envía el header. */
  replyTo?: string;
}

const EMAIL_MAX_ATTEMPTS = 3;

function emailErrorRetryable(status: number): boolean {
  return status === 429 || status >= 500;
}

function emailRetryDelayMs(response: Response, attempt: number): number {
  const retryAfter = Number(response.headers.get('retry-after') ?? 0);
  if (Number.isFinite(retryAfter) && retryAfter > 0) {
    return Math.min(retryAfter * 1000, 10_000);
  }
  return 1000 * 2 ** attempt;
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Renderiza la plantilla `clave` (DB con fallback a defaults) y la envia a
 * cada destinatario. `vars` deben venir ya escapadas si contienen input de
 * usuario (usar escapeHtml / itemsToHtml).
 *
 * `failOnInactive`: oferta send must pass true. Other callers keep skip-as-ok.
 */
export interface PrevisualizacionPlantilla {
  ok: boolean;
  asunto?: string;
  inactiva?: boolean;
  desconocida?: boolean;
  detalle?: string;
}

/** Comprueba que la plantilla existe y está activa, y devuelve el asunto renderizado (sin enviar). */
export async function previsualizarPlantilla(
  supabase: SupabaseClient,
  clave: string,
  vars: Record<string, string>
): Promise<PrevisualizacionPlantilla> {
  const { data } = await supabase
    .from('email_templates')
    .select('asunto, activo')
    .eq('clave', clave)
    .maybeSingle();
  const row = data as { asunto: string; activo: boolean } | null;
  if (row) {
    if (!row.activo) {
      const inactiva = resultadoPlantillaInactiva(clave, true);
      return { ok: false, inactiva: true, detalle: inactiva.detalle };
    }
    return { ok: true, asunto: render(row.asunto, vars) };
  }
  if (DEFAULTS[clave]) return { ok: true, asunto: render(DEFAULTS[clave].asunto, vars) };
  return { ok: false, desconocida: true, detalle: `plantilla desconocida: ${clave}` };
}

export async function enviarEmailPlantilla(
  supabase: SupabaseClient,
  clave: string,
  destinatarios: string[],
  vars: Record<string, string>,
  referencia?: string,
  adjuntos: EmailAdjunto[] = [],
  options: EnviarEmailOpciones = {}
): Promise<EnvioResultado> {
  const apiKey = Deno.env.get('MAILER_API_KEY') || Deno.env.get('RESEND_API_KEY');
  if (!apiKey) return { ok: false, detalle: 'MAILER_API_KEY no configurada' };

  let asunto: string;
  let html: string;
  const { data } = await supabase
    .from('email_templates')
    .select('asunto, html, activo')
    .eq('clave', clave)
    .maybeSingle();
  const row = data as { asunto: string; html: string; activo: boolean } | null;
  if (row) {
    if (!row.activo) {
      return resultadoPlantillaInactiva(clave, options.failOnInactive === true);
    }
    asunto = row.asunto;
    html = row.html;
  } else if (DEFAULTS[clave]) {
    asunto = DEFAULTS[clave].asunto;
    html = DEFAULTS[clave].html;
  } else {
    return { ok: false, detalle: `plantilla desconocida: ${clave}` };
  }

  const from = Deno.env.get('MAILER_FROM') ?? 'comercial1@i-me.com.co';
  const subject = render(options.subjectOverride ?? asunto, vars);
  let plantillaHtml = html;
  if (
    vars.condiciones_generales_html &&
    !plantillaHtml.includes('condiciones_generales_html') &&
    /<pre>\{\{condiciones\}\}<\/pre>/.test(plantillaHtml)
  ) {
    plantillaHtml = plantillaHtml.replace(
      /(<p><strong>(?:Condiciones(?:\s*\/\s*Terms)?|Observaciones\s*\/\s*condiciones|Notes\s*\/\s*terms|Terms)<\/strong><\/p>\s*)<pre>\{\{condiciones\}\}<\/pre>/,
      `{{condiciones_cotizacion_html}}$1{{condiciones_generales_html}}`
    );
  }
  let body = render(plantillaHtml, vars);
  if (vars.cuerpo_juridico && !plantillaHtml.includes('cuerpo_juridico')) {
    body = `${vars.cuerpo_juridico}${body}`;
  }
  if (vars.nota_condiciones && !plantillaHtml.includes('nota_condiciones')) {
    body += vars.nota_condiciones;
  }
  if (vars.pago_wompi_html && !html.includes('pago_wompi_html')) body += vars.pago_wompi_html;
  if (vars.iva_resumen && !html.includes('iva_resumen')) body += `<p>${vars.iva_resumen}</p>`;
  body = inyectarNotaCorreoHtml(html, body, vars.nota_correo_html ?? '');
  const resultados: string[] = [];
  const messageIds: string[] = [];
  let todosOk = true;

  for (const to of destinatarios) {
    let status: 'enviado' | 'fallido' = 'enviado';
    let errorTxt: string | null = null;
    const idempotencyKey = options.idempotencyKey
      ? `${options.idempotencyKey}:${to}`.slice(0, 256)
      : '';
    for (let attempt = 0; attempt < EMAIL_MAX_ATTEMPTS; attempt += 1) {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
          },
          body: JSON.stringify(
            construirPayloadResend({
              from,
              to,
              subject,
              html: body,
              adjuntos,
              replyTo: options.replyTo,
            })
          ),
        });
        if (res.ok || (res.status === 409 && idempotencyKey)) {
          status = 'enviado';
          errorTxt = null;
          if (res.ok) {
            const enviado = (await res.json().catch(() => null)) as { id?: unknown } | null;
            if (typeof enviado?.id === 'string') messageIds.push(enviado.id);
          }
          break;
        }
        status = 'fallido';
        errorTxt = `HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`;
        if (!emailErrorRetryable(res.status) || attempt === EMAIL_MAX_ATTEMPTS - 1) break;
        await sleep(emailRetryDelayMs(res, attempt));
      } catch (err) {
        status = 'fallido';
        errorTxt = err instanceof Error ? err.message : 'error desconocido';
        if (attempt === EMAIL_MAX_ATTEMPTS - 1) break;
        await sleep(1000 * 2 ** attempt);
      }
    }
    if (status === 'fallido') {
      todosOk = false;
      resultados.push(`${to}: ${errorTxt}`);
    }
    try {
      await supabase.from('email_log').insert({
        destinatario: to,
        plantilla: clave,
        referencia: referencia ?? null,
        status,
        error: errorTxt,
      });
    } catch {
      // log best-effort
    }
  }

  return {
    ok: todosOk,
    detalle: resultados.join('; ') || undefined,
    ...(messageIds.length > 0 ? { messageId: messageIds[messageIds.length - 1], messageIds } : {}),
  };
}

export const ESTADO_LABELS: Record<string, string> = {
  pagado: 'pagado',
  procesando: 'en preparacion',
  enviado: 'enviado',
  entregado: 'entregado',
  retrasado: 'retrasado por disponibilidad',
  cancelado: 'cancelado',
  reembolsado: 'reembolsado',
};
