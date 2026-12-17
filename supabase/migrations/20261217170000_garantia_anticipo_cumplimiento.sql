-- Garantía de anticipo, cumplimiento y respaldo posventa (texto de Shoky).
-- La única frase añadida es que el certificado está respaldado por una entidad
-- aseguradora, sin nombrar la compañía ni un porcentaje.
-- Anexa el bloque a los artículos de proceso de compra, servicios y financiamiento.
-- No reescribe el cuerpo previo. No toca repuestos, el chat ni la garantía de fábrica.
-- Idempotente: si la frase de la aseguradora ya está en ese idioma, no la duplica.

UPDATE articulos
SET
  cuerpo_es = CASE
    WHEN coalesce(cuerpo_es, '') LIKE '%está respaldado por una entidad aseguradora%' THEN cuerpo_es
    ELSE rtrim(coalesce(cuerpo_es, '')) || E'\n\n' || $ime_anticipo_es$## GARANTÍA Y RESPALDO EN LA COMPRA DE NUESTROS EQUIPOS

Para compras de equipos cuyo valor sea superior a $10.000.000 COP, nuestra empresa brindará un respaldo adicional para garantizar la tranquilidad y seguridad de nuestros clientes.

Como parte de nuestro compromiso, entregaremos un certificado de garantía de anticipo y cumplimiento, que respalda los recursos entregados por el cliente y nuestro compromiso con la entrega del equipo adquirido, de acuerdo con las condiciones y los plazos establecidos en el contrato.

Ese certificado de garantía de anticipo y cumplimiento está respaldado por una entidad aseguradora.

Adicionalmente, el contrato de compraventa contemplará las condiciones de mantenimiento, servicio técnico y acompañamiento, garantizando el respaldo necesario para el correcto funcionamiento del equipo y la atención posventa.

Nuestro compromiso es ofrecer mucho más que un equipo: brindamos seguridad en su inversión, cumplimiento en la entrega y respaldo durante el proceso de servicio y mantenimiento.$ime_anticipo_es$
  END,
  cuerpo_en = CASE
    WHEN coalesce(cuerpo_en, '') LIKE '%backed by an insurance company%' THEN cuerpo_en
    ELSE rtrim(coalesce(cuerpo_en, '')) || E'\n\n' || $ime_anticipo_en$## WARRANTY AND BACKING IN THE PURCHASE OF OUR EQUIPMENT

For purchases of equipment valued above COP $10,000,000, our company will provide additional backing to ensure the peace of mind and security of our customers.

As part of our commitment, we will deliver a certificate of advance-payment and performance guarantee, which backs the resources provided by the customer and our commitment to deliver the equipment purchased, in accordance with the conditions and timeframes established in the contract.

That certificate of advance-payment and performance guarantee is backed by an insurance company.

In addition, the sales contract will set out the conditions for maintenance, technical service and support, ensuring the backing needed for the equipment to work properly and for after-sales care.

Our commitment is to offer much more than a piece of equipment: we provide security for your investment, fulfillment in delivery, and backing throughout the service and maintenance process.$ime_anticipo_en$
  END,
  updated_at = now()
WHERE slug IN ('ime-proceso-compra', 'ime-servicios', 'ime-financiamiento')
  AND (
    coalesce(cuerpo_es, '') NOT LIKE '%está respaldado por una entidad aseguradora%'
    OR coalesce(cuerpo_en, '') NOT LIKE '%backed by an insurance company%'
  );
