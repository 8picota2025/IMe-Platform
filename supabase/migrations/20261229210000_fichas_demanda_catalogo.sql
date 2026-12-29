-- Fichas de demanda: textos comerciales, especificaciones verificadas y FAQ.
-- Idempotente. Sin DELETE, DROP ni TRUNCATE. No cambia precios.
-- Aplicar en la base solo con OK de Shoky.

UPDATE public.productos SET
  nombre_es = $d$Monitor de Signos Vitales VSM-300$d$,
  nombre_en = $d$VSM-300 Vital Signs Monitor$d$,
  descripcion_corta_es = $d$Monitor de signos vitales VSM-300: SpO2, pulso, PANI y temperatura. Pantalla de 5,7 pulgadas y 3,5 kg con batería.$d$,
  descripcion_corta_en = $d$VSM-300 vital signs monitor: SpO2, pulse, NIBP and temperature. 5.7-inch screen and 3.5 kg with battery.$d$,
  descripcion_larga_es = $d$El monitor de signos vitales VSM-300 de Advanced Instrumentations captura SpO2, frecuencia de pulso, presión arterial no invasiva (sistólica, diastólica y media) y temperatura, para pacientes adultos, pediátricos y neonatales. La pantalla es LCD TFT a color de 5,7 pulgadas. Mide 200,8 × 241 × 189 mm y pesa 3,5 kg con batería.

La documentación regulatoria INVIMA de la referencia se confirma en la cotización.

La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.$d$,
  descripcion_larga_en = $d$The Advanced Instrumentations VSM-300 vital signs monitor captures SpO2, pulse rate, non-invasive blood pressure (systolic, diastolic and mean) and temperature, for adult, pediatric and neonatal patients. The screen is a 5.7-inch color TFT LCD. Size is 200.8 × 241 × 189 mm and weight is 3.5 kg with battery.

INVIMA regulatory documentation for the reference is confirmed in the quotation.

The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends.$d$,
  ficha_pdf = $d$/assets/productos/fichas/advanced-instrumentations/vsm-300-spa.pdf$d$,
  especificaciones = $j$[{"grupo": "Identificación", "clave": "Modelo", "valor": "VSM-300"}, {"grupo": "Identificación", "clave": "Fabricante", "valor": "Advanced Instrumentations Inc."}, {"grupo": "Parámetros", "clave": "Parámetros", "valor": "SpO2, pulso, PANI (SYS/DIA/MAP), temperatura"}, {"grupo": "Pantalla", "clave": "Pantalla", "valor": "LCD TFT a color de 5,7 pulgadas, 640 × 480"}, {"grupo": "Dimensiones", "clave": "Tamaño / peso", "valor": "200,8 × 241 × 189 mm; 3,5 kg con batería"}, {"grupo": "Comunicación", "clave": "Puertos", "valor": "USB, Ethernet RJ-45"}, {"grupo": "Eléctrico", "clave": "Alimentación", "valor": "AC 100-240 V, 50/60 Hz; batería recargable 14,8 V, 4.400 mAh"}, {"grupo": "Eléctrico", "clave": "Autonomía", "valor": "Periodo de trabajo 480 min"}, {"grupo": "Documentación", "clave": "INVIMA", "valor": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}, {"grupo": "Garantía", "clave": "Garantía de fábrica", "valor": "La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía."}]$j$::jsonb,
  atributos = COALESCE(atributos, '{}'::jsonb) || $j${"especificaciones_en": [{"grupo": "Identification", "clave": "Model", "valor": "VSM-300"}, {"grupo": "Identification", "clave": "Manufacturer", "valor": "Advanced Instrumentations Inc."}, {"grupo": "Parameters", "clave": "Parameters", "valor": "SpO2, pulse, NIBP (SYS/DIA/MAP), temperature"}, {"grupo": "Display", "clave": "Screen", "valor": "5.7-inch color TFT LCD, 640 × 480"}, {"grupo": "Dimensions", "clave": "Size / weight", "valor": "200.8 × 241 × 189 mm; 3.5 kg with battery"}, {"grupo": "Communication", "clave": "Ports", "valor": "USB, RJ-45 Ethernet"}, {"grupo": "Power", "clave": "Supply", "valor": "AC 100-240 V, 50/60 Hz; rechargeable battery 14.8 V, 4,400 mAh"}, {"grupo": "Power", "clave": "Runtime", "valor": "Working period 480 min"}, {"grupo": "Documentation", "clave": "INVIMA", "valor": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}, {"grupo": "Warranty", "clave": "Factory warranty", "valor": "The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends."}], "preguntas_frecuentes_es": [{"q": "¿Qué mide el VSM-300?", "a": "SpO2, frecuencia de pulso, presión arterial no invasiva y temperatura."}, {"q": "¿Qué pantalla tiene?", "a": "LCD TFT a color de 5,7 pulgadas, resolución 640 × 480."}, {"q": "¿Cuánto pesa?", "a": "3,5 kg con batería. Medidas: 200,8 × 241 × 189 mm."}, {"q": "¿Cómo se confirma la documentación INVIMA?", "a": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}], "preguntas_frecuentes_en": [{"q": "What does the VSM-300 measure?", "a": "SpO2, pulse rate, non-invasive blood pressure and temperature."}, {"q": "What screen does it have?", "a": "5.7-inch color TFT LCD, 640 × 480 resolution."}, {"q": "How much does it weigh?", "a": "3.5 kg with battery. Size: 200.8 × 241 × 189 mm."}, {"q": "How is INVIMA documentation confirmed?", "a": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}], "marca": "Advanced Instrumentations"}$j$::jsonb,
  updated_at = now()
WHERE slug = 'monitor-multiparametrico-basico';

UPDATE public.productos SET
  descripcion_corta_es = $d$Monitor PM-2000XL: pantalla táctil de 8,4 pulgadas, 3,6 kg y batería de hasta 6 horas. ECG de 3/5 derivaciones.$d$,
  descripcion_corta_en = $d$PM-2000XL monitor: 8.4-inch touchscreen, 3.6 kg and battery up to 6 hours. 3/5-lead ECG.$d$,
  descripcion_larga_es = $d$El monitor de transporte PM-2000XL de Advanced Instrumentations es un equipo portátil para atención ambulatoria, de emergencia, intermedia y rehabilitación. Pantalla táctil TFT de 8,4 pulgadas, peso de 3,6 kg en configuración estándar y batería de hasta 6 horas. ECG de 3/5 derivaciones, SpO2, PANI y dos canales de temperatura. CO2 e IBP son opcionales. Se comunica con la estación central CMS-2000.

La documentación regulatoria INVIMA de la referencia se confirma en la cotización.

La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.$d$,
  descripcion_larga_en = $d$The Advanced Instrumentations PM-2000XL transport monitor is a portable unit for ambulatory, emergency, intermediate care and rehabilitation. 8.4-inch TFT touchscreen, 3.6 kg in standard configuration and battery up to 6 hours. 3/5-lead ECG, SpO2, NIBP and two temperature channels. CO2 and IBP are optional. It communicates with the CMS-2000 central station.

INVIMA regulatory documentation for the reference is confirmed in the quotation.

The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends.$d$,
  ficha_pdf = $d$/assets/productos/fichas/advanced-instrumentations/pm-2000xl-spa.pdf$d$,
  especificaciones = $j$[{"grupo": "Identificación", "clave": "Modelo", "valor": "PM-2000XL"}, {"grupo": "Identificación", "clave": "Fabricante", "valor": "Advanced Instrumentations Inc."}, {"grupo": "Pantalla", "clave": "Pantalla", "valor": "Táctil TFT LCD a color de 8,4 pulgadas, 800 × 600"}, {"grupo": "Dimensiones", "clave": "Tamaño / peso", "valor": "260 × 140 × 205 mm; 3,6 kg en configuración estándar"}, {"grupo": "Eléctrico", "clave": "Batería", "valor": "Ion de litio 14,8 V / 4200 mAh; hasta 6 horas"}, {"grupo": "Parámetros", "clave": "ECG", "valor": "3/5 derivaciones"}, {"grupo": "Parámetros", "clave": "Otros parámetros", "valor": "SpO2, PANI, dos canales de temperatura; IBP y CO2 opcionales"}, {"grupo": "Comunicación", "clave": "Central", "valor": "CMS-2000, HL7, LAN, USB, WiFi"}, {"grupo": "Documentación", "clave": "INVIMA", "valor": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}, {"grupo": "Garantía", "clave": "Garantía de fábrica", "valor": "La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía."}]$j$::jsonb,
  atributos = COALESCE(atributos, '{}'::jsonb) || $j${"especificaciones_en": [{"grupo": "Identification", "clave": "Model", "valor": "PM-2000XL"}, {"grupo": "Identification", "clave": "Manufacturer", "valor": "Advanced Instrumentations Inc."}, {"grupo": "Display", "clave": "Screen", "valor": "8.4-inch color TFT LCD touchscreen, 800 × 600"}, {"grupo": "Dimensions", "clave": "Size / weight", "valor": "260 × 140 × 205 mm; 3.6 kg standard configuration"}, {"grupo": "Power", "clave": "Battery", "valor": "Li-ion 14.8 V / 4200 mAh; up to 6 hours"}, {"grupo": "Parameters", "clave": "ECG", "valor": "3/5 lead"}, {"grupo": "Parameters", "clave": "Other parameters", "valor": "SpO2, NIBP, two temperature channels; optional IBP and CO2"}, {"grupo": "Communication", "clave": "Central", "valor": "CMS-2000, HL7, LAN, USB, WiFi"}, {"grupo": "Documentation", "clave": "INVIMA", "valor": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}, {"grupo": "Warranty", "clave": "Factory warranty", "valor": "The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends."}], "preguntas_frecuentes_es": [{"q": "¿Qué modelo es el monitor de transporte?", "a": "PM-2000XL de Advanced Instrumentations, según la ficha del fabricante."}, {"q": "¿Cuánto dura la batería?", "a": "Hasta 6 horas, según la ficha del fabricante."}, {"q": "¿Qué pantalla y peso tiene?", "a": "Pantalla táctil de 8,4 pulgadas y 3,6 kg en configuración estándar."}, {"q": "¿Cómo se confirma la documentación INVIMA?", "a": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}], "preguntas_frecuentes_en": [{"q": "Which model is the transport monitor?", "a": "Advanced Instrumentations PM-2000XL, according to the manufacturer datasheet."}, {"q": "How long does the battery last?", "a": "Up to 6 hours, according to the manufacturer datasheet."}, {"q": "What screen and weight does it have?", "a": "8.4-inch touchscreen and 3.6 kg in standard configuration."}, {"q": "How is INVIMA documentation confirmed?", "a": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}], "marca": "Advanced Instrumentations"}$j$::jsonb,
  updated_at = now()
WHERE slug = 'monitor-de-transporte-prehospitalario';

UPDATE public.productos SET
  descripcion_corta_es = $d$Central de monitoreo UCI multicama para seguir varios monitores PM-2000M de Advanced Instrumentations.$d$,
  descripcion_corta_en = $d$Multi-bed ICU central monitoring for several Advanced Instrumentations PM-2000M monitors.$d$,
  descripcion_larga_es = $d$La central de monitoreo UCI multicama reúne en una estación la vigilancia de varios monitores PM-2000M de Advanced Instrumentations. La configuración y la documentación técnica se entregan en la cotización.

La documentación regulatoria INVIMA de la referencia se confirma en la cotización.

La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.$d$,
  descripcion_larga_en = $d$The multi-bed ICU central monitoring station brings several Advanced Instrumentations PM-2000M monitors onto one station. Configuration and technical documentation are provided in the quotation.

INVIMA regulatory documentation for the reference is confirmed in the quotation.

The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends.$d$,
  ficha_pdf = NULL,
  especificaciones = $j$[{"grupo": "Identificación", "clave": "Tipo", "valor": "Central de monitoreo UCI multicama"}, {"grupo": "Identificación", "clave": "Fabricante", "valor": "Advanced Instrumentations"}, {"grupo": "Identificación", "clave": "Monitores", "valor": "PM-2000M"}, {"grupo": "Documentación", "clave": "Configuración", "valor": "La configuración y la documentación técnica se entregan en la cotización."}, {"grupo": "Documentación", "clave": "INVIMA", "valor": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}, {"grupo": "Garantía", "clave": "Garantía de fábrica", "valor": "La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía."}]$j$::jsonb,
  atributos = COALESCE(atributos, '{}'::jsonb) || $j${"especificaciones_en": [{"grupo": "Identification", "clave": "Type", "valor": "Multi-bed ICU central monitoring"}, {"grupo": "Identification", "clave": "Manufacturer", "valor": "Advanced Instrumentations"}, {"grupo": "Identification", "clave": "Monitors", "valor": "PM-2000M"}, {"grupo": "Documentation", "clave": "Configuration", "valor": "Configuration and technical documentation are provided in the quotation."}, {"grupo": "Documentation", "clave": "INVIMA", "valor": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}, {"grupo": "Warranty", "clave": "Factory warranty", "valor": "The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends."}], "preguntas_frecuentes_es": [{"q": "¿Qué es esta central?", "a": "Una central de monitoreo multicama para UCI, para seguir varios monitores PM-2000M."}, {"q": "¿Dónde está el detalle técnico?", "a": "La configuración y la documentación técnica se entregan en la cotización."}, {"q": "¿Cómo se confirma la documentación INVIMA?", "a": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}], "preguntas_frecuentes_en": [{"q": "What is this central station?", "a": "A multi-bed ICU monitoring station for several PM-2000M monitors."}, {"q": "Where is the technical detail?", "a": "Configuration and technical documentation are provided in the quotation."}, {"q": "How is INVIMA documentation confirmed?", "a": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}], "marca": "Advanced Instrumentations"}$j$::jsonb,
  updated_at = now()
WHERE slug = 'monitor-central-uci-multicama';

UPDATE public.productos SET
  nombre_es = $d$Autoclave de laboratorio 5075$d$,
  nombre_en = $d$5075 Laboratory Autoclave$d$,
  descripcion_corta_es = $d$Autoclave Tuttnauer 5075 de laboratorio con cámara de 160 litros.$d$,
  descripcion_corta_en = $d$Tuttnauer 5075 laboratory autoclave with a 160 litre chamber.$d$,
  descripcion_larga_es = $d$El autoclave de laboratorio Tuttnauer 5075 tiene cámara de 160 litros y acero inoxidable 316L. El 5075 ELV es vertical, con cámara de 500 × 750 mm y medidas externas de 870 × 1090 × 770 mm. El 5075 EL es de sobremesa, también de 160 litros, con cámara de 500 × 750 mm. La configuración se confirma en la cotización.

La documentación regulatoria INVIMA de la referencia se confirma en la cotización.

La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.$d$,
  descripcion_larga_en = $d$The Tuttnauer 5075 laboratory autoclave has a 160 litre chamber in 316L stainless steel. The 5075 ELV is vertical, with a 500 × 750 mm chamber and external size 870 × 1090 × 770 mm. The 5075 EL is benchtop, also 160 litres, with a 500 × 750 mm chamber. Configuration is confirmed in the quotation.

INVIMA regulatory documentation for the reference is confirmed in the quotation.

The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends.$d$,
  ficha_pdf = $d$/assets/productos/importados/5075/ficha-autoclave-horizontal-5075-es.pdf$d$,
  especificaciones = $j$[{"grupo": "Identificación", "clave": "Fabricante", "valor": "Tuttnauer"}, {"grupo": "Identificación", "clave": "Modelo", "valor": "5075"}, {"grupo": "Identificación", "clave": "Línea", "valor": "Autoclaves de laboratorio verticales y de sobremesa"}, {"grupo": "Capacidad", "clave": "Volumen de cámara", "valor": "160 litros"}, {"grupo": "Dimensiones", "clave": "Cámara 5075 ELV", "valor": "500 × 750 mm"}, {"grupo": "Dimensiones", "clave": "Externas 5075 ELV", "valor": "870 × 1090 × 770 mm"}, {"grupo": "Dimensiones", "clave": "Cámara 5075 EL", "valor": "500 × 750 mm"}, {"grupo": "Material", "clave": "Cámara", "valor": "Acero inoxidable 316L"}, {"grupo": "Documentación", "clave": "INVIMA", "valor": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}, {"grupo": "Garantía", "clave": "Garantía de fábrica", "valor": "La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía."}]$j$::jsonb,
  atributos = COALESCE(atributos, '{}'::jsonb) || $j${"especificaciones_en": [{"grupo": "Identification", "clave": "Manufacturer", "valor": "Tuttnauer"}, {"grupo": "Identification", "clave": "Model", "valor": "5075"}, {"grupo": "Identification", "clave": "Line", "valor": "Vertical and benchtop laboratory autoclaves"}, {"grupo": "Capacity", "clave": "Chamber volume", "valor": "160 litres"}, {"grupo": "Dimensions", "clave": "5075 ELV chamber", "valor": "500 × 750 mm"}, {"grupo": "Dimensions", "clave": "5075 ELV external", "valor": "870 × 1090 × 770 mm"}, {"grupo": "Dimensions", "clave": "5075 EL chamber", "valor": "500 × 750 mm"}, {"grupo": "Material", "clave": "Chamber", "valor": "316L stainless steel"}, {"grupo": "Documentation", "clave": "INVIMA", "valor": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}, {"grupo": "Warranty", "clave": "Factory warranty", "valor": "The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends."}], "preguntas_frecuentes_es": [{"q": "¿Qué capacidad tiene el 5075?", "a": "Cámara de 160 litros, según la ficha del fabricante."}, {"q": "¿Qué configuraciones hay?", "a": "5075 ELV vertical y 5075 EL de sobremesa. La configuración se confirma en la cotización."}, {"q": "¿Cómo se confirma la documentación INVIMA?", "a": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}], "preguntas_frecuentes_en": [{"q": "What capacity does the 5075 have?", "a": "160 litre chamber, according to the manufacturer datasheet."}, {"q": "Which configurations are available?", "a": "Vertical 5075 ELV and benchtop 5075 EL. Configuration is confirmed in the quotation."}, {"q": "How is INVIMA documentation confirmed?", "a": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}], "marca": "Tuttnauer", "beneficios_es": ["Cámara de 160 litros, según la ficha del fabricante.", "Modelos 5075 ELV vertical y 5075 EL de sobremesa.", "Cámara de acero inoxidable 316L."], "beneficios_en": ["160 litre chamber, according to the manufacturer datasheet.", "Vertical 5075 ELV and benchtop 5075 EL models.", "316L stainless steel chamber."], "valor_es": "Autoclave de laboratorio Tuttnauer 5075 con cámara de 160 litros.", "valor_en": "Tuttnauer 5075 laboratory autoclave with a 160 litre chamber."}$j$::jsonb,
  updated_at = now()
WHERE slug = 'autoclave-horizontal-ref-5075-tuttnauer';

UPDATE public.productos SET
  descripcion_corta_es = $d$Cama UCI eléctrica Y8T: 2140 × 1060 mm, carga de 250 kg y altura de 480 a 770 mm.$d$,
  descripcion_corta_en = $d$Y8T electric ICU bed: 2140 × 1060 mm, 250 kg safe working load and height from 480 to 770 mm.$d$,
  descripcion_larga_es = $d$Cama UCI eléctrica Y8T de Saikang. La ficha técnica publica medida externa de 2140 × 1060 mm, plataforma de 1925 × 900 mm, carga segura de 250 kg, altura de 480 a 770 mm, respaldo de 0 a 75° y rodillas de 0 a 35°. Trendelenburg y Trendelenburg inverso de 0 a 12°. Alimentación de 100-240 V, 50/60 Hz.

La documentación regulatoria INVIMA de la referencia se confirma en la cotización.

La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.$d$,
  descripcion_larga_en = $d$Saikang Y8T electric ICU bed. The datasheet publishes external size 2140 × 1060 mm, mattress platform 1925 × 900 mm, 250 kg safe working load, height 480 to 770 mm, backrest 0 to 75° and knee rest 0 to 35°. Trendelenburg and reverse Trendelenburg 0 to 12°. Supply 100-240 V, 50/60 Hz.

INVIMA regulatory documentation for the reference is confirmed in the quotation.

The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends.$d$,
  especificaciones = $j$[{"grupo": "Identificación", "clave": "Modelo", "valor": "Y8T"}, {"grupo": "Identificación", "clave": "Fabricante", "valor": "Saikang Medical"}, {"grupo": "Dimensiones", "clave": "Medida externa", "valor": "2140 × 1060 mm"}, {"grupo": "Dimensiones", "clave": "Plataforma", "valor": "1925 × 900 mm"}, {"grupo": "Carga", "clave": "Carga segura", "valor": "250 kg"}, {"grupo": "Ajustes", "clave": "Altura", "valor": "480-770 mm"}, {"grupo": "Ajustes", "clave": "Respaldo", "valor": "0-75° (±10°)"}, {"grupo": "Ajustes", "clave": "Rodillas", "valor": "0-35° (±10°)"}, {"grupo": "Ajustes", "clave": "Trendelenburg", "valor": "0-12° (±2°)"}, {"grupo": "Eléctrico", "clave": "Alimentación", "valor": "100-240 V, 50/60 Hz"}, {"grupo": "Documentación", "clave": "INVIMA", "valor": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}, {"grupo": "Garantía", "clave": "Garantía de fábrica", "valor": "La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía."}]$j$::jsonb,
  atributos = COALESCE(atributos, '{}'::jsonb) || $j${"especificaciones_en": [{"grupo": "Identification", "clave": "Model", "valor": "Y8T"}, {"grupo": "Identification", "clave": "Manufacturer", "valor": "Saikang Medical"}, {"grupo": "Dimensions", "clave": "External size", "valor": "2140 × 1060 mm"}, {"grupo": "Dimensions", "clave": "Mattress platform", "valor": "1925 × 900 mm"}, {"grupo": "Load", "clave": "Safe working load", "valor": "250 kg"}, {"grupo": "Adjustment", "clave": "Height", "valor": "480-770 mm"}, {"grupo": "Adjustment", "clave": "Backrest", "valor": "0-75° (±10°)"}, {"grupo": "Adjustment", "clave": "Knee rest", "valor": "0-35° (±10°)"}, {"grupo": "Adjustment", "clave": "Trendelenburg", "valor": "0-12° (±2°)"}, {"grupo": "Power", "clave": "Supply", "valor": "100-240 V, 50/60 Hz"}, {"grupo": "Documentation", "clave": "INVIMA", "valor": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}, {"grupo": "Warranty", "clave": "Factory warranty", "valor": "The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends."}], "preguntas_frecuentes_es": [{"q": "¿Qué carga publica la Y8T?", "a": "Carga segura de 250 kg."}, {"q": "¿Qué medidas publica la ficha?", "a": "2140 × 1060 mm de medida externa y plataforma de 1925 × 900 mm."}, {"q": "¿Cómo se confirma la documentación INVIMA?", "a": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}], "preguntas_frecuentes_en": [{"q": "What load does the Y8T publish?", "a": "250 kg safe working load."}, {"q": "What dimensions does the datasheet publish?", "a": "2140 × 1060 mm external size and 1925 × 900 mm platform."}, {"q": "How is INVIMA documentation confirmed?", "a": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}], "marca": "Saikang Medical"}$j$::jsonb,
  updated_at = now()
WHERE slug = 'cama-uci-electrica-ref-y8t-saikang';

UPDATE public.productos SET
  descripcion_corta_es = $d$Cama eléctrica V6K: 2085 × 995 mm, carga de 200 kg y altura de 420 a 730 mm.$d$,
  descripcion_corta_en = $d$V6K electric bed: 2085 × 995 mm, 200 kg safe working load and height from 420 to 730 mm.$d$,
  descripcion_larga_es = $d$Cama hospitalaria eléctrica V6K de Saikang. La ficha publica medida externa de 2085 × 995 mm, plataforma de 1925 × 900 mm, carga segura de 200 kg, altura de 420 a 730 mm, respaldo de 0 a 75° y rodillas de 0 a 46°. Tres motores lineales y mando de mano.

La documentación regulatoria INVIMA de la referencia se confirma en la cotización.

La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.$d$,
  descripcion_larga_en = $d$Saikang V6K electric hospital bed. The datasheet publishes external size 2085 × 995 mm, platform 1925 × 900 mm, 200 kg safe working load, height 420 to 730 mm, backrest 0 to 75° and knee rest 0 to 46°. Three linear motors and a hand controller.

INVIMA regulatory documentation for the reference is confirmed in the quotation.

The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends.$d$,
  especificaciones = $j$[{"grupo": "Identificación", "clave": "Modelo", "valor": "V6K"}, {"grupo": "Identificación", "clave": "Fabricante", "valor": "Saikang Medical"}, {"grupo": "Dimensiones", "clave": "Medida externa", "valor": "2085 × 995 mm"}, {"grupo": "Dimensiones", "clave": "Plataforma", "valor": "1925 × 900 mm"}, {"grupo": "Carga", "clave": "Carga segura", "valor": "200 kg"}, {"grupo": "Ajustes", "clave": "Altura", "valor": "420-730 mm"}, {"grupo": "Ajustes", "clave": "Respaldo", "valor": "0-75° (±5°)"}, {"grupo": "Ajustes", "clave": "Rodillas", "valor": "0-46° (±5°)"}, {"grupo": "Documentación", "clave": "INVIMA", "valor": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}, {"grupo": "Garantía", "clave": "Garantía de fábrica", "valor": "La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía."}]$j$::jsonb,
  atributos = COALESCE(atributos, '{}'::jsonb) || $j${"especificaciones_en": [{"grupo": "Identification", "clave": "Model", "valor": "V6K"}, {"grupo": "Identification", "clave": "Manufacturer", "valor": "Saikang Medical"}, {"grupo": "Dimensions", "clave": "External size", "valor": "2085 × 995 mm"}, {"grupo": "Dimensions", "clave": "Platform", "valor": "1925 × 900 mm"}, {"grupo": "Load", "clave": "Safe working load", "valor": "200 kg"}, {"grupo": "Adjustment", "clave": "Height", "valor": "420-730 mm"}, {"grupo": "Adjustment", "clave": "Backrest", "valor": "0-75° (±5°)"}, {"grupo": "Adjustment", "clave": "Knee rest", "valor": "0-46° (±5°)"}, {"grupo": "Documentation", "clave": "INVIMA", "valor": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}, {"grupo": "Warranty", "clave": "Factory warranty", "valor": "The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends."}], "preguntas_frecuentes_es": [{"q": "¿Qué carga publica la V6K?", "a": "Carga segura de 200 kg."}, {"q": "¿Qué altura publica la ficha?", "a": "De 420 a 730 mm."}, {"q": "¿Cómo se confirma la documentación INVIMA?", "a": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}], "preguntas_frecuentes_en": [{"q": "What load does the V6K publish?", "a": "200 kg safe working load."}, {"q": "What height does the datasheet publish?", "a": "420 to 730 mm."}, {"q": "How is INVIMA documentation confirmed?", "a": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}], "marca": "Saikang Medical"}$j$::jsonb,
  updated_at = now()
WHERE slug = 'cama-hospitalaria-electrica-ref-v6k-saikang';

UPDATE public.productos SET
  descripcion_corta_es = $d$Cama eléctrica B-1000 Pro: 2133 × 1041 mm, capacidad de 250 kg y 8 funciones.$d$,
  descripcion_corta_en = $d$B-1000 Pro electric bed: 2133 × 1041 mm, 250 kg capacity and 8 functions.$d$,
  descripcion_larga_es = $d$Cama eléctrica B-1000 Pro de Advanced Instrumentations. Dimensiones totales de 2133 × 1041 mm, superficie de 1930 × 889 mm, capacidad de 250 kg, altura de 508 a 711 mm, respaldo de 0 a 60° y rodillas de 0 a 40°. Trendelenburg ±12°. Ocho funciones, batería de respaldo y peso de 178 kg.

Consulte con I-ME la documentación regulatoria vigente de la referencia.

La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.$d$,
  descripcion_larga_en = $d$Advanced Instrumentations B-1000 Pro electric bed. Overall size 2133 × 1041 mm, surface 1930 × 889 mm, 250 kg capacity, height 508 to 711 mm, backrest 0 to 60° and knee section 0 to 40°. Trendelenburg ±12°. Eight functions, backup battery and 178 kg weight.

Consult I-ME for the current regulatory documentation of the reference.

The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends.$d$,
  especificaciones = $j$[{"grupo": "Identificación", "clave": "Modelo", "valor": "B-1000 Pro"}, {"grupo": "Identificación", "clave": "Fabricante", "valor": "Advanced Instrumentations Inc."}, {"grupo": "Funciones", "clave": "Funciones motorizadas", "valor": "8"}, {"grupo": "Dimensiones", "clave": "Dimensiones totales", "valor": "2133 × 1041 mm"}, {"grupo": "Dimensiones", "clave": "Superficie", "valor": "1930 × 889 mm"}, {"grupo": "Carga", "clave": "Capacidad", "valor": "250 kg"}, {"grupo": "Ajustes", "clave": "Altura", "valor": "508-711 mm"}, {"grupo": "Ajustes", "clave": "Respaldo", "valor": "0-60°"}, {"grupo": "Peso", "clave": "Peso", "valor": "178 kg"}, {"grupo": "Documentación", "clave": "INVIMA", "valor": "Consulte con I-ME la documentación regulatoria vigente de la referencia."}, {"grupo": "Garantía", "clave": "Garantía de fábrica", "valor": "La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía."}]$j$::jsonb,
  atributos = COALESCE(atributos, '{}'::jsonb) || $j${"especificaciones_en": [{"grupo": "Identification", "clave": "Model", "valor": "B-1000 Pro"}, {"grupo": "Identification", "clave": "Manufacturer", "valor": "Advanced Instrumentations Inc."}, {"grupo": "Functions", "clave": "Motorized functions", "valor": "8"}, {"grupo": "Dimensions", "clave": "Overall size", "valor": "2133 × 1041 mm"}, {"grupo": "Dimensions", "clave": "Surface", "valor": "1930 × 889 mm"}, {"grupo": "Load", "clave": "Capacity", "valor": "250 kg"}, {"grupo": "Adjustment", "clave": "Height", "valor": "508-711 mm"}, {"grupo": "Adjustment", "clave": "Backrest", "valor": "0-60°"}, {"grupo": "Weight", "clave": "Weight", "valor": "178 kg"}, {"grupo": "Documentation", "clave": "INVIMA", "valor": "Consult I-ME for the current regulatory documentation of the reference."}, {"grupo": "Warranty", "clave": "Factory warranty", "valor": "The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends."}], "preguntas_frecuentes_es": [{"q": "¿Qué capacidad publica la B-1000 Pro?", "a": "250 kg."}, {"q": "¿Cuántas funciones tiene?", "a": "Ocho funciones, según la ficha del fabricante."}, {"q": "¿Cómo se consulta la documentación regulatoria?", "a": "Consulte con I-ME la documentación regulatoria vigente de la referencia."}], "preguntas_frecuentes_en": [{"q": "What capacity does the B-1000 Pro publish?", "a": "250 kg."}, {"q": "How many functions does it have?", "a": "Eight functions, according to the manufacturer datasheet."}, {"q": "How is regulatory documentation checked?", "a": "Consult I-ME for the current regulatory documentation of the reference."}], "marca": "Advanced Instrumentations"}$j$::jsonb,
  updated_at = now()
WHERE slug = 'cama-hospitalaria-electrica-ref-b-1000-pro-advanced';

UPDATE public.productos SET
  descripcion_corta_es = $d$DR móvil DP326 de Angell: pantalla táctil de 19 pulgadas, generador de 32 kW y detector FPD inalámbrico.$d$,
  descripcion_corta_en = $d$Angell DP326 mobile DR: 19-inch touch screen, 32 kW generator and wireless FPD.$d$,
  descripcion_larga_es = $d$El DR móvil DP326 de Angell, según la ficha del fabricante, tiene cuerpo de 580 mm, generador de alta frecuencia de 32 kW, capacidad térmica del ánodo de 300 KHU, pantalla táctil de 19 pulgadas, detector FPD inalámbrico, medición láser de SID y hasta 1200 disparos continuos. La autonomía indicada es de 30 km.

La documentación regulatoria INVIMA de la referencia se confirma en la cotización.

La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.$d$,
  descripcion_larga_en = $d$The Angell DP326 mobile DR, according to the manufacturer datasheet, has a 580 mm body, 32 kW high-frequency generator, 300 KHU anode heat capacity, 19-inch touch screen, wireless FPD, laser SID measurement and up to 1200 continuous shots. Stated runtime is 30 km.

INVIMA regulatory documentation for the reference is confirmed in the quotation.

The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends.$d$,
  ficha_pdf = $d$/assets/productos/fichas/angell/dp326-mobile-dr-flyer-en.pdf$d$,
  especificaciones = $j$[{"grupo": "Identificación", "clave": "Fabricante", "valor": "Angell Technology"}, {"grupo": "Identificación", "clave": "Modelo", "valor": "DP326"}, {"grupo": "Generador", "clave": "Potencia", "valor": "32 kW de alta frecuencia"}, {"grupo": "Tubo", "clave": "Capacidad térmica del ánodo", "valor": "300 KHU"}, {"grupo": "Pantalla", "clave": "Pantalla", "valor": "Táctil de 19 pulgadas"}, {"grupo": "Detector", "clave": "Detector", "valor": "FPD inalámbrico"}, {"grupo": "Uso", "clave": "Disparos continuos", "valor": "Hasta 1200"}, {"grupo": "Documentación", "clave": "INVIMA", "valor": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}, {"grupo": "Garantía", "clave": "Garantía de fábrica", "valor": "La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía."}]$j$::jsonb,
  atributos = COALESCE(atributos, '{}'::jsonb) || $j${"especificaciones_en": [{"grupo": "Identification", "clave": "Manufacturer", "valor": "Angell Technology"}, {"grupo": "Identification", "clave": "Model", "valor": "DP326"}, {"grupo": "Generator", "clave": "Power", "valor": "32 kW high frequency"}, {"grupo": "Tube", "clave": "Anode heat capacity", "valor": "300 KHU"}, {"grupo": "Display", "clave": "Screen", "valor": "19-inch touch screen"}, {"grupo": "Detector", "clave": "Detector", "valor": "Wireless FPD"}, {"grupo": "Use", "clave": "Continuous shots", "valor": "Up to 1200"}, {"grupo": "Documentation", "clave": "INVIMA", "valor": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}, {"grupo": "Warranty", "clave": "Factory warranty", "valor": "The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends."}], "preguntas_frecuentes_es": [{"q": "¿Qué modelo es el DR móvil?", "a": "DP326, según la ficha del fabricante."}, {"q": "¿Qué pantalla tiene?", "a": "Pantalla táctil de 19 pulgadas."}, {"q": "¿Cómo se confirma la documentación INVIMA?", "a": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}], "preguntas_frecuentes_en": [{"q": "Which model is the mobile DR?", "a": "DP326, according to the manufacturer datasheet."}, {"q": "What screen does it have?", "a": "19-inch touch screen."}, {"q": "How is INVIMA documentation confirmed?", "a": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}], "marca": "Angell Technology"}$j$::jsonb,
  updated_at = now()
WHERE slug = 'sistema-de-rayos-x-dr-movil-ref-dr-mobile-angell';

UPDATE public.productos SET
  descripcion_corta_es = $d$Mesa DR dinámica DTP576: FPD de 17 × 17 pulgadas, altura de mesa de 727 mm y SID de hasta 1,8 m.$d$,
  descripcion_corta_en = $d$DTP576 dynamic DR table: 17 × 17 inch FPD, 727 mm table height and SID up to 1.8 m.$d$,
  descripcion_larga_es = $d$La mesa DR dinámica DTP576 de Angell, según la ficha del fabricante, cubre radiografía digital, contraste, fluoroscopia, stitching y examen de neumoconiosis. Detector FPD de 17 × 17 pulgadas y 9 millones de píxeles, altura de mesa de 727 mm, rotación del tubo de -35° a 35° y SID de hasta 1,8 m. Cambio entre radiografía y fluoroscopia en 0,8 s.

La documentación regulatoria INVIMA de la referencia se confirma en la cotización.

La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.$d$,
  descripcion_larga_en = $d$The Angell DTP576 dynamic DR table, according to the manufacturer datasheet, covers digital radiography, contrast, fluoroscopy, stitching and pneumoconiosis examination. 17 × 17 inch FPD with 9 million pixels, 727 mm table height, tube rotation from -35° to 35° and SID up to 1.8 m. Radiography and fluoroscopy switch in 0.8 s.

INVIMA regulatory documentation for the reference is confirmed in the quotation.

The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends.$d$,
  ficha_pdf = $d$/assets/productos/fichas/angell/dtp576-dr-table-flyer-en.pdf$d$,
  especificaciones = $j$[{"grupo": "Identificación", "clave": "Fabricante", "valor": "Angell Technology"}, {"grupo": "Identificación", "clave": "Modelo", "valor": "DTP576"}, {"grupo": "Detector", "clave": "FPD", "valor": "17 × 17 pulgadas, 9 millones de píxeles"}, {"grupo": "Mesa", "clave": "Altura", "valor": "727 mm"}, {"grupo": "Geometría", "clave": "SID", "valor": "Hasta 1,8 m"}, {"grupo": "Geometría", "clave": "Rotación del tubo", "valor": "-35° a 35°"}, {"grupo": "Documentación", "clave": "INVIMA", "valor": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}, {"grupo": "Garantía", "clave": "Garantía de fábrica", "valor": "La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía."}]$j$::jsonb,
  atributos = COALESCE(atributos, '{}'::jsonb) || $j${"especificaciones_en": [{"grupo": "Identification", "clave": "Manufacturer", "valor": "Angell Technology"}, {"grupo": "Identification", "clave": "Model", "valor": "DTP576"}, {"grupo": "Detector", "clave": "FPD", "valor": "17 × 17 inch, 9 million pixels"}, {"grupo": "Table", "clave": "Height", "valor": "727 mm"}, {"grupo": "Geometry", "clave": "SID", "valor": "Up to 1.8 m"}, {"grupo": "Geometry", "clave": "Tube rotation", "valor": "-35° to 35°"}, {"grupo": "Documentation", "clave": "INVIMA", "valor": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}, {"grupo": "Warranty", "clave": "Factory warranty", "valor": "The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends."}], "preguntas_frecuentes_es": [{"q": "¿Qué modelo es la mesa telecomandada?", "a": "DTP576, según la ficha del fabricante."}, {"q": "¿Qué altura de mesa tiene?", "a": "727 mm."}, {"q": "¿Cómo se confirma la documentación INVIMA?", "a": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}], "preguntas_frecuentes_en": [{"q": "Which model is the remote table?", "a": "DTP576, according to the manufacturer datasheet."}, {"q": "What table height does it have?", "a": "727 mm."}, {"q": "How is INVIMA documentation confirmed?", "a": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}], "marca": "Angell Technology"}$j$::jsonb,
  updated_at = now()
WHERE slug = 'sistema-dr-de-mesa-telecomandada-ref-dr-telecomand-angell';

UPDATE public.productos SET
  descripcion_corta_es = $d$DR dinámico UC-Arm DTP580: FPD de 17 × 17 pulgadas, SID de hasta 1,8 m y rotación del brazo de -30° a 120°.$d$,
  descripcion_corta_en = $d$DTP580 UC-Arm dynamic DR: 17 × 17 inch FPD, SID up to 1.8 m and arm rotation from -30° to 120°.$d$,
  descripcion_larga_es = $d$El DR dinámico UC-Arm DTP580 de Angell, según la ficha del fabricante, cubre radiografía digital, contraste, fluoroscopia, stitching y neumoconiosis. FPD de 17 × 17 pulgadas y 9 millones de píxeles, SID de hasta 1,8 m, rotación del brazo UC de -30° a 120° y del detector de -30° a 30°. Cambio entre radiografía y fluoroscopia en 0,8 s.

La documentación regulatoria INVIMA de la referencia se confirma en la cotización.

La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.$d$,
  descripcion_larga_en = $d$The Angell DTP580 UC-Arm dynamic DR, according to the manufacturer datasheet, covers digital radiography, contrast, fluoroscopy, stitching and pneumoconiosis. 17 × 17 inch FPD with 9 million pixels, SID up to 1.8 m, UC-arm rotation from -30° to 120° and detector rotation from -30° to 30°. Radiography and fluoroscopy switch in 0.8 s.

INVIMA regulatory documentation for the reference is confirmed in the quotation.

The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends.$d$,
  ficha_pdf = $d$/assets/productos/fichas/angell/dtp580-uc-arm-flyer-en.pdf$d$,
  especificaciones = $j$[{"grupo": "Identificación", "clave": "Fabricante", "valor": "Angell Technology"}, {"grupo": "Identificación", "clave": "Modelo", "valor": "DTP580"}, {"grupo": "Detector", "clave": "FPD", "valor": "17 × 17 pulgadas, 9 millones de píxeles"}, {"grupo": "Geometría", "clave": "SID", "valor": "Hasta 1,8 m"}, {"grupo": "Geometría", "clave": "Rotación del brazo UC", "valor": "-30° a 120°"}, {"grupo": "Geometría", "clave": "Rotación del detector", "valor": "-30° a 30°"}, {"grupo": "Documentación", "clave": "INVIMA", "valor": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}, {"grupo": "Garantía", "clave": "Garantía de fábrica", "valor": "La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía."}]$j$::jsonb,
  atributos = COALESCE(atributos, '{}'::jsonb) || $j${"especificaciones_en": [{"grupo": "Identification", "clave": "Manufacturer", "valor": "Angell Technology"}, {"grupo": "Identification", "clave": "Model", "valor": "DTP580"}, {"grupo": "Detector", "clave": "FPD", "valor": "17 × 17 inch, 9 million pixels"}, {"grupo": "Geometry", "clave": "SID", "valor": "Up to 1.8 m"}, {"grupo": "Geometry", "clave": "UC-arm rotation", "valor": "-30° to 120°"}, {"grupo": "Geometry", "clave": "Detector rotation", "valor": "-30° to 30°"}, {"grupo": "Documentation", "clave": "INVIMA", "valor": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}, {"grupo": "Warranty", "clave": "Factory warranty", "valor": "The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends."}], "preguntas_frecuentes_es": [{"q": "¿Qué serie es?", "a": "DTP580, según la ficha del fabricante."}, {"q": "¿Hasta dónde llega el SID?", "a": "Hasta 1,8 m, según la ficha del fabricante."}, {"q": "¿Cómo se confirma la documentación INVIMA?", "a": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}], "preguntas_frecuentes_en": [{"q": "Which series is it?", "a": "DTP580, according to the manufacturer datasheet."}, {"q": "How far does the SID reach?", "a": "Up to 1.8 m, according to the manufacturer datasheet."}, {"q": "How is INVIMA documentation confirmed?", "a": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}], "marca": "Angell Technology"}$j$::jsonb,
  updated_at = now()
WHERE slug = 'rx-multifuncional-uc-arm-ref-dtp580';

UPDATE public.productos SET
  descripcion_corta_es = $d$DR dinámico UC-Arm DTP580: FPD de 17 × 17 pulgadas, SID de hasta 1,8 m y rotación del brazo de -30° a 120°.$d$,
  descripcion_corta_en = $d$DTP580 UC-Arm dynamic DR: 17 × 17 inch FPD, SID up to 1.8 m and arm rotation from -30° to 120°.$d$,
  descripcion_larga_es = $d$El DR dinámico UC-Arm DTP580 de Angell, según la ficha del fabricante, cubre radiografía digital, contraste, fluoroscopia, stitching y neumoconiosis. FPD de 17 × 17 pulgadas y 9 millones de píxeles, SID de hasta 1,8 m, rotación del brazo UC de -30° a 120° y del detector de -30° a 30°. Cambio entre radiografía y fluoroscopia en 0,8 s.

La documentación regulatoria INVIMA de la referencia se confirma en la cotización.

La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.$d$,
  descripcion_larga_en = $d$The Angell DTP580 UC-Arm dynamic DR, according to the manufacturer datasheet, covers digital radiography, contrast, fluoroscopy, stitching and pneumoconiosis. 17 × 17 inch FPD with 9 million pixels, SID up to 1.8 m, UC-arm rotation from -30° to 120° and detector rotation from -30° to 30°. Radiography and fluoroscopy switch in 0.8 s.

INVIMA regulatory documentation for the reference is confirmed in the quotation.

The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends.$d$,
  ficha_pdf = $d$/assets/productos/fichas/angell/dtp580-uc-arm-flyer-en.pdf$d$,
  especificaciones = $j$[{"grupo": "Identificación", "clave": "Fabricante", "valor": "Angell Technology"}, {"grupo": "Identificación", "clave": "Modelo", "valor": "DTP580"}, {"grupo": "Detector", "clave": "FPD", "valor": "17 × 17 pulgadas, 9 millones de píxeles"}, {"grupo": "Geometría", "clave": "SID", "valor": "Hasta 1,8 m"}, {"grupo": "Geometría", "clave": "Rotación del brazo UC", "valor": "-30° a 120°"}, {"grupo": "Geometría", "clave": "Rotación del detector", "valor": "-30° a 30°"}, {"grupo": "Documentación", "clave": "INVIMA", "valor": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}, {"grupo": "Garantía", "clave": "Garantía de fábrica", "valor": "La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía."}]$j$::jsonb,
  atributos = COALESCE(atributos, '{}'::jsonb) || $j${"especificaciones_en": [{"grupo": "Identification", "clave": "Manufacturer", "valor": "Angell Technology"}, {"grupo": "Identification", "clave": "Model", "valor": "DTP580"}, {"grupo": "Detector", "clave": "FPD", "valor": "17 × 17 inch, 9 million pixels"}, {"grupo": "Geometry", "clave": "SID", "valor": "Up to 1.8 m"}, {"grupo": "Geometry", "clave": "UC-arm rotation", "valor": "-30° to 120°"}, {"grupo": "Geometry", "clave": "Detector rotation", "valor": "-30° to 30°"}, {"grupo": "Documentation", "clave": "INVIMA", "valor": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}, {"grupo": "Warranty", "clave": "Factory warranty", "valor": "The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends."}], "preguntas_frecuentes_es": [{"q": "¿Qué serie es?", "a": "DTP580, según la ficha del fabricante."}, {"q": "¿Hasta dónde llega el SID?", "a": "Hasta 1,8 m, según la ficha del fabricante."}, {"q": "¿Cómo se confirma la documentación INVIMA?", "a": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}], "preguntas_frecuentes_en": [{"q": "Which series is it?", "a": "DTP580, according to the manufacturer datasheet."}, {"q": "How far does the SID reach?", "a": "Up to 1.8 m, according to the manufacturer datasheet."}, {"q": "How is INVIMA documentation confirmed?", "a": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}], "marca": "Angell Technology"}$j$::jsonb,
  updated_at = now()
WHERE slug = 'dr-dinamico-de-brazo-ref-dr-uc-arm-angell';

UPDATE public.productos SET
  descripcion_corta_es = $d$Ecógrafo DUS-5000 Plus: pantalla de 15,6 pulgadas, modos B, Doppler y DICOM 3.0 por WiFi.$d$,
  descripcion_corta_en = $d$DUS-5000 Plus ultrasound: 15.6-inch display, B and Doppler modes, and DICOM 3.0 over WiFi.$d$,
  descripcion_larga_es = $d$Sistema de ultrasonido DUS-5000 Plus de Advanced Instrumentations. Pantalla LCD a color de 15,6 pulgadas, 1920 × 1080 y 256 niveles de gris. Modos B, THI, PHI, CFM, PDI, DPDI, TDI, PW, CW, M, Color M y M anatómico. DICOM 3.0 con WiFi. Cumple ISO 13485.

La documentación regulatoria INVIMA de la referencia se confirma en la cotización.

La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.$d$,
  descripcion_larga_en = $d$Advanced Instrumentations DUS-5000 Plus ultrasound. 15.6-inch color LCD, 1920 × 1080 and 256 gray levels. Modes B, THI, PHI, CFM, PDI, DPDI, TDI, PW, CW, M, Color M and anatomic M. DICOM 3.0 with WiFi. Meets ISO 13485.

INVIMA regulatory documentation for the reference is confirmed in the quotation.

The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends.$d$,
  especificaciones = $j$[{"grupo": "Identificación", "clave": "Modelo", "valor": "DUS-5000 Plus"}, {"grupo": "Identificación", "clave": "Fabricante", "valor": "Advanced Instrumentations Inc."}, {"grupo": "Pantalla", "clave": "Pantalla", "valor": "LCD a color de 15,6 pulgadas, 1920 × 1080"}, {"grupo": "Imagen", "clave": "Escala de grises", "valor": "256 niveles"}, {"grupo": "Modos", "clave": "Modos de imagen", "valor": "B, THI, PHI, CFM, PDI, DPDI, TDI, PW, CW, M, Color M, M anatómico"}, {"grupo": "Conectividad", "clave": "DICOM", "valor": "DICOM 3.0 con WiFi"}, {"grupo": "Normativa", "clave": "Calidad", "valor": "ISO 13485"}, {"grupo": "Documentación", "clave": "INVIMA", "valor": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}, {"grupo": "Garantía", "clave": "Garantía de fábrica", "valor": "La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía."}]$j$::jsonb,
  atributos = COALESCE(atributos, '{}'::jsonb) || $j${"especificaciones_en": [{"grupo": "Identification", "clave": "Model", "valor": "DUS-5000 Plus"}, {"grupo": "Identification", "clave": "Manufacturer", "valor": "Advanced Instrumentations Inc."}, {"grupo": "Display", "clave": "Screen", "valor": "15.6-inch color LCD, 1920 × 1080"}, {"grupo": "Image", "clave": "Gray scale", "valor": "256 levels"}, {"grupo": "Modes", "clave": "Imaging modes", "valor": "B, THI, PHI, CFM, PDI, DPDI, TDI, PW, CW, M, Color M, anatomic M"}, {"grupo": "Connectivity", "clave": "DICOM", "valor": "DICOM 3.0 with WiFi"}, {"grupo": "Compliance", "clave": "Quality", "valor": "ISO 13485"}, {"grupo": "Documentation", "clave": "INVIMA", "valor": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}, {"grupo": "Warranty", "clave": "Factory warranty", "valor": "The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends."}], "preguntas_frecuentes_es": [{"q": "¿Qué pantalla tiene el DUS-5000 Plus?", "a": "LCD a color de 15,6 pulgadas, 1920 × 1080."}, {"q": "¿Tiene DICOM?", "a": "Sí. DICOM 3.0 con WiFi, según la ficha."}, {"q": "¿Cómo se confirma la documentación INVIMA?", "a": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}], "preguntas_frecuentes_en": [{"q": "What screen does the DUS-5000 Plus have?", "a": "15.6-inch color LCD, 1920 × 1080."}, {"q": "Does it have DICOM?", "a": "Yes. DICOM 3.0 with WiFi, according to the datasheet."}, {"q": "How is INVIMA documentation confirmed?", "a": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}], "marca": "Advanced Instrumentations"}$j$::jsonb,
  updated_at = now()
WHERE slug = 'sistema-de-ultrasonido-ref-dus-5000-plus-advanced';

UPDATE public.productos SET
  descripcion_corta_es = $d$Desfibrilador bifásico con monitor. Marca, modelo y documentación se informan en la cotización.$d$,
  descripcion_corta_en = $d$Biphasic defibrillator with monitor. Brand, model and documentation are provided in the quotation.$d$,
  descripcion_larga_es = $d$Desfibrilador bifásico con monitor. Marca, modelo y documentación INVIMA se informan en la cotización.

La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.$d$,
  descripcion_larga_en = $d$Biphasic defibrillator with monitor. Brand, model and INVIMA documentation are provided in the quotation.

The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends.$d$,
  especificaciones = $j$[{"grupo": "Identificación", "clave": "Tipo", "valor": "Desfibrilador bifásico con monitor"}, {"grupo": "Documentación", "clave": "INVIMA", "valor": "Marca, modelo y documentación INVIMA se informan en la cotización."}, {"grupo": "Garantía", "clave": "Garantía de fábrica", "valor": "La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía."}]$j$::jsonb,
  atributos = COALESCE(atributos, '{}'::jsonb) || $j${"especificaciones_en": [{"grupo": "Identification", "clave": "Type", "valor": "Biphasic defibrillator with monitor"}, {"grupo": "Documentation", "clave": "INVIMA", "valor": "Brand, model and INVIMA documentation are provided in the quotation."}, {"grupo": "Warranty", "clave": "Factory warranty", "valor": "The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends."}], "preguntas_frecuentes_es": [{"q": "¿Qué marca y modelo es?", "a": "Marca, modelo y documentación INVIMA se informan en la cotización."}, {"q": "¿Dónde está la documentación?", "a": "Marca, modelo y documentación INVIMA se informan en la cotización."}, {"q": "¿Cuál es la garantía?", "a": "La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía."}], "preguntas_frecuentes_en": [{"q": "What brand and model is it?", "a": "Brand, model and INVIMA documentation are provided in the quotation."}, {"q": "Where is the documentation?", "a": "Brand, model and INVIMA documentation are provided in the quotation."}, {"q": "What is the warranty?", "a": "The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends."}]}$j$::jsonb,
  updated_at = now()
WHERE slug = 'desfibrilador-bifasico-con-monitor';

UPDATE public.productos SET
  aplicaciones_es = ARRAY['Esterilización de laboratorio'],
  aplicaciones_en = ARRAY['Laboratory sterilization'],
  updated_at = now()
WHERE slug = 'autoclave-horizontal-ref-5075-tuttnauer';

UPDATE public.articulos SET
  cuerpo_es = replace(
    replace(cuerpo_es, 'el 5075 figura como horizontal de 1010 litros con doble puerta', 'el 5075 es un autoclave de laboratorio Tuttnauer de 160 litros'),
    'el PDF del 5075 describe un autoclave de laboratorio de 160 litros',
    'el 5075 es un autoclave de laboratorio Tuttnauer de 160 litros'
  ),
  cuerpo_en = replace(
    replace(cuerpo_en, 'The published sheets state 1010 liters and a double door for the 5075', 'The 5075 is a 160 litre Tuttnauer laboratory autoclave'),
    'The 5075 PDF describes a 160 litre laboratory autoclave',
    'The 5075 is a 160 litre Tuttnauer laboratory autoclave'
  ),
  updated_at = now()
WHERE slug = 'dimensionar-autoclave-central-esterilizacion';

UPDATE public.articulos SET
  cuerpo_es = replace(
    replace(cuerpo_es, '(1010 L, doble puerta)', '(laboratorio, 160 L)'),
    '(PDF: 160 L, laboratorio)',
    '(laboratorio, 160 L)'
  ),
  cuerpo_en = replace(
    replace(cuerpo_en, '(1010 L, double door)', '(laboratory, 160 L)'),
    '(PDF: 160 L, laboratory)',
    '(laboratory, 160 L)'
  ),
  updated_at = now()
WHERE slug = 'guia-autoclave-central-esterilizacion-colombia';

UPDATE public.productos SET
  descripcion_larga_es = $d$Sistema radiográfico de piso MTP de Angell Technology. Mesa flotante de cuatro movimientos, seguimiento eléctrico sincronizado entre el tubo de rayos X y el detector, y columna giratoria compatible con camilla y silla de ruedas. El modelo exacto se confirma en la cotización.

La documentación regulatoria INVIMA de la referencia se confirma en la cotización.

La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.$d$,
  descripcion_larga_en = $d$Angell Technology MTP floor-mounted radiographic system. Four-way floating table, electrically synchronized tracking between the X-ray tube and detector, and a rotating column compatible with stretcher and wheelchair exams. The exact model is confirmed in the quotation.

INVIMA regulatory documentation for the reference is confirmed in the quotation.

The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty ends.$d$,
  atributos = COALESCE(atributos, '{}'::jsonb) || $j${"preguntas_frecuentes_es": [{"q": "¿Qué equipo es?", "a": "Sistema radiográfico de piso MTP de Angell Technology. El modelo exacto se confirma en la cotización."}, {"q": "¿Cómo se confirma el modelo?", "a": "El modelo exacto se confirma en la cotización."}, {"q": "¿Cómo se confirma la documentación INVIMA?", "a": "La documentación regulatoria INVIMA de la referencia se confirma en la cotización."}], "preguntas_frecuentes_en": [{"q": "What system is this?", "a": "Angell Technology MTP floor-mounted radiographic system. The exact model is confirmed in the quotation."}, {"q": "How is the model confirmed?", "a": "The exact model is confirmed in the quotation."}, {"q": "How is INVIMA documentation confirmed?", "a": "INVIMA regulatory documentation for the reference is confirmed in the quotation."}]}$j$::jsonb,
  updated_at = now()
WHERE slug = 'rx-piso-mtp';

UPDATE public.productos SET
  especificaciones = (
    SELECT jsonb_agg(
      CASE
        WHEN elem->>'grupo' = 'Catálogo IME' THEN jsonb_set(elem, '{grupo}', '"Características"')
        ELSE elem
      END
    )
    FROM jsonb_array_elements(especificaciones) AS elem
  ),
  updated_at = now()
WHERE slug = 'monitor-modular-de-paciente-ref-pm-200m-advanced'
  AND especificaciones::text LIKE '%Catálogo IME%';
