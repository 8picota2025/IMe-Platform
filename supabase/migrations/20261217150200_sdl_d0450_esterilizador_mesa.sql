-- SDL-D0450: el nombre en inglés y el PDF del fabricante dicen tabletop sterilizer.
-- Corrige el nombre y el texto en español. No inventa litros, clase ni precio.
-- No cambia el slug (la URL sigue; el nombre visible deja de decir carro informático).
-- Versionada. Aplicar en la base solo con OK de Shoky.

UPDATE public.productos
   SET nombre_es = 'Esterilizador de mesa SDL-D0450 Saikang',
       descripcion_corta_es = 'Esterilizador de mesa Saikang SDL-D0450 para central de esterilización. La ficha del fabricante lo identifica como tabletop sterilizer. Precio bajo cotización.',
       descripcion_corta_en = 'Saikang SDL-D0450 tabletop sterilizer for sterile processing. Price on quotation. Specifications stay on the manufacturer datasheet.',
       descripcion_larga_es = 'El SDL-D0450 de Saikang está en la familia de esterilización. El nombre en inglés publicado en la ficha y el PDF del fabricante lo identifican como tabletop sterilizer (esterilizador de mesa). No se publica volumen de cámara en esta corrección: los parámetros se confirman en la ficha del fabricante antes de cotizar. Precio bajo cotización.',
       descripcion_larga_en = 'Saikang SDL-D0450 is in the sterilization family. The published English name and the manufacturer PDF identify it as a tabletop sterilizer. Chamber volume is not stated in this correction: confirm parameters on the manufacturer datasheet before quoting. Price on quotation.',
       updated_at = now()
 WHERE slug = 'carro-informatico-clinico-ref-sdl-d0450-saikang'
   AND sku = 'SDL-D0450';
