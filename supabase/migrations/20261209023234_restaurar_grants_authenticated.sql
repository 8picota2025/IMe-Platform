-- Restaurar el acceso de usuarios autenticados (CMS /admin y área /comercial).
--
-- Causa raíz: la migración 20261208034838_lock_public_api_grants_20261207, aplicada
-- directamente en prod (no está en el repo), hizo
--   REVOKE ALL ON ALL TABLES / SEQUENCES / FUNCTIONS IN SCHEMA public FROM anon, authenticated
-- y solo devolvió SELECT de catálogo. Desde entonces el rol `authenticated` no puede leer
-- `admin_profiles` ni ejecutar `is_admin()` / `is_comercial_user()`: el login de Supabase
-- funciona, pero /comercial cierra la sesión ("Tu cuenta no tiene acceso comercial activo")
-- y el CMS no carga datos. Para el usuario parece que las credenciales no sirven.
--
-- Este arreglo NO devuelve nada a `anon` (el cierre de anon se mantiene) y para
-- `authenticated` concede solo DML (sin TRUNCATE/REFERENCES/TRIGGER). RLS sigue siendo la
-- barrera: todas las tablas de public tienen RLS activo y sus políticas exigen is_admin(),
-- is_comercial_user() o propiedad de la fila.

grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Funciones: exactamente los grants a `authenticated` declarados en migraciones del repo.
grant execute on function public.is_admin(text[]) to authenticated;
grant execute on function public.is_comercial_user() to authenticated;
grant execute on function public.touch_admin_last_login() to authenticated;
grant execute on function public.ensure_cotizacion_numero(uuid) to authenticated;
grant execute on function public.merge_proveedores(uuid, uuid) to authenticated;
grant execute on function public.publicar_landing(uuid) to authenticated;
grant execute on function public.restaurar_version_landing(uuid, integer) to authenticated;

-- Pipelines por token (embeddings RAG y latido/respaldo IMEia). El REVOKE también los cortó:
-- rag_chunks_pendientes e imeia_respaldo_pull devuelven 401 desde el 8-dic. Todas validan el
-- token con imeia_exige_alcance() antes de hacer nada; se devuelven exactamente los grants a
-- anon declarados en el repo.
grant execute on function public.rag_chunks_guardar(text, uuid, text, jsonb) to anon, authenticated;
grant execute on function public.rag_chunks_pendientes(text, integer) to anon, authenticated;
grant execute on function public.rag_embed_set_endpoint(text, text, text) to anon, authenticated;
grant execute on function public.imeia_latido_registrar(text, text, text, text, text, timestamptz) to anon;
grant execute on function public.imeia_modo_reportar(text, text, text, text, text) to anon;
grant execute on function public.imeia_respaldo_set(text, text, text, text, text, numeric) to anon;
grant execute on function public.imeia_respaldo_expirar(text, text, text) to anon;
grant execute on function public.imeia_respaldo_pull(text) to anon;

-- Solo root crea, modifica o elimina accesos. Antes cualquier owner/admin podía escribir
-- admin_profiles (y por tanto ascender cuentas). Ahora la escritura queda reservada a
-- root@i-me.com.co con perfil owner activo; owner/admin conservan la lectura del listado.
create or replace function public.is_root()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from auth.users u
    join public.admin_profiles ap on ap.user_id = u.id
    where u.id = (select auth.uid())
      and lower(u.email) = 'root@i-me.com.co'
      and u.email_confirmed_at is not null
      and ap.rol = 'owner'
      and ap.activo = true
  );
$$;
revoke all on function public.is_root() from public, anon;
grant execute on function public.is_root() to authenticated;

drop policy if exists admin_profiles_owner_all on public.admin_profiles;
drop policy if exists admin_profiles_root_write on public.admin_profiles;
create policy admin_profiles_root_write on public.admin_profiles
  for all to authenticated
  using (public.is_root())
  with check (public.is_root());

-- Rollback (vuelve al estado roto, solo si se decide otro modelo de permisos):
-- revoke select, insert, update, delete on all tables in schema public from authenticated;
-- revoke usage, select on all sequences in schema public from authenticated;
-- revoke execute on function public.is_admin(text[]), public.is_comercial_user(),
--   public.touch_admin_last_login(), public.ensure_cotizacion_numero(uuid),
--   public.merge_proveedores(uuid, uuid), public.publicar_landing(uuid),
--   public.restaurar_version_landing(uuid, integer) from authenticated;
