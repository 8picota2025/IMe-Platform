-- SDL-D0450: quita notas internas de redacción en descripción y FAQ.
-- La migración 20261217160000 dejó «en esta corrección» / «Esta corrección»
-- y «in this correction» / «This correction» en el copy de esta ficha.
-- Idempotente: el WHERE deja de coincidir cuando esas frases ya no están.
-- No inventa litros, clase, precio ni registro. No toca otras filas.

UPDATE public.productos
SET
  descripcion_corta_es = replace(descripcion_corta_es, 'en esta corrección', 'en esta ficha'),
  descripcion_corta_en = replace(descripcion_corta_en, 'in this correction', 'on this page'),
  descripcion_larga_es = replace(
    replace(
      descripcion_larga_es,
      'No se publica volumen de cámara en esta corrección: los parámetros se confirman en la ficha del fabricante antes de cotizar.',
      'El volumen de cámara se confirma en la ficha del fabricante antes de cotizar.'
    ),
    'en esta corrección',
    'en esta ficha'
  ),
  descripcion_larga_en = replace(
    replace(
      descripcion_larga_en,
      'Chamber volume is not stated in this correction: confirm parameters on the manufacturer datasheet before quoting.',
      'Chamber volume is confirmed on the manufacturer datasheet before quoting.'
    ),
    'in this correction',
    'on this page'
  ),
  atributos = replace(
    replace(
      replace(
        replace(
          COALESCE(atributos, '{}'::jsonb)::text,
          'Esta corrección no copia litros ni clase de esterilizador.',
          'El volumen en litros y la clase se confirman en esa ficha.'
        ),
        'This correction does not copy liters or a sterilizer class.',
        'Volume in liters and the sterilizer class are confirmed on that datasheet.'
      ),
      'en esta corrección',
      'en esta ficha'
    ),
    'in this correction',
    'on this page'
  )::jsonb,
  especificaciones = replace(
    replace(
      COALESCE(especificaciones, '[]'::jsonb)::text,
      'en esta corrección',
      'en esta ficha'
    ),
    'in this correction',
    'on this page'
  )::jsonb
WHERE slug = 'esterilizador-de-mesa-ref-sdl-d0450-saikang'
  AND (
    coalesce(descripcion_corta_es, '') LIKE '%en esta corrección%'
    OR coalesce(descripcion_corta_en, '') LIKE '%in this correction%'
    OR coalesce(descripcion_larga_es, '') LIKE '%en esta corrección%'
    OR coalesce(descripcion_larga_en, '') LIKE '%in this correction%'
    OR coalesce(atributos::text, '') LIKE '%en esta corrección%'
    OR coalesce(atributos::text, '') LIKE '%in this correction%'
    OR coalesce(atributos::text, '') LIKE '%Esta corrección%'
    OR coalesce(atributos::text, '') LIKE '%This correction%'
    OR coalesce(especificaciones::text, '') LIKE '%en esta corrección%'
    OR coalesce(especificaciones::text, '') LIKE '%in this correction%'
    OR coalesce(especificaciones::text, '') LIKE '%Esta corrección%'
    OR coalesce(especificaciones::text, '') LIKE '%This correction%'
  );
