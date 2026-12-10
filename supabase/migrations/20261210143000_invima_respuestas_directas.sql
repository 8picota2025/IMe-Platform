-- T1/T2: respuesta directa y H2 en forma de pregunta en la guía y el checklist INVIMA.
-- Generado desde src/data/conocimiento-borradores/*.md.
-- TODO_CLIENTE: validar con el especialista regulatorio antes de fusionar.
-- No añade tarifas, plazos ni números de registro. Se aplica al fusionar en main.

INSERT INTO articulos (slug, titulo_es, titulo_en, cuerpo_es, cuerpo_en, publicado, autor_tipo, cluster_id, tags)
SELECT nuevo.slug, nuevo.titulo_es, nuevo.titulo_en, nuevo.cuerpo_es, nuevo.cuerpo_en, true, 'ime', tc.id, nuevo.tags
FROM (
  VALUES
  ($ime_art$registro-sanitario-invima-equipos-biomedicos$ime_art$, $ime_art$Clase de riesgo y expediente del registro sanitario INVIMA$ime_art$, $ime_art$INVIMA risk class and the registration dossier$ime_art$, $ime_art$# Clase de riesgo y expediente del registro sanitario INVIMA

La ruta ante el INVIMA depende de la clasificación del producto, su finalidad prevista y el papel de cada empresa. En términos generales, las clases I y IIa siguen un registro sanitario automático si la solicitud cumple los requisitos documentales; las clases IIb y III requieren evaluación técnica y legal. Ciertos equipos biomédicos de tecnología controlada pueden requerir permiso de comercialización, no un registro ordinario. La aprobación no se garantiza.

Esta guía está dirigida a fabricantes nacionales e internacionales, titulares de producto, importadores y equipos que preparan una entrada al mercado colombiano. El punto de partida es validar el caso concreto bajo el [marco de dispositivos médicos y equipos biomédicos del INVIMA](https://www.invima.gov.co/productos-vigilados/dispositivos-medicos/dispositivos-medicos-equipos-biomedicos) y el [Decreto 4725 de 2005](https://normograma.invima.gov.co/compilacion/docs/decreto_4725_2005.htm).

## ¿Cómo se clasifica el riesgo de un dispositivo médico en Colombia?

La clasificación por riesgo se basa en la finalidad prevista y en factores como la duración y el tipo de contacto con el cuerpo, el grado de invasividad y el impacto potencial de una falla. El fabricante debe justificarla aplicando las reglas vigentes. En términos generales, las clases I y IIa siguen una ruta de registro sanitario automático, sujeta a que la solicitud cumpla los requisitos documentales. Para las clases IIb y III se requiere evaluación técnica y legal por parte del INVIMA.

Hay una distinción adicional para ciertos equipos biomédicos de tecnología controlada: pueden requerir permiso de comercialización, en vez de tratarse como un registro ordinario. Por eso, la clase de riesgo por sí sola no resuelve el trámite. Hay que revisar las características del producto, su uso previsto y si encaja en una categoría de tecnología controlada o en un régimen especial.

La modalidad también depende de la actividad que se realizará en Colombia. Fabricar, importar, comercializar o actuar como titular son funciones distintas y deben reflejarse de forma coherente en la solicitud. Si el producto se fabrica fuera del país, el fabricante internacional aporta la evidencia del producto y de su sistema de calidad; el titular y el importador deben estar identificados, y la operación en Colombia debe contar con las condiciones que le correspondan. La estructura concreta debe confirmarse antes de preparar poderes, contratos o etiquetas.

## ¿Qué titular necesita un fabricante extranjero?

El fabricante responde por la evidencia técnica del dispositivo, el proceso de fabricación, la calidad, la seguridad, el desempeño y la información de uso. El titular es la persona natural o jurídica a cuyo nombre se solicita y queda asociado el registro; asume responsabilidades regulatorias en Colombia según el alcance autorizado. El importador habilita la entrada del producto al país y debe estar correctamente identificado en los documentos y en el etiquetado cuando aplique. Una misma compañía puede reunir más de un rol, pero no conviene asumirlo sin verificar los requisitos.

Antes de avanzar, acuerde con el fabricante quién será titular, quién importará, quién conservará los documentos maestros y quién gestionará cambios, quejas y alertas. Revise además las condiciones de almacenamiento y acondicionamiento aplicables al importador. Cuando la operación lo exige, el certificado de capacidad de almacenamiento y acondicionamiento (CCAA) y la información del establecimiento deben alinearse con el expediente. Los fabricantes nacionales, por su parte, deben revisar los requisitos sanitarios que correspondan a su establecimiento y actividad.

## ¿Qué documentos lleva el expediente ante el INVIMA?

El contenido exacto depende del dispositivo y de la ruta, pero normalmente conviene reunir desde el inicio:

- Identificación del fabricante, del titular y, si corresponde, del importador; existencia legal, representación y autorizaciones para actuar.
- Descripción, finalidad prevista, modelos, referencias y configuraciones incluidas; clasificación de riesgo razonada y modalidad solicitada.
- Información del sistema de calidad y de las condiciones del establecimiento fabricante, junto con la evidencia que corresponda al caso.
- Declaración del fabricante, especificaciones, funcionamiento, proceso productivo y comprobaciones analíticas o estudios técnicos disponibles.
- Gestión de riesgos, normas aplicadas y evidencia de seguridad y desempeño. La necesidad de evidencia clínica u otros estudios depende de la clase, la finalidad y las características del producto.
- Etiquetas, insertos y manuales consistentes con el producto. La información para Colombia debe contemplar el castellano y, para equipos biomédicos, los manuales de operación y mantenimiento en ese idioma cuando corresponda.
- Documentos de comercialización en otros países, vida útil, esterilización, disposición final y trazabilidad cuando sean aplicables.

La documentación del fabricante suele llegar en otro idioma. Identifique pronto qué documentos requieren traducción al castellano y si deben cumplir formalidades de autenticación, legalización o apostilla. Mantenga iguales el nombre comercial, los modelos, la finalidad, el fabricante y las presentaciones en certificados, formularios, etiquetas y contratos. Una diferencia pequeña puede originar una solicitud de aclaración o exigir reorganizar el expediente.

El marcado CE, una autorización FDA o un certificado de venta libre pueden ser antecedentes útiles para sustentar información, pero no sustituyen por sí solos el trámite colombiano. El INVIMA aplica el marco nacional y revisa los soportes que correspondan a la solicitud. Tampoco dé por hecho que un documento internacional evita requisitos locales sobre titularidad, importación, idioma o condiciones sanitarias.

## ¿Cuánto cuesta un registro sanitario INVIMA?

El presupuesto debe distinguir conceptos que suelen mezclarse. Las tasas oficiales del INVIMA corresponden al trámite aplicable y deben consultarse en el [manual tarifario vigente](https://www.invima.gov.co/tramites-y-servicios/tarifas); el Instituto publicó actualizaciones para 2026, incluida una modificación en septiembre. Verifique la tarifa y el código vigentes cuando vaya a radicar, porque pueden cambiar.

Aparte de la tasa, considere traducciones, autenticaciones o legalizaciones, preparación y revisión legal, adaptación de etiquetas y manuales, gestión documental del fabricante, ensayos o análisis adicionales si la autoridad los solicita o el dossier los necesita, y preparación de muestras cuando aplique. Incluya también las horas de los equipos regulatorios, técnicos, de calidad, legales y comerciales. Ese tiempo interno afecta el costo real aunque no aparezca como una factura externa.

## ¿Cuánto tarda el registro sanitario INVIMA?

El calendario del proyecto tiene varias partes: recopilación y armonización de documentos, traducción y formalización, preparación de la solicitud, radicación y evaluación, respuesta a requerimientos si los hay, y actividades de importación y preparación comercial. Cada etapa depende de la disponibilidad y calidad de la información, de la ruta regulatoria y de las respuestas necesarias. La evaluación de la autoridad y los tiempos de importación son factores externos; no es responsable fijar una fecha garantizada sin revisar el expediente y la operación completa.

## ¿Qué errores suelen retrasar la ruta?

Los problemas frecuentes incluyen clasificar el dispositivo sin documentar la finalidad prevista; elegir una ruta sin revisar si se trata de tecnología controlada; presentar modelos o nombres distintos entre documentos; dejar para el final las traducciones; usar certificados vencidos o que no corresponden al fabricante o producto; y definir tarde quién será titular o importador. También genera retrabajo asumir que CE o FDA cubren automáticamente todos los requisitos colombianos, o empezar importaciones comerciales antes de confirmar la autorización y las condiciones aplicables.

Un plan práctico empieza con una lista maestra de documentos y responsables, una matriz que vincule cada modelo con sus soportes, una revisión cruzada de nombres y usos, y un calendario con margen para resolver faltantes. Si la autoridad formula un requerimiento, coordine una única respuesta coherente con el fabricante, el titular y los especialistas involucrados.

## ¿Cómo acompaña I-ME y se garantiza la aprobación?

En I-ME tenemos experiencia acompañando rutas regulatorias y de acceso al mercado para equipos biomédicos. Esa experiencia ayuda a detectar faltantes antes de radicar y a evitar reprocesos: el camino más corto empieza por preparar bien cada etapa. El trabajo comienza con un diagnóstico documental y comercial: revisamos marca y modelo, país de fabricación, uso previsto, certificados disponibles, rol de la empresa en Colombia y objetivo de lanzamiento. Con esa información podemos señalar brechas por resolver y organizar una ruta de trabajo adecuada al caso.

El acompañamiento puede incluir revisión de los soportes disponibles, coordinación de preguntas con el fabricante, identificación de documentos faltantes y una propuesta comercial con alcance definido. Cada dispositivo requiere análisis propio. La decisión y los tiempos de evaluación corresponden al INVIMA.

Para solicitar una evaluación inicial, [contacte al equipo de I-ME](/es/contacto) e incluya marca y modelo, país de fabricación, uso previsto, certificados disponibles y objetivo de lanzamiento en Colombia. Cuanto más concreta sea la información, más útil será la primera revisión.

## ¿Cómo se renueva un registro sanitario INVIMA?

Esta guía no publica el trámite de renovación, sus plazos ni sus tarifas. Los actos tienen vigencia y reglas de renovación o modificación; si el registro vence durante un contrato o una garantía, hay que aclarar el estado por escrito y confirmarlo en la [consulta pública de registros sanitarios del INVIMA](https://www.invima.gov.co/consulta-registros-sanitarios). La aprobación no se garantiza.

## ¿Qué debe revisar un comprador antes de adquirir?

Si su organización compra el equipo, confirme que el registro o permiso corresponda al fabricante, modelo, titular, importador y uso ofrecidos. Revise el estado y vigencia en los canales oficiales del INVIMA, y compruebe que los accesorios, configuraciones y presentaciones estén cubiertos cuando aplique. Solicite manuales en castellano, documentos de soporte técnico, garantía, instalación, capacitación y disponibilidad de repuestos. Un certificado internacional no acredita por sí mismo la autorización para comercializar el equipo en Colombia.

Use también el [checklist INVIMA para fabricantes y compradores de equipos médicos](/es/conocimiento/checklist-invima-compra-equipos-medicos/) para ordenar la revisión documental y las preguntas al proveedor.

## Preguntas frecuentes

### ¿Un fabricante extranjero puede solicitar el registro directamente?

La solicitud debe identificar al titular y los participantes con sus responsabilidades en Colombia. El fabricante internacional aporta la documentación técnica y legal de su establecimiento y del dispositivo. La configuración del titular, del importador y de sus poderes depende del caso; debe definirse antes de radicar.

### ¿Las clases I y IIa siempre quedan aprobadas automáticamente?

La ruta se denomina registro sanitario automático, pero requiere presentar la documentación exigida y cumplir las condiciones aplicables. Automático no significa exento de requisitos ni aprobación asegurada.

### ¿El marcado CE o FDA reemplaza el registro INVIMA?

No. Puede formar parte de los antecedentes del dossier, pero no reemplaza la autorización exigida en Colombia ni las obligaciones locales.

### ¿Cuánto cuesta y cuánto tarda?

La tasa depende del trámite y de la tarifa vigente. Traducciones, formalizaciones, estudios y trabajo interno agregan costos variables. El tiempo depende de la preparación, la ruta, la evaluación, los requerimientos y la importación; se estima después de revisar el caso, sin garantía de fecha.

### ¿Qué información compartir para pedir ayuda?

Envíe marca y modelo, país de fabricación, uso previsto, certificados disponibles y objetivo de lanzamiento. I-ME puede revisar la información y presentar una propuesta de acompañamiento con alcance comercial definido.$ime_art$, $ime_art$# INVIMA risk class and the registration dossier

The INVIMA route depends on the product classification, its intended purpose and each company’s role. In general, Class I and IIa devices follow an automatic sanitary registration route when the application meets the documentary requirements; Class IIb and III devices require technical and legal evaluation. Some controlled-technology equipment may need a commercialization permit instead of an ordinary registration. Approval is not guaranteed.

This guide is for domestic and international manufacturers, product holders, importers, and teams preparing to enter the Colombian market. Start by checking your case against INVIMA’s [medical devices and biomedical equipment guidance](https://www.invima.gov.co/productos-vigilados/dispositivos-medicos/dispositivos-medicos-equipos-biomedicos) and [Decree 4725 of 2005](https://normograma.invima.gov.co/compilacion/docs/decreto_4725_2005.htm).

## How is a medical device’s risk class set in Colombia?

Risk classification depends on the intended purpose and factors such as the duration and type of body contact, degree of invasiveness, and potential impact of a failure. The manufacturer must support the classification by applying the current rules. In general, Class I and IIa devices follow an automatic sanitary registration route, provided the application meets the documentary requirements. Class IIb and III devices require technical and legal evaluation by INVIMA.

Some biomedical equipment classified as controlled technology may require a commercialization permit instead of an ordinary registration. Risk class alone therefore does not settle the route. Review the product’s features, intended use, and whether it falls within a controlled-technology category or a special regime.

The registration modality also depends on the activity carried out in Colombia. Manufacturing, importing, marketing, and acting as the product holder are distinct functions and should be reflected consistently in the application. If the product is made abroad, the international manufacturer supplies product and quality-system evidence; the holder and importer must be identified, and the Colombian operation must meet the conditions applicable to each role. Confirm the specific arrangement before preparing powers of attorney, contracts, or labels.

## What holder does a foreign manufacturer need?

The manufacturer is responsible for the device’s technical evidence, manufacturing process, quality, safety, performance, and instructions for use. The product holder is the natural or legal person in whose name the application is filed and who is associated with the registration; it assumes regulatory responsibilities in Colombia within the authorized scope. The importer enables the product’s entry into the country and must be correctly identified in documents and labeling where applicable. One company may perform more than one role, but do not assume that without checking the requirements.

Before moving ahead, agree with the manufacturer on who will be the holder, who will import, who will retain the master documents, and who will manage changes, complaints, and alerts. Also review the storage and conditioning requirements that apply to the importer. Where required, the importer’s storage and conditioning capacity certificate (CCAA) and establishment information must align with the dossier. Domestic manufacturers should review the sanitary requirements applicable to their facility and activity.

## What documents go in the INVIMA dossier?

The exact content depends on the device and route, but it is useful to gather the following from the start:

- Identification of the manufacturer, holder, and, where applicable, importer; legal existence, representation, and authorizations to act.
- Device description, intended purpose, models, references, and configurations; supported risk classification and requested modality.
- Quality-system information and evidence of the manufacturing facility’s conditions, as applicable.
- Manufacturer’s declaration, specifications, performance, production process, and available analytical checks or technical studies.
- Risk management, applicable standards, and safety and performance evidence. The need for clinical evidence or other studies depends on the class, intended purpose, and product features.
- Labels, inserts, and manuals that are consistent with the device. Information for Colombia should account for Spanish; for biomedical equipment, confirm whether Spanish operation and maintenance manuals are required.
- Marketing history in other countries, useful life, sterilization, final disposal, and traceability documents where applicable.

Manufacturer documents often arrive in another language. Identify early which documents need translation into Spanish and whether authentication, legalization, or apostille formalities apply. Keep the trade name, models, intended purpose, manufacturer, and presentations consistent across certificates, forms, labels, and contracts. A small discrepancy can lead to a request for clarification or force the dossier to be reorganized.

CE marking, FDA authorization, or a free-sale certificate may be useful supporting evidence, but none by itself replaces the Colombian process. INVIMA applies the national framework and reviews the evidence required for the application. Do not assume an international document removes local requirements for holder status, importing, language, or sanitary conditions.

## How much does INVIMA registration cost?

The budget should distinguish expenses that are often grouped together. Official INVIMA fees correspond to the applicable procedure and should be checked in the current [official fee schedule](https://www.invima.gov.co/tramites-y-servicios/tarifas). The Institute published 2026 updates, including a change in September. Confirm the current fee and code when you file, since they may change.

In addition to the official fee, consider translation, authentication or legalization, legal preparation and review, label and manual updates, document management with the manufacturer, and additional testing or analyses if requested by the authority or needed for the dossier. Include sample preparation where applicable. Account for the time of regulatory, technical, quality, legal, and commercial teams as well. Internal staff time affects the real project cost even when it does not appear on an external invoice.

## How long does INVIMA registration take?

The project calendar has several parts: collecting and harmonizing documents, translation and formalization, application preparation, filing and evaluation, responding to any requests, and import and commercial-readiness activities. Each stage depends on information availability and quality, the regulatory route, and any required responses. Authority review and import timing are external factors; it would be irresponsible to promise a date without reviewing the full dossier and operation.

## Which mistakes usually delay the route?

Frequent issues include classifying the device without documenting its intended purpose; selecting a route without checking whether controlled technology rules apply; using different models or names across documents; leaving translations until the end; relying on expired certificates or certificates that do not match the manufacturer or product; and deciding late who will be the holder or importer. Rework also follows from assuming CE or FDA automatically covers Colombian requirements, or beginning commercial imports before confirming the authorization and applicable conditions.

A practical plan starts with a master document list and named owners, a matrix linking each model to its supporting evidence, a cross-check of names and intended uses, and a schedule with room to resolve gaps. If the authority issues a request, coordinate one consistent response with the manufacturer, holder, and specialists involved.

## How does I-ME help, and is approval guaranteed?

I-ME has experience supporting regulatory and market-access routes for biomedical equipment. That experience helps identify gaps before filing and avoid rework: the shortest path starts with preparing each stage properly. The work begins with a document and commercial assessment: we review the brand and model, country of manufacture, intended use, available certificates, the company’s role in Colombia, and the launch objective. With that information, we can identify gaps to address and organize a work route suited to the case.

Support may include reviewing available evidence, coordinating questions with the manufacturer, identifying missing documents, and providing a commercial proposal with a defined scope. Each device requires its own analysis. INVIMA remains responsible for the decision and review times.

To request an initial assessment, [contact the I-ME team](/en/contact) and include the brand and model, country of manufacture, intended use, available certificates, and launch objective in Colombia. More specific information makes the first review more useful.

## How is an INVIMA registration renewed?

This guide does not publish the renewal procedure, its timelines or its fees. Sanitary acts have a validity period and renewal or modification rules. If a registration expires during a contract or a warranty, clarify the status in writing and confirm it in [INVIMA’s public registration search](https://www.invima.gov.co/consulta-registros-sanitarios). Approval is not guaranteed.

## What should a buyer check before purchasing?

If your organization is buying the equipment, confirm that the registration or permit matches the manufacturer, model, holder, importer, and intended use being offered. Check its status and validity through INVIMA’s official channels, and confirm that accessories, configurations, and presentations are covered where applicable. Request Spanish manuals, technical-support documents, warranty, installation, training, and spare-parts availability. An international certificate alone does not establish authorization to market equipment in Colombia.

To organize your document review and questions for the supplier, [ask I-ME for the INVIMA checklist](/en/contact/).

## Frequently asked questions

### Can a foreign manufacturer apply for registration directly?

The application must identify the holder and participants along with their responsibilities in Colombia. The international manufacturer provides technical and legal documents about its facility and device. The holder, importer, and authorization structure depend on the case and should be defined before filing.

### Are Class I and IIa devices always automatically approved?

The route is called automatic sanitary registration, but applicants must submit the required documents and meet applicable conditions. “Automatic” does not mean requirements are waived or approval is assured.

### Does CE marking or FDA authorization replace INVIMA registration?

No. It may form part of the dossier’s supporting evidence, but it does not replace the authorization required in Colombia or local obligations.

### How much does it cost and how long does it take?

The official fee depends on the procedure and current schedule. Translation, formalization, studies, and internal work add variable costs. Timing depends on preparation, route, review, requests, and importation; it can be estimated after reviewing the case, without a guaranteed date.

### What should I share to request support?

Send the brand and model, country of manufacture, intended use, available certificates, and launch objective. I-ME can review the information and provide a support proposal with a defined commercial scope.$ime_art$, $ime_art$invima-regulacion$ime_art$, ARRAY['pilar', 'registro-sanitario', 'fabricantes', 'equipos-biomedicos']::text[]),
  ($ime_art$checklist-invima-compra-equipos-medicos$ime_art$, $ime_art$Checklist INVIMA antes de comprar equipos médicos$ime_art$, $ime_art$INVIMA checklist before buying medical equipment$ime_art$, $ime_art$# Checklist INVIMA antes de comprar equipos médicos

Antes de comprar un equipo médico en Colombia, compruebe que tenga registro sanitario o permiso de comercialización vigente y que ampare el modelo exacto que le ofrecen. Esta página es el checklist del comprador: no explica la clase de riesgo ni el servicio de registro para fabricantes. Es orientativa y no reemplaza la consulta oficial ante el INVIMA. La aprobación no se garantiza.

## ¿Qué número de registro debo pedir por modelo?

- [ ] Solicite por escrito el número de registro sanitario o de permiso de comercialización de **cada modelo** ofertado.
- [ ] Verifique que el número corresponda al equipo concreto y no solo a la marca.

## ¿Dónde consulto el registro en el INVIMA?

- [ ] Busque el número en la [consulta pública de registros sanitarios del INVIMA](https://www.invima.gov.co/consulta-registros-sanitarios).
- [ ] Confirme el **estado** y la **vigencia** del registro.
- [ ] Revise el **titular**, el **fabricante** y el **importador** autorizado.
- [ ] Compruebe que el **modelo o la referencia** ofertados aparecen amparados.

## ¿La oferta coincide con el registro?

- [ ] Titular, fabricante y modelo deben coincidir en el registro, la cotización, la factura y la ficha técnica.
- [ ] Revise la **clase de riesgo** del producto y que sea coherente con lo que figura en el registro.
- [ ] Si el registro vence durante el contrato o el periodo de garantía, pregunte por el estado de su renovación.
- [ ] Aclare si el equipo es **nuevo, usado o repotenciado**. Cada caso puede tener un tratamiento regulatorio distinto.

## ¿Quién es el importador y qué garantía pido?

- [ ] Pida los datos del **importador autorizado** en Colombia y quién responde ante usted por el equipo.
- [ ] Solicite por escrito la **garantía del fabricante**: alcance, cobertura, duración y quién la presta en Colombia.
- [ ] Aclare quién atiende el **soporte técnico**, los **repuestos** y el servicio posventa, y en qué condiciones.

## ¿Qué documentos técnicos pido antes de firmar?

- [ ] **Manual de operación** y **manual de mantenimiento**, en castellano.
- [ ] **Ficha técnica** con especificaciones, accesorios y referencias.
- [ ] **Declaración de conformidad** del fabricante para el producto ofertado.
- [ ] **Etiqueta** del producto con los datos exigibles, incluido el número de registro.
- [ ] **Compromiso por escrito** de soporte técnico y disponibilidad de repuestos.

## ¿Qué reviso justo antes de firmar?

- [ ] Todas las referencias de la cotización aparecen en el registro.
- [ ] Nombre del producto, modelo y fabricante coinciden en todos los documentos recibidos.
- [ ] Las preguntas que queden sin respuesta se resuelven por escrito antes de firmar.

Si quiere que revisemos la oferta con usted, escríbanos por WhatsApp al [+57 313 724 7353](https://wa.me/573137247353) o [hable con un asesor de I-ME](/es/contacto). Para entender el trámite de fabricante, lea la [guía sobre el registro sanitario INVIMA de equipos biomédicos](/es/conocimiento/registro-sanitario-invima-equipos-biomedicos).

## Preguntas frecuentes

### ¿Un registro vigente garantiza que el equipo es el que me ofrecen?

No necesariamente. Verifique que el modelo, la referencia, el titular y el fabricante figuren en el registro consultado.

### ¿Dónde compruebo el registro sanitario?

En la consulta pública de registros sanitarios del INVIMA, buscando por número de registro o por nombre del producto.

### ¿Qué pasa si el registro está vencido?

No firme sin aclarar la situación por escrito con el proveedor. El estado y la vigencia del registro determinan si el equipo puede comercializarse legalmente.

### ¿Un marcado CE o una certificación extranjera reemplaza el registro en Colombia?

No. Puede servir como soporte documental, pero no sustituye la autorización sanitaria colombiana que corresponda.

### ¿Qué documentos conviene pedir antes de comprar?

El número de registro por modelo, la ficha técnica, los manuales en castellano, la declaración de conformidad, la garantía del fabricante y el compromiso de soporte técnico y repuestos.

## Fuentes oficiales

- INVIMA, [consulta de registros sanitarios](https://www.invima.gov.co/consulta-registros-sanitarios).
- INVIMA, [dispositivos médicos y equipos biomédicos](https://www.invima.gov.co/productos-vigilados/dispositivos-medicos/dispositivos-medicos-equipos-biomedicos).
- Decreto 4725 de 2005, [compilación jurídica del INVIMA](https://normograma.invima.gov.co/compilacion/docs/decreto_4725_2005.htm).$ime_art$, $ime_art$# INVIMA checklist before buying medical equipment

Before buying medical equipment in Colombia, confirm that it has a valid sanitary registration or marketing permit that covers the exact model being offered. This page is the buyer checklist: it is not the risk-class guide and it is not the manufacturer registration service. It does not replace the official check with INVIMA. Approval is not guaranteed.

## What registration number should I request for each model?

- [ ] Request in writing the sanitary registration or marketing permit number for **each model** offered.
- [ ] Check that the number corresponds to the specific equipment, not only to the brand.

## Where do I check the registration with INVIMA?

- [ ] Search the number in the [INVIMA public database of sanitary registrations](https://www.invima.gov.co/consulta-registros-sanitarios).
- [ ] Confirm the registration **status** and **validity**.
- [ ] Review the **holder**, the **manufacturer** and the authorized **importer**.
- [ ] Confirm that the **quoted model or reference** is covered.

## Does the offer match the registration?

- [ ] Holder, manufacturer and model must match across the registration, the quote, the invoice and the technical data sheet.
- [ ] Review the product's **risk class** and confirm it is consistent with what the registration shows.
- [ ] If the registration expires during the contract or warranty period, ask about the status of its renewal.
- [ ] Clarify whether the equipment is **new, used or refurbished**. Each case may have a different regulatory treatment.

## Who is the importer, and what warranty do I request?

- [ ] Request the details of the **authorized importer** in Colombia and who is responsible to you for the equipment.
- [ ] Request the **manufacturer's warranty** in writing: scope, coverage, duration and who provides it in Colombia.
- [ ] Clarify who provides **technical support**, **spare parts** and after-sales service, and under what conditions.

## Which technical documents should I request before signing?

- [ ] **Operating manual** and **maintenance manual**, in Spanish.
- [ ] **Technical data sheet** with specifications, accessories and references.
- [ ] The manufacturer's **declaration of conformity** for the product offered.
- [ ] **Product label** with the required information, including the registration number.
- [ ] **Written commitment** on technical support and spare parts availability.

## What do I check immediately before signing?

- [ ] Every reference in the quote appears in the registration.
- [ ] Product name, model and manufacturer match across all documents received.
- [ ] Any open questions are answered in writing before signing.

If you would like us to review the offer with you, write to us on WhatsApp at [+57 313 724 7353](https://wa.me/573137247353) or [talk to an I-ME advisor](/en/contact/). To understand the manufacturer route, read the [guide to INVIMA sanitary registration for biomedical equipment](/en/knowledge/registro-sanitario-invima-equipos-biomedicos).

## Frequently asked questions

### Does a valid registration guarantee that the equipment is the one offered?

Not necessarily. Check that the model, the reference, the holder and the manufacturer appear in the registration you consulted.

### Where can I check the sanitary registration?

In INVIMA's public database of sanitary registrations, searching by registration number or product name.

### What if the registration has expired?

Do not sign until the situation is clarified in writing with the supplier. The registration status and validity determine whether the equipment can be legally marketed.

### Does a CE mark or a foreign certification replace the registration in Colombia?

No. It may support the documentation, but it does not replace the applicable Colombian sanitary authorization.

### Which documents should I request before buying?

The registration number for each model, the technical data sheet, the manuals in Spanish, the declaration of conformity, the manufacturer's warranty and the commitment on technical support and spare parts.

## Official sources

- INVIMA, [sanitary registration search](https://www.invima.gov.co/consulta-registros-sanitarios).
- INVIMA, [medical devices and biomedical equipment](https://www.invima.gov.co/productos-vigilados/dispositivos-medicos/dispositivos-medicos-equipos-biomedicos).
- Decree 4725 of 2005, [INVIMA legal compilation](https://normograma.invima.gov.co/compilacion/docs/decreto_4725_2005.htm).$ime_art$, $ime_art$invima-regulacion$ime_art$, ARRAY['checklist', 'registro-sanitario', 'compra']::text[])
) AS nuevo(slug, titulo_es, titulo_en, cuerpo_es, cuerpo_en, tema_slug, tags)
JOIN topic_clusters tc ON tc.slug = nuevo.tema_slug
ON CONFLICT (slug) DO UPDATE SET
  titulo_es  = EXCLUDED.titulo_es,
  titulo_en  = EXCLUDED.titulo_en,
  cuerpo_es  = EXCLUDED.cuerpo_es,
  cuerpo_en  = EXCLUDED.cuerpo_en,
  publicado  = true,
  cluster_id = EXCLUDED.cluster_id,
  tags       = EXCLUDED.tags,
  updated_at = now();
