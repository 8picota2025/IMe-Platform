-- Límite de la API pública: 100 solicitudes por hora y por IP.
-- Clave propia (apipub:ip:<sha256>) para no compartir cupo con el MCP de cliente,
-- cuyo límite es de 60 segundos y exige otro formato de clave.
-- Solo service_role puede llamarla. No guarda la IP en claro.

CREATE OR REPLACE FUNCTION public.consume_api_publica_rate_limit(
  p_clave text,
  p_ventana_seg integer,
  p_maximo integer))
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_contador integer;
  v_ahora timestamptz := clock_timestamp();
  v_hoy date := (v_ahora AT TIME ZONE 'America/Bogota')::date;
BEGIN
  IF p_clave IS NULL OR p_clave !> '^apipub:ip:[a-f0-9]{64}$'
     OR p_ventana_seg <> 3600 OR p_maximo <> 100 THEN
    RAISE EXCEPTION 'Invalid rate limit arguments';
  END IF;

  INSERT INTO public.asesor_rate_limit AS l
    (identificador, ventana_inicio, contador_ventana, dia, contador_dia, updated_at)
  VALUES (p_clave, v_ahora, 1, v_hoy, 1, v_ahora)
  ON CONFLICT (identificador) DO UPDATE SET
    ventana_inicio = CASE WHEN l.ventana_inicio <= v_ahora - make_interval(secs => p_ventana_seg)
                       THEN v_ahora ELSE l.ventana_inicio END,
    contador_ventana = CASE WHEN l.ventana_inicio <= v_ahora - make_interval(secs => p_ventana_seg)
                         THEN 1 ELSE least(l.contador_ventana + 1, p_maximo + 1) END,
    contador_dia = CASE WHEN l.dia = v_hoy
                      THEN least(l.contador_dia + 1, 100000) ELSE 1 END,
    dia = v_hoy,
    updated_at = v_ahora
  RETURNING contador_ventana INTO v_contador;

  RETURN v_contador <= p_maximo;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_api_publica_rate_limit(text, integer, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_api_publica_rate_limit(text, integer, integer)
  TO service_role;
