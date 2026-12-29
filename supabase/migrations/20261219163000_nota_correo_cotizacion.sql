-- Nota corta y opcional del cuerpo del correo de cotización.
-- Visible para el cliente. Distinta de notas_internas (nunca sale al correo ni al PDF).
-- Idempotente.
-- overlay() sin FOR reemplaza tantos caracteres como mida el texto insertado.
-- FOR 0 inserta el placeholder sin borrar el HTML que sigue al punto de inserción.
-- CREATE OR REPLACE FUNCTION no conserva SET search_path: hay que declararlo otra vez.

ALTER TABLE public.solicitudes_cotizacion
  ADD COLUMN IF NOT EXISTS nota_correo TEXT;

COMMENT ON COLUMN public.solicitudes_cotizacion.nota_correo IS
  'Nota corta opcional del cuerpo del correo al cliente. No es notas_internas.';

-- Plantillas con saludo en h2: insertar el bloque justo después.
UPDATE public.email_templates
SET html = overlay(
  html
  PLACING '{{nota_correo_html}}'
  FROM position('</h2>' IN html) + 5
  FOR 0
)
WHERE clave IN (
  'cotizacion_oferta_cliente',
  'cotizacion_oferta_cliente_es',
  'cotizacion_oferta_cliente_en'
)
AND html NOT LIKE '%nota_correo_html%'
AND position('</h2>' IN html) > 0;

-- Plantillas presupuesto: el saludo es el primer párrafo.
UPDATE public.email_templates
SET html = overlay(
  html
  PLACING '{{nota_correo_html}}'
  FROM position('</p>' IN html) + 4
  FOR 0
)
WHERE clave IN ('presupuesto', 'presupuesto_es_en')
AND html NOT LIKE '%nota_correo_html%'
AND position('</p>' IN html) > 0;

-- Defensa en profundidad: la marca NO ENVIAR también aplica a la nota del correo.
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
    IF txt ~ 'NO[[:space:]._:-]*ENVIA' THEN
      RAISE EXCEPTION USING errcode = 'P0409', message = 'NO_ENVIAR_MARCADO';
    END IF;
  END IF;
  RETURN new;
END $$;
