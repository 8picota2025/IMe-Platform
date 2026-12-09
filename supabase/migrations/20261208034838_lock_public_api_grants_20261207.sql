-- Aplicada directamente en prod el 2026-12-08 03:48 UTC, fuera del repo. Se copia aquí
-- tal cual (supabase_migrations.schema_migrations) para que el historial local coincida con
-- el remoto. Rompió el acceso de /admin y /comercial; ver 20261209023234.
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM anon, authenticated;
GRANT SELECT ON TABLE public.productos, public.producto_variantes, public.familias, public.tipos TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE SELECT ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM anon, authenticated;
