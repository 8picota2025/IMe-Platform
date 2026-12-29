-- SEO: nombres descriptivos, descripciones únicas de monitores Saikang y tema INVIMA.
-- Fuentes: fichas PDF ya publicadas en public/assets/productos/importados/saikang-*.
-- No inventa precio, registro INVIMA, garantía ni litros. No cambia slugs.
-- SK-EM103: el PDF dice «12-channel ECG».
-- SDL-D0313: el PDF dice «Horizontal cylindrical pressure steam sterilizer».
-- No hay ficha SKB04 en catálogo; SKB041-3 respaldo y cuerpo completo son PDF distintos.
-- Aplicar en la base solo con OK de Shoky. Idempotente por slug.

UPDATE public.topic_clusters
   SET nombre_es = 'INVIMA: registro sanitario en Colombia'
 WHERE slug = 'invima-regulacion'
   AND nombre_es IS DISTINCT FROM 'INVIMA: registro sanitario en Colombia';

UPDATE public.productos
   SET nombre_es = 'Electrocardiógrafo SK-EM103 Saikang',
       nombre_en = 'SK-EM103 12-channel ECG',
       descripcion_corta_es = 'Electrocardiógrafo Saikang SK-EM103 de 12 canales. Imprime en papel térmico de 215 mm trazos de 3, 6 y 12 derivaciones. Pantalla LCD a color de 7 pulgadas. Precio bajo cotización.',
       descripcion_corta_en = 'Saikang SK-EM103 12-channel ECG. Prints 3-, 6- and 12-lead traces on 215 mm thermal paper. 7-inch color LCD. Price on quotation.',
       descripcion_larga_es = 'El SK-EM103 de Saikang es un electrocardiógrafo de 12 canales. La ficha del fabricante indica impresión térmica de alta resolución en papel de 215 mm, registro de 3, 6 y 12 derivaciones, modo automático con tiempo de registro de 3 a 12 segundos por grupo de derivaciones, pantalla LCD a color de 7 pulgadas y batería de litio recargable. Peso neto 3,5 kg. Precio bajo cotización.',
       descripcion_larga_en = 'The Saikang SK-EM103 is a 12-channel ECG. The manufacturer sheet lists high-resolution thermal printing on 215 mm paper, 3-, 6- and 12-lead recording, automatic mode with 3 to 12 seconds per lead group, a 7-inch color LCD and a rechargeable lithium battery. Net weight 3.5 kg. Price on quotation.',
       especificaciones = $j$[
         {"clave":"Modelo","grupo":"Identificación","valor":"SK-EM103"},
         {"clave":"Tipo","grupo":"Identificación","valor":"Electrocardiógrafo de 12 canales"},
         {"clave":"Fabricante","grupo":"Fabricante","valor":"Jiangsu Saikang Medical Equipment Co., Ltd."},
         {"clave":"Derivaciones","grupo":"Registro","valor":"3, 6 y 12 derivaciones"},
         {"clave":"Papel","grupo":"Registro","valor":"Papel térmico de 215 mm"},
         {"clave":"Pantalla","grupo":"Pantalla","valor":"LCD a color de 7 pulgadas"},
         {"clave":"Peso neto","grupo":"Peso","valor":"3,5 kg"},
         {"clave":"Peso bruto","grupo":"Peso","valor":"6 kg"}
       ]$j$::jsonb,
       updated_at = now()
 WHERE slug = 'electrocardiografo-ref-sk-em103-saikang';

UPDATE public.productos
   SET nombre_es = 'Esterilizador de vapor SDL-D0313 Saikang',
       nombre_en = 'SDL-D0313 horizontal cylindrical pressure steam sterilizer',
       descripcion_corta_es = 'Esterilizador de vapor Saikang SDL-D0313, horizontal cilíndrico a presión. Proceso automático, función de secado y cámara de acero inoxidable. Precio bajo cotización.',
       descripcion_corta_en = 'Saikang SDL-D0313 horizontal cylindrical pressure steam sterilizer. Automatic cycle, drying function and stainless-steel chamber. Price on quotation.',
       descripcion_larga_es = 'El SDL-D0313 de Saikang es un esterilizador de vapor horizontal cilíndrico a presión. La ficha del fabricante indica proceso automático, función de secado, protección por sobretemperatura y sobrepresión, y bloqueo de puerta cuando la presión de cámara supera 0,027 MPa. Cámara y puerta de acero inoxidable, bandejas deslizantes y camisa de vapor con aislamiento. Alimentación AC 220 V (control) y AC 380 V (calentamiento). No se publica volumen de cámara en esta ficha. Precio bajo cotización.',
       descripcion_larga_en = 'The Saikang SDL-D0313 is a horizontal cylindrical pressure steam sterilizer. The manufacturer sheet lists an automatic cycle, a drying function, over-temperature and over-pressure protection, and a door lock when chamber pressure exceeds 0.027 MPa. Stainless-steel chamber and door, sliding trays and an insulated steam jacket. Power supply AC 220 V (control) and AC 380 V (heating). Chamber volume is not stated on this sheet. Price on quotation.',
       especificaciones = $j$[
         {"clave":"Modelo","grupo":"Identificación","valor":"SDL-D0313"},
         {"clave":"Tipo","grupo":"Identificación","valor":"Esterilizador de vapor horizontal cilíndrico a presión"},
         {"clave":"Fabricante","grupo":"Fabricante","valor":"Jiangsu Saikang Medical Equipment Co., Ltd."},
         {"clave":"Cámara","grupo":"Construcción","valor":"Acero inoxidable"},
         {"clave":"Secado","grupo":"Proceso","valor":"Función de secado"},
         {"clave":"Bloqueo de puerta","grupo":"Seguridad","valor":"La puerta no abre si la presión de cámara supera 0,027 MPa"},
         {"clave":"Alimentación","grupo":"Eléctrico","valor":"AC 220 V ±22 V, 50 Hz (control); AC 380 V ±38 V, 50 Hz (calentamiento)"}
       ]$j$::jsonb,
       updated_at = now()
 WHERE slug = 'esterilizador-de-vapor-ref-sdl-d0313-saikang';

UPDATE public.productos
   SET nombre_es = 'Aspirador de secreciones portátil ADS100',
       nombre_en = 'ADS100 portable suction unit',
       updated_at = now()
 WHERE slug = 'aspirador-de-secreciones-portatil-ads100-ref-gmr-sm181'
   AND (
     nombre_es IS DISTINCT FROM 'Aspirador de secreciones portátil ADS100'
     OR nombre_en IS DISTINCT FROM 'ADS100 portable suction unit'
   );

UPDATE public.productos
   SET descripcion_corta_es = 'Monitor de paciente Saikang SK-EM001: pantalla TFT de 12,1 pulgadas (800×600). Parámetros estándar ECG, SpO₂, NIBP, RESP, TEMP y PR. Peso neto 3,5 kg. Precio bajo cotización.',
       descripcion_corta_en = 'Saikang SK-EM001 patient monitor: 12.1-inch TFT display (800×600). Standard ECG, SpO₂, NIBP, RESP, TEMP and PR. Net weight 3.5 kg. Price on quotation.',
       descripcion_larga_es = 'El SK-EM001 de Saikang es un monitor de paciente con pantalla TFT a color de 12,1 pulgadas y resolución 800×600. La ficha indica seis funciones de monitoreo: ECG, temperatura, presión arterial, SpO₂, respiración y frecuencia cardíaca. Configuración estándar ECG/FC, SpO₂, NIBP, RESP, TEMP y PR. Peso neto 3,5 kg; bruto 6 kg. Batería de litio externa con autonomía ≥ 3 horas. Precio bajo cotización.',
       descripcion_larga_en = 'The Saikang SK-EM001 is a patient monitor with a 12.1-inch color TFT display and 800×600 resolution. The sheet lists six monitoring functions: ECG, temperature, blood pressure, SpO₂, respiration and heart rate. Standard configuration ECG/HR, SpO₂, NIBP, RESP, TEMP and PR. Net weight 3.5 kg; gross weight 6 kg. External lithium battery with runtime ≥ 3 hours. Price on quotation.',
       especificaciones = $j$[
         {"clave":"Modelo","grupo":"Identificación","valor":"SK-EM001"},
         {"clave":"Fabricante","grupo":"Fabricante","valor":"Jiangsu Saikang Medical Equipment Co., Ltd."},
         {"clave":"Pantalla","grupo":"Pantalla","valor":"TFT a color de 12,1 pulgadas, 800×600"},
         {"clave":"Parámetros estándar","grupo":"Parámetros","valor":"ECG/FC, SpO₂, NIBP, RESP, TEMP, PR"},
         {"clave":"Peso neto","grupo":"Peso","valor":"3,5 kg"},
         {"clave":"Batería","grupo":"Autonomía","valor":"Litio externa, ≥ 3 horas"}
       ]$j$::jsonb,
       updated_at = now()
 WHERE slug = 'monitor-de-paciente-ref-sk-em001-saikang';

UPDATE public.productos
   SET nombre_es = 'Monitor materno-infantil SK-EM005 Saikang',
       nombre_en = 'SK-EM005 maternal and child health monitoring device',
       descripcion_corta_es = 'Monitor materno-infantil Saikang SK-EM005: pantalla de 12,1 pulgadas no táctil, abatible 90°. Parámetros SpO₂, FC, NIBP, TEMP, ECG, RESP, FHR, TOCO y movimiento fetal. Precio bajo cotización.',
       descripcion_corta_en = 'Saikang SK-EM005 maternal and child monitor: 12.1-inch non-touch screen, foldable 90°. SpO₂, HR, NIBP, TEMP, ECG, RESP, FHR, TOCO and fetal movement. Price on quotation.',
       descripcion_larga_es = 'El SK-EM005 de Saikang es un monitor de salud materno-infantil. La ficha indica pantalla de 12,1 pulgadas no táctil, abatible 90°, resolución 800×600; parámetros estándar SpO₂, FC, NIBP, TEMP, ECG, RESP, FHR, TOCO y movimiento fetal; cable ECG de 5 derivaciones; batería recargable de 4400 mAh e impresora térmica de 152 mm. Precio bajo cotización.',
       descripcion_larga_en = 'The Saikang SK-EM005 is a maternal and child health monitoring device. The sheet lists a 12.1-inch non-touch screen, foldable 90°, 800×600 resolution; standard SpO₂, HR, NIBP, TEMP, ECG, RESP, FHR, TOCO and fetal movement; a 5-lead ECG cable; a 4400 mAh rechargeable battery and a 152 mm thermal printer. Price on quotation.',
       especificaciones = $j$[
         {"clave":"Modelo","grupo":"Identificación","valor":"SK-EM005"},
         {"clave":"Fabricante","grupo":"Fabricante","valor":"Jiangsu Saikang Medical Equipment Co., Ltd."},
         {"clave":"Pantalla","grupo":"Pantalla","valor":"12,1 pulgadas, no táctil, abatible 90°, 800×600"},
         {"clave":"Parámetros estándar","grupo":"Parámetros","valor":"SpO₂, FC, NIBP, TEMP, ECG, RESP, FHR, TOCO, movimiento fetal"},
         {"clave":"Batería","grupo":"Autonomía","valor":"4400 mAh recargable"},
         {"clave":"Impresora","grupo":"Registro","valor":"Térmica de 152 mm"}
       ]$j$::jsonb,
       updated_at = now()
 WHERE slug = 'monitor-de-paciente-ref-sk-em005-saikang';

UPDATE public.productos
   SET descripcion_corta_es = 'Monitor de paciente Saikang SK-EM401: pantalla de 12,1 pulgadas no táctil (800×600). Parámetros estándar SpO₂, ECG, PR, PA, RESP y TEMP. Batería 2000 mAh. Peso neto 2,72 kg. Precio bajo cotización.',
       descripcion_corta_en = 'Saikang SK-EM401 patient monitor: 12.1-inch non-touch screen (800×600). Standard SpO₂, ECG, PR, BP, RESP and TEMP. 2000 mAh battery. Net weight 2.72 kg. Price on quotation.',
       descripcion_larga_es = 'El SK-EM401 de Saikang es un monitor de paciente de 12,1 pulgadas con pantalla no táctil y resolución 800×600. La ficha indica parámetros estándar SpO₂, ECG, PR, presión arterial, respiración y temperatura; cable ECG de 5 derivaciones; batería integrada de 2000 mAh y peso neto 2,72 kg. Precio bajo cotización.',
       descripcion_larga_en = 'The Saikang SK-EM401 is a 12.1-inch patient monitor with a non-touch screen and 800×600 resolution. The sheet lists standard SpO₂, ECG, PR, blood pressure, respiration and temperature; a 5-lead ECG cable; a built-in 2000 mAh battery and 2.72 kg net weight. Price on quotation.',
       especificaciones = $j$[
         {"clave":"Modelo","grupo":"Identificación","valor":"SK-EM401"},
         {"clave":"Fabricante","grupo":"Fabricante","valor":"Jiangsu Saikang Medical Equipment Co., Ltd."},
         {"clave":"Pantalla","grupo":"Pantalla","valor":"12,1 pulgadas, no táctil, 800×600"},
         {"clave":"Parámetros estándar","grupo":"Parámetros","valor":"SpO₂, ECG, PR, PA, RESP, TEMP"},
         {"clave":"Batería","grupo":"Autonomía","valor":"2000 mAh integrada"},
         {"clave":"Peso neto","grupo":"Peso","valor":"2,72 kg"}
       ]$j$::jsonb,
       updated_at = now()
 WHERE slug = 'monitor-de-paciente-ref-sk-em401-saikang';

UPDATE public.productos
   SET descripcion_corta_es = 'Monitor de paciente Saikang SK-EM402: pantalla de 12,1 pulgadas no táctil (800×600). Parámetros estándar SpO₂, ECG, PR, PA, RESP y TEMP. Batería 2000 mAh. Peso neto 2,79 kg. Precio bajo cotización.',
       descripcion_corta_en = 'Saikang SK-EM402 patient monitor: 12.1-inch non-touch screen (800×600). Standard SpO₂, ECG, PR, BP, RESP and TEMP. 2000 mAh battery. Net weight 2.79 kg. Price on quotation.',
       descripcion_larga_es = 'El SK-EM402 de Saikang es un monitor de paciente de 12,1 pulgadas con pantalla no táctil y resolución 800×600. La ficha indica parámetros estándar SpO₂, ECG, PR, presión arterial, respiración y temperatura; cable ECG de 5 derivaciones; batería integrada de 2000 mAh y peso neto 2,79 kg. Precio bajo cotización.',
       descripcion_larga_en = 'The Saikang SK-EM402 is a 12.1-inch patient monitor with a non-touch screen and 800×600 resolution. The sheet lists standard SpO₂, ECG, PR, blood pressure, respiration and temperature; a 5-lead ECG cable; a built-in 2000 mAh battery and 2.79 kg net weight. Price on quotation.',
       especificaciones = $j$[
         {"clave":"Modelo","grupo":"Identificación","valor":"SK-EM402"},
         {"clave":"Fabricante","grupo":"Fabricante","valor":"Jiangsu Saikang Medical Equipment Co., Ltd."},
         {"clave":"Pantalla","grupo":"Pantalla","valor":"12,1 pulgadas, no táctil, 800×600"},
         {"clave":"Parámetros estándar","grupo":"Parámetros","valor":"SpO₂, ECG, PR, PA, RESP, TEMP"},
         {"clave":"Batería","grupo":"Autonomía","valor":"2000 mAh integrada"},
         {"clave":"Peso neto","grupo":"Peso","valor":"2,79 kg"}
       ]$j$::jsonb,
       updated_at = now()
 WHERE slug = 'monitor-de-paciente-ref-sk-em402-saikang';

UPDATE public.productos
   SET descripcion_corta_es = 'Monitor de paciente Saikang SK-EM403: pantalla de 14 pulgadas no táctil (800×600). Parámetros estándar SpO₂, ECG, PR, PA, RESP y TEMP. Batería 2000 mAh. Peso neto 2,6 kg. Precio bajo cotización.',
       descripcion_corta_en = 'Saikang SK-EM403 patient monitor: 14-inch non-touch screen (800×600). Standard SpO₂, ECG, PR, BP, RESP and TEMP. 2000 mAh battery. Net weight 2.6 kg. Price on quotation.',
       descripcion_larga_es = 'El SK-EM403 de Saikang es un monitor de paciente de 14 pulgadas con pantalla no táctil y resolución 800×600. La ficha indica parámetros estándar SpO₂, ECG, PR, presión arterial, respiración y temperatura; cable ECG de 5 derivaciones; batería integrada de 2000 mAh y peso neto 2,6 kg. Precio bajo cotización.',
       descripcion_larga_en = 'The Saikang SK-EM403 is a 14-inch patient monitor with a non-touch screen and 800×600 resolution. The sheet lists standard SpO₂, ECG, PR, blood pressure, respiration and temperature; a 5-lead ECG cable; a built-in 2000 mAh battery and 2.6 kg net weight. Price on quotation.',
       especificaciones = $j$[
         {"clave":"Modelo","grupo":"Identificación","valor":"SK-EM403"},
         {"clave":"Fabricante","grupo":"Fabricante","valor":"Jiangsu Saikang Medical Equipment Co., Ltd."},
         {"clave":"Pantalla","grupo":"Pantalla","valor":"14 pulgadas, no táctil, 800×600"},
         {"clave":"Parámetros estándar","grupo":"Parámetros","valor":"SpO₂, ECG, PR, PA, RESP, TEMP"},
         {"clave":"Batería","grupo":"Autonomía","valor":"2000 mAh integrada"},
         {"clave":"Peso neto","grupo":"Peso","valor":"2,6 kg"}
       ]$j$::jsonb,
       updated_at = now()
 WHERE slug = 'monitor-de-paciente-ref-sk-em403-saikang';

UPDATE public.productos
   SET descripcion_corta_es = 'Monitor de paciente Saikang SK-EM404: pantalla de 15 pulgadas no táctil (800×600). Parámetros estándar SpO₂, ECG, PR, PA, RESP y TEMP. Batería 2000 mAh. Peso neto 3,8 kg. Precio bajo cotización.',
       descripcion_corta_en = 'Saikang SK-EM404 patient monitor: 15-inch non-touch screen (800×600). Standard SpO₂, ECG, PR, BP, RESP and TEMP. 2000 mAh battery. Net weight 3.8 kg. Price on quotation.',
       descripcion_larga_es = 'El SK-EM404 de Saikang es un monitor de paciente de 15 pulgadas con pantalla no táctil y resolución 800×600. La ficha indica parámetros estándar SpO₂, ECG, PR, presión arterial, respiración y temperatura; cable ECG de 5 derivaciones; batería integrada de 2000 mAh y peso neto 3,8 kg. Precio bajo cotización.',
       descripcion_larga_en = 'The Saikang SK-EM404 is a 15-inch patient monitor with a non-touch screen and 800×600 resolution. The sheet lists standard SpO₂, ECG, PR, blood pressure, respiration and temperature; a 5-lead ECG cable; a built-in 2000 mAh battery and 3.8 kg net weight. Price on quotation.',
       especificaciones = $j$[
         {"clave":"Modelo","grupo":"Identificación","valor":"SK-EM404"},
         {"clave":"Fabricante","grupo":"Fabricante","valor":"Jiangsu Saikang Medical Equipment Co., Ltd."},
         {"clave":"Pantalla","grupo":"Pantalla","valor":"15 pulgadas, no táctil, 800×600"},
         {"clave":"Parámetros estándar","grupo":"Parámetros","valor":"SpO₂, ECG, PR, PA, RESP, TEMP"},
         {"clave":"Batería","grupo":"Autonomía","valor":"2000 mAh integrada"},
         {"clave":"Peso neto","grupo":"Peso","valor":"3,8 kg"}
       ]$j$::jsonb,
       updated_at = now()
 WHERE slug = 'monitor-de-paciente-ref-sk-em404-saikang';
