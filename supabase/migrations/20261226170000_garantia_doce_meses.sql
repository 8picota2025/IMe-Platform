-- Garantía de 12 meses (un año) en las 58 fichas que publicaban 24 meses (dos años).
-- Decisión del propietario, 2026-12-26. Las frases que atribuían los dos años al
-- fabricante se separan de esa atribución. No toca las fichas de 3 y 5 años, ni la
-- vigencia de las tirillas LTD-B10-TR, ni el cambio de batería de los concentradores.
-- Idempotente: tras aplicarla ya no quedan textos que coincidan.
DO $garantia$
DECLARE
  reglas text[][] := ARRAY[
    ['nueva generación con dos años de garantía, cumplimiento de la directiva CE 93/42/EEC y estándar de calidad ISO 13485.', 'nueva generación con cumplimiento de la directiva CE 93/42/EEC y estándar de calidad ISO 13485. Tiene un año de garantía.'],
    ['transport incubator with a two-year warranty, compliance with Directive CE 93/42/EEC and the ISO 13485 quality standard.', 'transport incubator compliant with Directive CE 93/42/EEC and the ISO 13485 quality standard. It has a one-year warranty.'],
    ['El fabricante declara dos años de garantía y cumplimiento de la norma de calidad ISO 13485.', 'Un año de garantía. El fabricante declara cumplimiento de la norma de calidad ISO 13485.'],
    ['The manufacturer declares a two-year warranty and compliance with the ISO 13485 quality standard.', 'One-year warranty. The manufacturer declares compliance with the ISO 13485 quality standard.'],
    ['la ficha indica capacidad de 100 kg y 2 años de garantía', 'la ficha indica capacidad de 100 kg. Tiene 1 año de garantía'],
    ['the datasheet states a 100 kg capacity and a 2-year warranty', 'the datasheet states a 100 kg capacity. It has a 1-year warranty'],
    ['garantía de dos años del fabricante', 'garantía de un año'],
    ['os años de garantía del fabricante', 'os años de garantía'],
    ['the manufacturer''s two-year warranty', 'a one-year warranty'],
    ['wo-year manufacturer warranty', 'wo-year warranty'],
    ['1 año en estructura metálica y sistema mecánico, y 2 años en componentes eléctricos', '1 año en estructura metálica, sistema mecánico y componentes eléctricos'],
    ['1 year on metal structure and mechanical system, and 2 years on electrical components', '1 year on metal structure, mechanical system and electrical components'],
    ['1 año en estructura y 2 años en componentes eléctricos', '1 año en estructura y componentes eléctricos'],
    ['1-year warranty on structure and 2 years on electrical components', '1-year warranty on structure and electrical components'],
    ['hasta 2 años de garantía', '1 año de garantía'],
    ['Hasta 2 años', '1 año'],
    ['up to 2 years of warranty', 'a 1-year warranty'],
    ['Dos años', 'Un año'],
    ['dos años', 'un año'],
    ['2 años', '1 año'],
    ['Two-year', 'One-year'],
    ['two-year', 'one-year'],
    ['2-year', '1-year'],
    ['2 years', '1 year']
  ];
  referencias text[] := ARRAY[
    'A3158', 'A3186', 'A3186-Plus', 'A4051', 'B-1000-PRO', 'B-2000', 'B-2000-PLUS',
    'DUS-5000-PLUS', 'DUS-6000', 'DUS-7000', 'ECG-12C', 'ECG-3-Plus', 'EQ-3-E-0004-1',
    'EQ-35-E-0001', 'EQ-35-E-0002', 'FM-9000-PLUS', 'IP-200', 'KBE-622', 'KBE-622FR',
    'KP1-8120L', 'KP140-14', 'KP140-16', 'KP153-AL-12', 'KP153-AL-19', 'KP3-67034',
    'KP9031-12', 'KP9031-14', 'KP9031-18', 'KP9031-20', 'KP9065-12', 'KP9065-14', 'KP9071-16L',
    'KP9071-18L', 'KPC-BD02', 'LTD-BD-260', 'OT-30', 'OT-500', 'PM-2000A-PRO', 'PM-2000M',
    'PM-2000XL', 'PM-2000XL-PRO', 'PT-2000', 'SL-Series', 'ST-100', 'ST-2000', 'VSM-300'
  ];
  -- Fichas sin SKU: se identifican por slug.
  slugs_sin_sku text[] := ARRAY[
    'bomba-de-infusion-volumetrica-uci',
    'camilla-hospitalaria-electrica-articulable',
    'cuna-de-calor-radiante-neonatal-servo',
    'ecografo-portatil-con-wifi-y-dicom',
    'electrocardiografo-12-derivaciones-digital',
    'incubadora-neonatal-de-transporte',
    'mesa-quirurgica-motorizada-multiposicion',
    'monitor-central-uci-multicama',
    'monitor-de-transporte-prehospitalario',
    'monitor-multiparametrico-basico',
    'monitor-multiparametrico-uci-avanzado',
    'ultrasonido-point-of-care-pocket'
  ];
  ficha record;
  i int;
BEGIN
  FOR ficha IN
    SELECT id, descripcion_corta_es, descripcion_corta_en,
           descripcion_larga_es, descripcion_larga_en,
           especificaciones::text AS especificaciones, atributos::text AS atributos
    FROM public.productos
    WHERE sku = ANY (referencias) OR (sku IS NULL AND slug = ANY (slugs_sin_sku))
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
