-- Endurecimiento de permisos. No toca datos ni políticas RLS.
--
-- resenas: `email` es un dato personal y la política pública (aprobada = true)
-- no filtra columnas, así que anon y cualquier usuario registrado podían leerlo.
-- Se pasa a SELECT por columnas. El CMS no muestra el email; lo sigue leyendo
-- service_role. INSERT/UPDATE/DELETE de authenticated (moderación) no cambian.
--
-- ORDEN: aplicar DESPUÉS de desplegar la web. El CMS anterior pide select('*')
-- en esta tabla y fallaría con "permission denied".
--
-- Rollback: GRANT SELECT ON TABLE public.resenas TO anon, authenticated;

REVOKE SELECT ON TABLE public.resenas FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, producto_id, nombre, rating, comentario, aprobada, created_at)
  ON TABLE public.resenas TO anon, authenticated;

-- repuestos_biomedicos: catálogo de solo lectura. Los privilegios por defecto le
-- dieron escritura a anon/authenticated; RLS la bloquea, pero no cubre TRUNCATE.
REVOKE ALL ON TABLE public.repuestos_biomedicos FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.repuestos_biomedicos TO anon, authenticated;
