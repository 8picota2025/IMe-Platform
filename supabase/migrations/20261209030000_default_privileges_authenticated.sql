-- El lock del 8-dic también quitó los privilegios por defecto: cualquier tabla nueva quedaría
-- otra vez inaccesible para el CMS/comercial (mismo fallo que el incidente). Se devuelve solo
-- DML a `authenticated` (RLS sigue decidiendo filas; con el registro público cerrado,
-- authenticated = personal interno). `anon` y las funciones siguen sin privilegios por defecto:
-- cada RPC nueva debe declarar su grant explícito.
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;

-- Rollback:
-- alter default privileges in schema public revoke select, insert, update, delete on tables from authenticated;
-- alter default privileges in schema public revoke usage, select on sequences from authenticated;
