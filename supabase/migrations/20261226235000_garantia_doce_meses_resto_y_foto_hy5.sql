-- Garantía de 12 meses (un año) en las 15 fichas que publicaban 3 o 5 años, y foto
-- principal del Caminador HY5 (mostraba la correa). Decisión del propietario, 2026-12-26.
-- No toca plazos que no son garantía: caducidad de LTD-B10-TR, esterilización de
-- LTD-B10-L ni vida útil de KP1-8160L. Idempotente.
DO $garantia$
DECLARE
  reglas text[][] := ARRAY[
    [' Cuenta con una garantía de 5 años o 2000 horas de uso, asegurando su durabilidad y fiabilidad a largo plazo.', ' Cuenta con una garantía de un año.'],
    ['La ficha de Carditek indica hasta 5 años de garantía.', 'Un año de garantía.'],
    ['The Carditek datasheet states up to 5 years of warranty.', 'One-year warranty.'],
    ['5 años o 2000 horas de uso', '1 año'],
    ['5 años o 2000 horas', '1 año'],
    ['5 años o 2000 h', '1 año'],
    ['5 years or 2000 hours of use', '1 year'],
    ['5-year or 2000-hour', '1-year'],
    ['hasta 5 años de garantía', '1 año de garantía'],
    ['Hasta 5 años', '1 año'],
    ['up to 5 years of warranty', 'a 1-year warranty'],
    ['5 años', '1 año'],
    ['3 años', '1 año'],
    ['5-year', '1-year'],
    ['3-year', '1-year'],
    ['5 years', '1 year'],
    ['3 years', '1 year']
  ];
  referencias text[] := ARRAY[
    'CDK-195', 'CDK-222', 'CDK-BD-2317W', 'CDK-BPM-65B+', 'GMR-SM181', 'GMRN-211', 'GMRN-222',
    'GMRN-235', 'GMRN457-12', 'GMRN457-171', 'KP-II', 'KP9071-16', 'KP9071-18', 'LTD-B10',
    'LTD-B10-K'
  ];
  ficha record;
  i int;
BEGIN
  FOR ficha IN
    SELECT id, descripcion_corta_es, descripcion_corta_en,
           descripcion_larga_es, descripcion_larga_en,
           especificaciones::text AS especificaciones, atributos::text AS atributos
    FROM public.productos
    WHERE sku = ANY (referencias)
  LOOP
    FOR i IN 1 .. array_length(reglas, 1) LOOP
      ficha.descripcion_corta_es := replace(ficha.descripcion_corta_es, reglas[i][1], reglas[i][2]);
      ficha.descripcion_corta_en := replace(ficha.descripcion_corta_en, reglas[i][1], reglas[i][2]);
      ficha.descripcion_larga_es := replace(ficha.descripcion_larga_es, reglas[i][1], reglas[i][2]);
      ficha.descripcion_larga_en := replace(ficha.descripcion_larga_en, reglas[i][1], reglas[i][2]);
      ficha.especificaciones := replace(ficha.especificaciones, reglas[i][1], reglas[i][2]);
      ficha.atributos := replace(ficha.atributos, reglas[i][1], reglas[i][2]);
    END LOOP;

    UPDATE public.productos SET
      descripcion_corta_es = ficha.descripcion_corta_es,
      descripcion_corta_en = ficha.descripcion_corta_en,
      descripcion_larga_es = ficha.descripcion_larga_es,
      descripcion_larga_en = ficha.descripcion_larga_en,
      especificaciones = ficha.especificaciones::jsonb,
      atributos = ficha.atributos::jsonb
    WHERE id = ficha.id
      AND (descripcion_corta_es, descripcion_corta_en, descripcion_larga_es, descripcion_larga_en,
           especificaciones, atributos)
        IS DISTINCT FROM
          (ficha.descripcion_corta_es, ficha.descripcion_corta_en, ficha.descripcion_larga_es,
           ficha.descripcion_larga_en, ficha.especificaciones::jsonb, ficha.atributos::jsonb);
  END LOOP;
END
$garantia$;

-- HY5: la correa pasa de primera a última foto; la principal es el caminador completo.
UPDATE public.productos SET
  imagen_principal = galeria ->> 1,
  galeria = (galeria - 0) || jsonb_build_array(galeria -> 0)
WHERE sku = 'HY5'
  AND galeria ->> 0 LIKE '%/3ebca5d6e64744543dc999c01e787b002cd3f33793d39124870d5fd13fcfee75.avif'
  AND galeria ->> 1 LIKE '%/1af9a05dee522fc668006fa9e6b62f175e83791c96fb6516ec0f7f26412d03cc.avif';
