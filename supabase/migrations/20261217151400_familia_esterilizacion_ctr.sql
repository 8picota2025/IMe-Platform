-- Meta de esterilización orientada al comprador.
-- Versionada. Aplicar en la base solo con OK de Shoky.

UPDATE public.landings
   SET contenido_es = $ime_landing${"name":"Esterilización y control de infecciones","title":"Esterilización y control de infecciones hospitalarias | I-ME","description":"Autoclaves y equipos de esterilización para centrales en Colombia. Dimensionar por carga y espacio. Precio bajo cotización. WhatsApp +57 313 724 7353.","intro":"Esta familia reúne autoclaves y apoyo para la central. La compra parte del material a procesar, la carga del día, el espacio y las utilidades. El precio de las referencias activas va bajo cotización.","body":["Autoclaves, esterilizadores y sistemas de desinfección no son intercambiables: cada tecnología tiene alcance y condiciones documentadas.","Se validan agua, energía, ventilación, drenaje, carga, instalación, capacitación y mantenimiento para la referencia seleccionada."],"faq":[{"q":"¿Cómo se define capacidad?","a":"Desde tipos de carga, volumen por jornada y flujo de la central; no solo por litros nominales."}]}$ime_landing$::jsonb,
       contenido_en = $ime_landing${"name":"Sterilization and infection control","title":"Hospital sterilization and infection-control equipment | I-ME","description":"Autoclaves and sterilization equipment for sterile processing in Colombia. Size by load and space. Price on quotation. WhatsApp +57 313 724 7353.","intro":"This family combines processes, equipment and consumables. Purchasing starts from processed material, capacity, cycle, infrastructure and traceability needs.","body":["Autoclaves, sterilizers and disinfection systems are not interchangeable: each technology has documented scope and conditions.","Water, power, ventilation, drainage, load, installation, training and maintenance are validated for the selected model."],"faq":[{"q":"How is capacity defined?","a":"From load types, daily volume and sterile-services workflow—not nominal liters alone."}]}$ime_landing$::jsonb,
       version = version + 1,
       publicado_at = NOW()
 WHERE tipo = 'familia' AND clave = 'esterilizacion-control-infecciones';

INSERT INTO public.landings_historial (landing_id, version, contenido_es, contenido_en)
SELECT id, version, contenido_es, contenido_en
FROM public.landings
WHERE tipo = 'familia' AND clave = 'esterilizacion-control-infecciones'
ON CONFLICT (landing_id, version) DO NOTHING;
