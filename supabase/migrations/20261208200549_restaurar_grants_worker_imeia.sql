-- Aplicada directamente en prod el 2026-12-08 20:05 UTC, fuera del repo (copia literal).
-- Restaurar execute a anon en las RPC del worker failover IMEia. Las funciones son
-- security definer y exigen p_token válido (alcance worker).
grant execute on function public.imeia_worker_claim(text, int) to anon;
grant execute on function public.imeia_worker_done(text, bigint, boolean, text, text) to anon;
grant execute on function public.imeia_set_route(text, text, text, timestamptz) to anon;
grant execute on function public.imeia_health_worker(text) to anon;
grant execute on function public.imeia_worker_token_ok(text) to anon;
