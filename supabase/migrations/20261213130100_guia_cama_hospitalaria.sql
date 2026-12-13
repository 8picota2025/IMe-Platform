-- Guía de cama hospitalaria eléctrica (ES/EN).
-- Generada desde src/data/conocimiento-borradores/como-elegir-cama-hospitalaria-electrica.md.
-- Versionada y NO aplicada en producción: aplicar sólo con OK explícito.
-- La build ya publica el .md con `publicado: si` si la fila aún no está en articulos.

INSERT INTO articulos (slug, titulo_es, titulo_en, cuerpo_es, cuerpo_en, publicado, autor_tipo, cluster_id, tags)
SELECT nuevo.slug, nuevo.titulo_es, nuevo.titulo_en, nuevo.cuerpo_es, nuevo.cuerpo_en, true, 'ime', tc.id, nuevo.tags
FROM (
  VALUES (
    $ime_art$como-elegir-cama-hospitalaria-electrica$ime_art$,
    $ime_art$Cómo elegir una cama hospitalaria eléctrica en Colombia$ime_art$,
    $ime_art$How to choose an electric hospital bed in Colombia$ime_art$,
    $ime_art$# Cómo elegir una cama hospitalaria eléctrica en Colombia

Esta guía es para quien compra o compara camas para una clínica o un hospital en Colombia. No es un instructivo clínico ni una promesa de resultados para el paciente. El listado de referencias está en la [familia de mobiliario](/es/familias/mobiliario/). Esta página explica qué pedir en la cotización.

La aprobación de un registro sanitario no se garantiza. La verificación ante el INVIMA la hace quien corresponda; I-ME no sustituye esa consulta.

## Qué definir antes de pedir referencias

- Servicio y uso previsto: hospitalización, urgencias o recuperación. No mezcle una cama de hospitalización con una camilla de traslado.
- Movimientos que el servicio necesita (respaldo, altura, Trendelenburg u otros). Pida que cada función figure en la ficha del modelo, no en un folleto genérico.
- Peso de trabajo, dimensiones y colchón compatible, tomados de la ficha del fabricante de esa referencia.
- Barandas, ruedas con freno, control para el personal y, si aplica, control para el paciente.
- Alimentación eléctrica disponible en la habitación y qué pasa si se va la luz, según el manual de ese modelo.
- Instalación, capacitación, repuestos y quién atiende la garantía en Colombia. Eso se escribe en la propuesta, no se supone.

## Referencias publicadas para comparar

Estas fichas están en el catálogo. El precio, si no aparece en la ficha, es bajo cotización. No hay existencias que se puedan afirmar desde esta guía.

- [Cama hospitalaria eléctrica B-1000 Pro](/es/productos/cama-hospitalaria-electrica-ref-b-1000-pro-advanced/)
- [Cama hospitalaria eléctrica V6K](/es/productos/cama-hospitalaria-electrica-ref-v6k-saikang/)

Para camillas de traslado, use la [guía de camillas médicas](/es/camillas-medicas/), no esta página.

## Qué debe traer la cotización

Pida por escrito el modelo, la ficha técnica, el alcance de instalación, la capacitación, la garantía del fabricante y el soporte en Colombia. Si el registro sanitario aplica, pida el número del modelo exacto y compruébelo en la consulta pública del INVIMA. Un marcado extranjero no reemplaza esa verificación.

[WhatsApp](https://wa.me/573137247353). También puede [escribir al equipo comercial](/es/contacto/).

## Preguntas frecuentes

### ¿Esta guía dice qué cama comprar para un paciente?

No. Compara qué pedir al cotizar una cama eléctrica para una institución. No indica un tratamiento.

### ¿Las camas de la familia de mobiliario tienen precio publicado?

Solo si la ficha lo muestra. Si la ficha dice bajo cotización, no hay un precio que se pueda citar.

### ¿I-ME garantiza el registro INVIMA de la cama?

No. La aprobación no se garantiza. Hay que verificar el modelo en la consulta oficial.$ime_art$,
    $ime_art$# How to choose an electric hospital bed in Colombia

This guide is for a clinic or hospital comparing electric beds in Colombia. It is not clinical instruction and it does not promise a patient outcome. The published list is the [furniture family](/en/families/mobiliario/).

Regulatory approval is not guaranteed. Checking a registration with INVIMA is a separate step. I-ME does not replace that check.

Ask the quote to name the model, the motions on that model's datasheet, the safe working load from the datasheet, the mattress, the rails, the power supply, installation, training and in-country support. Do not treat a stretcher as a hospital bed. Stretchers are on the [medical stretchers](/en/medical-stretchers/) page.

Published references to open, not a stock promise:

- [Electric hospital bed B-1000 Pro](/en/products/cama-hospitalaria-electrica-ref-b-1000-pro-advanced/)
- [Electric hospital bed V6K](/en/products/cama-hospitalaria-electrica-ref-v6k-saikang/)

If a sheet has no public price, the price is on quotation. [WhatsApp](https://wa.me/573137247353).

## Frequently asked questions

### Does this guide tell a hospital which bed to buy for a patient?

No. It lists what to ask for in a quote. It does not recommend a treatment.

### Is INVIMA approval included?

No. Approval is not guaranteed. Verify the exact model in the official lookup.$ime_art$,
    ARRAY['cama-hospitalaria','mobiliario','cotizacion']::text[]
  )
) AS nuevo(slug, titulo_es, titulo_en, cuerpo_es, cuerpo_en, tags)
JOIN topic_clusters tc ON tc.slug = 'movilidad-rehabilitacion'
ON CONFLICT (slug) DO UPDATE SET
  titulo_es = EXCLUDED.titulo_es,
  titulo_en = EXCLUDED.titulo_en,
  cuerpo_es = EXCLUDED.cuerpo_es,
  cuerpo_en = EXCLUDED.cuerpo_en,
  publicado = true,
  cluster_id = EXCLUDED.cluster_id,
  tags = EXCLUDED.tags,
  updated_at = now();
