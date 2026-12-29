-- Alinear el kill switch SQL "NO ENVIAR" con guarda-envio.ts (Edge).
-- El patrón previo `NO[[:space:]._:-]*ENVIA` hacía match del prefijo de
-- "ENVIAREMOS" / "ENVIAN" / "ENVIARE". Tras #335, nota_correo es texto al
-- cliente (p. ej. "No enviaremos los repuestos…"): Edge deja pasar el envío,
-- el correo sale, y el UPDATE a estado='enviada' falla con P0409 → oferta
-- sin lock y enlace de formalizar en 409 (o pagable si ya estaba respondida).
-- POSIX ARE: \m / \M = límites de palabra (equivalente a \b de JS aquí).

CREATE OR REPLACE FUNCTION public.tg_bloquear_envio_sin_aprobacion()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
  txt text;
BEGIN
  IF new.estado = 'enviada' AND (tg_op = 'INSERT' OR old.estado IS DISTINCT FROM 'enviada') THEN
    txt := upper(translate(
      coalesce(new.condiciones, '') || ' ' ||
      coalesce(new.condiciones_en, '') || ' ' ||
      coalesce(new.notas_internas, '') || ' ' ||
      coalesce(new.nota_correo, ''),
      'áéíóúÁÉÍÓÚ',
      'aeiouAEIOU'
    ));
    -- Debe coincidir con NO_ENVIAR_RE en supabase/functions/_shared/guarda-envio.ts
    IF txt ~ '\mNO[[:space:]._:-]*ENVIA(R|RLA|RLO)?\M' THEN
      RAISE EXCEPTION USING errcode = 'P0409', message = 'NO_ENVIAR_MARCADO';
    END IF;
  END IF;
  RETURN new;
END $$;
