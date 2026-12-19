-- Seguimiento de 20261219163000 (ya aplicada en producción).
-- CREATE OR REPLACE FUNCTION de esa versión no conservó SET search_path.
-- Idempotente: no reescribe plantillas ni el cuerpo de la función.
-- Las plantillas dañadas en producción se restauraron a mano; este archivo
-- no vuelve a tocar email_templates.

ALTER FUNCTION public.tg_bloquear_envio_sin_aprobacion()
  SET search_path = public, pg_temp;
