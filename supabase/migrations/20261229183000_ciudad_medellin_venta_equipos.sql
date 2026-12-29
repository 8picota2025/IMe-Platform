-- Copy SEO de Medellín: equipos médicos y venta. No cambia Bogotá ni Cali.

-- clave = 'medellin'
UPDATE public.landings
   SET contenido_es = $ime_landing${"name":"Medellín","region":"Antioquia","title":"Equipos médicos Medellín | Venta de equipos médicos I-ME","description":"Venta de equipos médicos en Medellín. I-ME en CR 43 A 1 50. Teléfono y WhatsApp +57 313 724 7353. Cotización para hospitales, clínicas e IPS.","h1":"Venta de equipos médicos en Medellín","lead":"I-ME vende equipos médicos a hospitales, clínicas, IPS y consultorios desde su sede en Medellín, CR 43 A 1 50. El teléfono y el WhatsApp son +57 313 724 7353.","body":["Si busca equipos médicos en Medellín o venta de equipos médicos para una sede en Antioquia, el punto de contacto es la sede operativa: CR 43 A 1 50, Medellín. No publicamos otra dirección local.","La cotización sale por WhatsApp o por el formulario de contacto. El precio, cuando el catálogo lo publica, se confirma en esa cotización. Si la referencia no tiene precio, queda bajo cotización.","Puede escribir al +57 313 724 7353 o a info@i-me.com.co. La visita a la sede se coordina con el mismo canal."]}$ime_landing$::jsonb,
       contenido_en = $ime_landing${"name":"Medellín","region":"Antioquia","title":"Medical equipment Medellín | Medical equipment sales I-ME","description":"Medical equipment sales in Medellín. I-ME at CR 43 A 1 50. Phone and WhatsApp +57 313 724 7353. Quotation for hospitals, clinics and IPS.","h1":"Medical equipment sales in Medellín","lead":"I-ME sells medical equipment to hospitals, clinics, IPS and practices from its office in Medellín, CR 43 A 1 50. Phone and WhatsApp: +57 313 724 7353.","body":["If you need medical equipment in Medellín or medical equipment sales for a site in Antioquia, the contact point is the operating office: CR 43 A 1 50, Medellín. We do not publish another local address.","The quotation goes through WhatsApp or the contact form. When the catalog publishes a price, that quotation confirms it. If the reference has no price, it stays on quotation.","Write to +57 313 724 7353 or info@i-me.com.co. A visit to the office is arranged through the same channel."]}$ime_landing$::jsonb,
       version = version + 1,
       publicado_at = NOW()
 WHERE tipo = 'ciudad' AND clave = 'medellin';

INSERT INTO public.landings_historial (landing_id, version, contenido_es, contenido_en)
SELECT id, version, contenido_es, contenido_en
FROM public.landings
WHERE tipo = 'ciudad' AND clave = 'medellin'
ON CONFLICT (landing_id, version) DO NOTHING;
