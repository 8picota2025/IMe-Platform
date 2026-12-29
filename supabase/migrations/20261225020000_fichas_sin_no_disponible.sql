-- Retira «no disponible para venta» de las seis fichas Zuowei sin registro INVIMA.
-- Se conserva la frase sobre la falta de registro sanitario. No cambia `disponible`:
-- siguen sin carrito ni pago. Idempotente.
-- Reversión: volver a añadir «; no disponible para venta» / «; not available for sale»
-- tras «INVIMA en Colombia» / «registration in Colombia» en esas seis fichas.
UPDATE public.productos SET
  descripcion_larga_es = replace(descripcion_larga_es, 'INVIMA en Colombia; no disponible para venta.', 'INVIMA en Colombia.'),
  descripcion_larga_en = replace(descripcion_larga_en, 'registration in Colombia; not available for sale.', 'registration in Colombia.')
WHERE slug ~ 'zuowei-zw(302|365d-2|366s|186|501|502)$'
  AND (descripcion_larga_es LIKE '%; no disponible para venta.%'
    OR descripcion_larga_en LIKE '%; not available for sale.%');

-- Nota interna que se veía en la ficha en inglés de la cama K3k.
UPDATE public.productos SET
  atributos = jsonb_set(atributos, '{valor_en}',
    to_jsonb(replace(atributos->>'valor_en', ' (no invented specs where PDF text is unavailable)', '')))
WHERE slug = 'cama-manual-k3k-ref-sk-cd1-k3k-saikang'
  AND atributos->>'valor_en' LIKE '%(no invented specs where PDF text is unavailable)%';
