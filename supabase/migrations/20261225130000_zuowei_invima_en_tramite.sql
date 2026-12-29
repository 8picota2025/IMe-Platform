-- Seis fichas Zuowei decían a la vez «sin registro» y «en trámite». I-ME confirma (25-dic-2026)
-- que el registro está en trámite: queda la misma nota que en ZW568, ZW598 y ZW518.
-- No toca invima_estado ni invima_fuente: la consulta oficial no encontró registro concedido.
-- Idempotente. Reversión: el reemplazo inverso en estas seis fichas.
UPDATE public.productos SET
  descripcion_larga_es = replace(descripcion_larga_es,
    'Producto sin registro sanitario INVIMA en Colombia.', 'Registro sanitario INVIMA en trámite.'),
  descripcion_larga_en = replace(descripcion_larga_en,
    'This product has no INVIMA health registration in Colombia.', 'INVIMA sanitary registration in process.')
WHERE slug ~ 'zuowei-zw(302|365d-2|366s|186|501|502)$'
  AND (descripcion_larga_es LIKE '%Producto sin registro sanitario INVIMA en Colombia.%'
    OR descripcion_larga_en LIKE '%This product has no INVIMA health registration in Colombia.%');
