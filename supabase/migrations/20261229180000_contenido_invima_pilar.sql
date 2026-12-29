-- Actualiza el título del pilar INVIMA en el CMS.
-- El cuerpo publicado lo sirve la build desde
-- src/data/conocimiento-borradores/registro-sanitario-invima-equipos-biomedicos.md
-- Aplicar solo con OK de Shoky, después de la revisión regulatoria.

UPDATE articulos
SET
  titulo_es = 'Qué es el INVIMA y cómo consultar un registro sanitario',
  titulo_en = 'What INVIMA is and how to check a sanitary registration',
  tags = ARRAY['pilar', 'registro-sanitario', 'equipos-biomedicos', 'compra'],
  updated_at = '2026-12-29T18:00:00.000Z'
WHERE slug = 'registro-sanitario-invima-equipos-biomedicos';
