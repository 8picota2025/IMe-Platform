-- ZW568, ZW598 y ZW518: la nota pública pasa a «Registro sanitario INVIMA en trámite».
-- Sin número de registro. No habilita la venta (`disponible` no cambia).
-- Versionada y NO aplicada en producción: aplicar sólo con OK explícito.
-- El sitio ya sustituye el texto en la plantilla; esta migración alinea la fila del CMS.

UPDATE public.productos
SET
  descripcion_larga_es = replace(
    descripcion_larga_es,
    'Producto sin registro sanitario INVIMA en Colombia; no disponible para venta.',
    'Registro sanitario INVIMA en trámite.'
  ),
  descripcion_larga_en = replace(
    descripcion_larga_en,
    'This product has no INVIMA health registration in Colombia; not available for sale.',
    'INVIMA sanitary registration in process.'
  ),
  descripcion_corta_es = replace(
    descripcion_corta_es,
    'No está a la venta.',
    'Registro sanitario INVIMA en trámite.'
  ),
  descripcion_corta_en = replace(
    descripcion_corta_en,
    'Not available for sale.',
    'INVIMA sanitary registration in process.'
  ),
  atributos = CASE
    WHEN atributos IS NULL THEN NULL
    ELSE replace(
      replace(
        replace(
          replace(
            atributos::text,
            'Producto sin registro sanitario INVIMA en Colombia; no disponible para venta.',
            'Registro sanitario INVIMA en trámite.'
          ),
          'This product has no INVIMA health registration in Colombia; not available for sale.',
          'INVIMA sanitary registration in process.'
        ),
        'No está a la venta.',
        'Registro sanitario INVIMA en trámite.'
      ),
      'Not available for sale.',
      'INVIMA sanitary registration in process.'
    )::jsonb
  END
WHERE upper(sku) IN ('ZW568', 'ZW598', 'ZW518');
