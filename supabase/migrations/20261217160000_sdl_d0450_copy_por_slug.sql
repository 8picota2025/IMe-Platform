-- SDL-D0450: la migración 20261217150200 no cambió la fila.
-- En producción productos.sku es NULL (la referencia vive en especificaciones
-- y en el mock). `AND sku = 'SDL-D0450'` no es verdadero si sku IS NULL, así
-- que aquel UPDATE afectó 0 filas y updated_at siguió en 2026-08-30.
-- La ficha no arma el copy desde el slug. Lee nombre_* y descripcion_* y,
-- para FAQ, beneficios, valor y seo_keywords, el JSON atributos. Esa
-- migración no tocaba atributos: aunque el sku hubiera coincidido, la FAQ
-- y la meta seguirían diciendo «carro informático» / «clinical trolley».
--
-- Identifica la fila por slug (el publicado, el anterior o el nuevo). No usa sku.
-- Idempotente. No inventa litros, clase, precio ni registro INVIMA.
-- El slug nuevo es de un solo salto: las 301 viven en public/.htaccess.

UPDATE public.productos
   SET slug = 'esterilizador-de-mesa-ref-sdl-d0450-saikang',
       sku = CASE
         WHEN sku IS NULL OR btrim(sku) = '' THEN 'SDL-D0450'
         ELSE sku
       END,
       nombre_es = 'Esterilizador de mesa SDL-D0450 Saikang',
       nombre_en = 'Tabletop Sterilizer SDL-D0450 Saikang',
       descripcion_corta_es = 'Esterilizador de mesa SDL-D0450 Saikang para central de esterilización. La ficha del fabricante lo identifica como tabletop sterilizer. Precio bajo cotización.',
       descripcion_corta_en = 'Tabletop Sterilizer SDL-D0450 Saikang for sterile processing. Price on quotation. Specifications stay on the manufacturer datasheet.',
       descripcion_larga_es = 'Esterilizador de mesa SDL-D0450 Saikang está en la familia de esterilización. El nombre en inglés publicado en la ficha y el PDF del fabricante lo identifican como tabletop sterilizer (esterilizador de mesa). No se publica volumen de cámara en esta corrección: los parámetros se confirman en la ficha del fabricante antes de cotizar. Precio bajo cotización.',
       descripcion_larga_en = 'Tabletop Sterilizer SDL-D0450 Saikang is in the sterilization family. The published English name and the manufacturer PDF identify it as a tabletop sterilizer. Chamber volume is not stated in this correction: confirm parameters on the manufacturer datasheet before quoting. Price on quotation.',
       aplicaciones_es = ARRAY['Central de esterilización']::text[],
       aplicaciones_en = ARRAY['Sterile processing']::text[],
       atributos = COALESCE(atributos, '{}'::jsonb) || jsonb_build_object(
         'beneficios_es', jsonb_build_array(
           'Referencia SDL-D0450 de Saikang, identificada por el fabricante como esterilizador de mesa.',
           'El volumen y la configuración se confirman en la ficha del fabricante, no en un texto genérico.'
         ),
         'beneficios_en', jsonb_build_array(
           'Saikang reference SDL-D0450, identified by the manufacturer as a tabletop sterilizer.',
           'Volume and configuration are confirmed on the manufacturer datasheet, not in a generic paragraph.'
         ),
         'valor_es', 'Esterilizador de mesa SDL-D0450 Saikang. La cotización parte de la ficha del fabricante.',
         'valor_en', 'Tabletop Sterilizer SDL-D0450 Saikang. The quote starts from the manufacturer datasheet.',
         'preguntas_frecuentes_es', jsonb_build_array(
           jsonb_build_object(
             'q', '¿Qué es el SDL-D0450?',
             'a', 'Es el esterilizador de mesa Saikang SDL-D0450. El fabricante lo publica como tabletop sterilizer. El volumen y la configuración se confirman en su ficha antes de cotizar.'
           ),
           jsonb_build_object(
             'q', '¿Dónde consulto las especificaciones de SDL-D0450?',
             'a', 'En la ficha técnica del fabricante enlazada en esta página. Esta corrección no copia litros ni clase de esterilizador.'
           )
         ),
         'preguntas_frecuentes_en', jsonb_build_array(
           jsonb_build_object(
             'q', 'What is the SDL-D0450?',
             'a', 'It is the Saikang tabletop sterilizer SDL-D0450. Volume and configuration are confirmed on the manufacturer datasheet before quoting.'
           ),
           jsonb_build_object(
             'q', 'Where are the SDL-D0450 specifications?',
             'a', 'On the manufacturer datasheet linked from this page. This correction does not copy liters or a sterilizer class.'
           )
         ),
         'seo_keywords_es', jsonb_build_array(
           'Esterilizador de mesa SDL-D0450 Saikang',
           'esterilizador de mesa Saikang',
           'ficha técnica SDL-D0450'
         ),
         'seo_keywords_en', jsonb_build_array(
           'Tabletop Sterilizer SDL-D0450 Saikang',
           'Saikang tabletop sterilizer',
           'SDL-D0450 datasheet'
         ),
         'legacy_slugs', (
           SELECT COALESCE(jsonb_agg(to_jsonb(slug_legacy) ORDER BY slug_legacy), '[]'::jsonb)
             FROM (
               SELECT DISTINCT slug_legacy
                 FROM jsonb_array_elements_text(
                   CASE
                     WHEN jsonb_typeof(atributos->'legacy_slugs') = 'array' THEN atributos->'legacy_slugs'
                     ELSE '[]'::jsonb
                   END
                   || jsonb_build_array(
                     'saikang-sdl-d0450',
                     'carro-informatico-clinico-ref-sdl-d0450-saikang'
                   )
                 ) AS slug_legacy
                WHERE slug_legacy <> ''
                  AND slug_legacy <> 'esterilizador-de-mesa-ref-sdl-d0450-saikang'
             ) legacy
         ),
         'marca', COALESCE(atributos->>'marca', 'Saikang')
       ),
       updated_at = now()
 WHERE slug IN (
   'carro-informatico-clinico-ref-sdl-d0450-saikang',
   'esterilizador-de-mesa-ref-sdl-d0450-saikang',
   'saikang-sdl-d0450'
 );

-- Si la fila existe y el nombre no quedó, fallar. Si el producto no está en
-- esta base (no lo inserta ninguna migración), el UPDATE es un no-op.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
      FROM public.productos
     WHERE slug IN (
       'carro-informatico-clinico-ref-sdl-d0450-saikang',
       'esterilizador-de-mesa-ref-sdl-d0450-saikang',
       'saikang-sdl-d0450'
     )
       AND nombre_es IS DISTINCT FROM 'Esterilizador de mesa SDL-D0450 Saikang'
  ) THEN
    RAISE EXCEPTION 'SDL-D0450 sigue con el nombre anterior';
  END IF;
END $$;
