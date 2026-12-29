-- Cambia solo el texto del enlace al hub de camas en la guía publicada.
-- No destructiva e idempotente: si el ancla nueva ya está, no reescribe.
-- Aplicar en la base solo con OK de Shoky. El build de producción lee articulos.

UPDATE public.articulos
   SET cuerpo_es = replace(
         cuerpo_es,
         'en la [familia de mobiliario](/es/familias/mobiliario/)',
         'en las [camas hospitalarias eléctricas](/es/familias/mobiliario/)'
       ),
       cuerpo_en = replace(
         cuerpo_en,
         'the [furniture family](/en/families/mobiliario/)',
         'the [electric hospital beds](/en/families/mobiliario/)'
       ),
       updated_at = NOW()
 WHERE slug = 'como-elegir-cama-hospitalaria-electrica'
   AND (
     cuerpo_es LIKE '%en la [familia de mobiliario](/es/familias/mobiliario/)%'
     OR cuerpo_en LIKE '%the [furniture family](/en/families/mobiliario/)%'
   );
