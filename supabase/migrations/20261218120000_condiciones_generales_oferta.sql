-- Condiciones generales de la oferta (jurídico 17-12-2026).
-- El texto vive en src/lib/condiciones-generales-oferta.ts.
-- Estas plantillas solo guardan los marcadores que el envío rellena.

UPDATE email_templates
SET html = replace(
  html,
  '<p><strong>Condiciones</strong></p><pre>{{condiciones}}</pre>',
  '{{condiciones_cotizacion_html}}<p style="margin:16px 0 8px;font-family:Segoe UI,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.45"><strong>Condiciones</strong></p>{{condiciones_generales_html}}'
)
WHERE html LIKE '%<p><strong>Condiciones</strong></p><pre>{{condiciones}}</pre>%'
  AND html NOT LIKE '%condiciones_generales_html%';

UPDATE email_templates
SET html = replace(
  html,
  '<p><strong>Condiciones:</strong></p><pre>{{condiciones}}</pre>',
  '{{condiciones_cotizacion_html}}<p style="margin:16px 0 8px;font-family:Segoe UI,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.45"><strong>Condiciones</strong></p>{{condiciones_generales_html}}'
)
WHERE html LIKE '%<p><strong>Condiciones:</strong></p><pre>{{condiciones}}</pre>%'
  AND html NOT LIKE '%condiciones_generales_html%';

UPDATE email_templates
SET html = replace(
  html,
  '<p><strong>Condiciones / Terms</strong></p><pre>{{condiciones}}</pre>',
  '{{condiciones_cotizacion_html}}<p style="margin:16px 0 8px;font-family:Segoe UI,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.45"><strong>Condiciones / Terms</strong></p>{{condiciones_generales_html}}'
)
WHERE html LIKE '%<p><strong>Condiciones / Terms</strong></p><pre>{{condiciones}}</pre>%'
  AND html NOT LIKE '%condiciones_generales_html%';

UPDATE email_templates
SET html = replace(
  html,
  '<p><strong>Observaciones / condiciones:</strong></p><pre>{{condiciones}}</pre>',
  '{{condiciones_cotizacion_html}}<p style="margin:16px 0 8px;font-family:Segoe UI,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.45"><strong>Condiciones</strong></p>{{condiciones_generales_html}}'
)
WHERE html LIKE '%<p><strong>Observaciones / condiciones:</strong></p><pre>{{condiciones}}</pre>%'
  AND html NOT LIKE '%condiciones_generales_html%';

UPDATE email_templates
SET html = replace(
  html,
  '<p><strong>Notes / terms:</strong></p><pre>{{condiciones}}</pre>',
  '{{condiciones_cotizacion_html}}<p style="margin:16px 0 8px;font-family:Segoe UI,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.45"><strong>Terms</strong></p>{{condiciones_generales_html}}'
)
WHERE html LIKE '%<p><strong>Notes / terms:</strong></p><pre>{{condiciones}}</pre>%'
  AND html NOT LIKE '%condiciones_generales_html%';

UPDATE email_templates
SET html = replace(
  html,
  '<p><strong>Terms:</strong></p><pre>{{condiciones}}</pre>',
  '{{condiciones_cotizacion_html}}<p style="margin:16px 0 8px;font-family:Segoe UI,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.45"><strong>Terms</strong></p>{{condiciones_generales_html}}'
)
WHERE html LIKE '%<p><strong>Terms:</strong></p><pre>{{condiciones}}</pre>%'
  AND html NOT LIKE '%condiciones_generales_html%';

UPDATE email_templates
SET html = replace(
  html,
  '<p>Hola <strong>{{cliente_nombre}}</strong>,</p><p>Soy <strong>{{nombre_comercial}}</strong>, asesor(a) comercial de I-ME. Te envío el presupuesto con el detalle completo.</p>',
  '{{cuerpo_juridico}}'
)
WHERE clave IN ('presupuesto', 'presupuesto_es_en')
  AND html NOT LIKE '%cuerpo_juridico%';

-- La nota opcional del correo, si ya está entre el saludo y el párrafo del asesor, se conserva.
UPDATE email_templates
SET html = replace(
  html,
  '<p>Hola <strong>{{cliente_nombre}}</strong>,</p>{{nota_correo_html}}<p>Soy <strong>{{nombre_comercial}}</strong>, asesor(a) comercial de I-ME. Te envío el presupuesto con el detalle completo.</p>',
  '{{cuerpo_juridico}}{{nota_correo_html}}'
)
WHERE clave = 'presupuesto'
  AND html NOT LIKE '%cuerpo_juridico%';

UPDATE email_templates
SET html = replace(
  html,
  '<p>Hola <strong>{{cliente_nombre}}</strong>,<br>Hello <strong>{{cliente_nombre}}</strong>,</p>{{nota_correo_html}}<p>Soy <strong>{{nombre_comercial}}</strong>, asesor(a) comercial de I-ME. Te envío el presupuesto con el detalle completo.<br>I am <strong>{{nombre_comercial}}</strong>, I-ME commercial advisor. Please find the full quotation attached.</p>',
  '{{cuerpo_juridico}}{{nota_correo_html}}'
)
WHERE clave = 'presupuesto_es_en'
  AND html NOT LIKE '%cuerpo_juridico%';

UPDATE email_templates
SET html = replace(
  html,
  '<p>Hemos preparado tu cotizacion. Puedes pagar por transferencia bancaria o con Wompi por el total ofertado.</p>',
  '{{cuerpo_juridico}}'
)
WHERE clave IN ('cotizacion_oferta_cliente', 'cotizacion_oferta_cliente_es')
  AND html NOT LIKE '%cuerpo_juridico%';

UPDATE email_templates
SET html = replace(
  html,
  '<p>Hemos preparado tu cotizacion. Revisa el detalle y formaliza el pedido cuando estes listo.</p>',
  '{{cuerpo_juridico}}'
)
WHERE clave IN ('cotizacion_oferta_cliente', 'cotizacion_oferta_cliente_es')
  AND html NOT LIKE '%cuerpo_juridico%';

UPDATE email_templates
SET html = replace(
  html,
  '<p>We prepared your quote. You can pay by bank transfer or with Wompi for the quoted total.</p>',
  '{{cuerpo_juridico}}'
)
WHERE clave = 'cotizacion_oferta_cliente_en'
  AND html NOT LIKE '%cuerpo_juridico%';

UPDATE email_templates
SET html = replace(
  html,
  '<p>We prepared your quote. Review the details and formalize the order when ready.</p>',
  '{{cuerpo_juridico}}'
)
WHERE clave = 'cotizacion_oferta_cliente_en'
  AND html NOT LIKE '%cuerpo_juridico%';

UPDATE email_templates
SET html = replace(html, '{{cuerpo_juridico}}', '{{cuerpo_juridico}}{{nota_correo_html}}')
WHERE clave IN (
  'presupuesto',
  'presupuesto_es_en',
  'cotizacion_oferta_cliente',
  'cotizacion_oferta_cliente_es',
  'cotizacion_oferta_cliente_en'
)
AND html LIKE '%{{cuerpo_juridico}}%'
AND html NOT LIKE '%nota_correo_html%';

UPDATE email_templates
SET html = html || '{{nota_condiciones}}'
WHERE clave IN (
  'transferencia_comprobante_rechazado',
  'transferencia_comprobante_rechazado_es',
  'transferencia_comprobante_rechazado_en'
)
AND html NOT LIKE '%nota_condiciones%';
