/**
 * Copy SEO único por familia (top categorías audit).
 * Sin inventar specs de producto — orientación de compra institucional.
 */
import type { Locale } from '../i18n/utils';
import { faqDemo } from './identidad-publica';

export interface FamiliaSeoContent {
  slug: string;
  name_es: string;
  name_en: string;
  title_es: string;
  title_en: string;
  description_es: string;
  description_en: string;
  intro_es: string;
  intro_en: string;
  body_es: string[];
  body_en: string[];
  faq: Array<{ q_es: string; a_es: string; q_en: string; a_en: string }>;
  relatedSlugs: string[];
}

export const FAMILIA_SEO: FamiliaSeoContent[] = [
  {
    slug: 'actividades-vida-diaria',
    name_es: 'Actividades de la vida diaria',
    name_en: 'Activities of daily living',
    title_es: 'Ayudas para actividades de la vida diaria | I-ME',
    title_en: 'Daily living aids and institutional equipment | I-ME',
    description_es:
      'Ayudas, accesorios y equipos para movilidad cotidiana, higiene y transferencia en instituciones y cuidado asistido.',
    description_en:
      'Aids, accessories and equipment for daily mobility, hygiene and transfer in institutions and assisted care.',
    intro_es:
      'Esta familia reúne ayudas para tareas cotidianas, higiene, transferencia y apoyo funcional. La selección depende del usuario, el entorno y la compatibilidad entre equipo y accesorio.',
    intro_en:
      'This family brings together aids for daily tasks, hygiene, transfer and functional support. Selection depends on user, environment and equipment-accessory compatibility.',
    body_es: [
      'Antes de cotizar conviene documentar espacio, recorrido, tipo de asistencia, frecuencia de uso y limpieza.',
      'Arneses, asientos, baldes, actuadores y repuestos se validan por referencia; piezas parecidas no son automáticamente compatibles.',
    ],
    body_en: [
      'Before quoting, document space, route, assistance type, use frequency and cleaning.',
      'Slings, seats, buckets, actuators and spare parts are validated per model; similar-looking parts are not automatically compatible.',
    ],
    faq: [
      {
        q_es: '¿Cómo confirmo compatibilidad de un accesorio?',
        a_es: 'Con modelo, referencia y ficha del equipo principal. I-ME confirma la correspondencia antes de cotizar.',
        q_en: 'How do I confirm accessory compatibility?',
        a_en: 'Use model, reference and main-equipment documentation. I-ME confirms fit before quoting.',
      },
    ],
    relatedSlugs: [],
  },
  {
    slug: 'diagnostico-clinico-basico',
    name_es: 'Diagnóstico clínico básico',
    name_en: 'Basic clinical diagnostics',
    title_es: 'Equipos de diagnóstico clínico y laboratorio básico | I-ME',
    title_en: 'Basic clinical and laboratory diagnostic equipment | I-ME',
    description_es:
      'Equipos de diagnóstico clínico básico y laboratorio para instituciones: analizadores, medición y referencias documentadas.',
    description_en:
      'Basic clinical and laboratory diagnostic equipment for institutions: analyzers, measurement and documented models.',
    intro_es:
      'El diagnóstico básico reúne tecnologías distintas. Para comparar correctamente hay que separar medición clínica, procesamiento de muestras, capacidad y flujo documental.',
    intro_en:
      'Basic diagnostics includes different technologies. Sound comparison separates clinical measurement, sample processing, capacity and documentation workflow.',
    body_es: [
      'El volumen esperado, tipo de muestra o medición, espacio, consumibles y gestión de resultados definen la tipología.',
      'Cada analizador o equipo se revisa contra documentación oficial, requisitos de instalación y alcance de capacitación y soporte.',
    ],
    body_en: [
      'Expected volume, sample or measurement type, space, consumables and result management define the equipment class.',
      'Each analyzer or device is reviewed against official documentation, installation requirements, training and support scope.',
    ],
    faq: [
      {
        q_es: '¿Qué información necesita una cotización?',
        a_es: 'Tipo de prueba o medición, volumen, infraestructura, consumibles y flujo de resultados.',
        q_en: 'What information is needed for a quote?',
        a_en: 'Test or measurement type, volume, infrastructure, consumables and result workflow.',
      },
    ],
    relatedSlugs: [],
  },
  {
    slug: 'emergencias-traslado-inmovilizacion',
    name_es: 'Emergencias, traslado e inmovilización',
    name_en: 'Emergency, transport and immobilization',
    title_es: 'Traslado, inmovilización y urgencias hospitalarias | I-ME',
    title_en: 'Hospital transport, immobilization and emergency equipment | I-ME',
    description_es:
      'Equipos de traslado, tableros e inmovilización para urgencias. Las camillas de traslado se cotizan en la guía de camillas médicas.',
    description_en:
      'Transport equipment, spine boards and immobilization for emergency services. Transfer stretchers are quoted on the medical stretchers guide.',
    intro_es:
      'Traslado e inmovilización se dimensionan por recorrido, vehículo o área, manipulación, almacenamiento y protocolo institucional.',
    intro_en:
      'Transport and immobilization are sized by route, vehicle or area, handling, storage and institutional protocol.',
    body_es: [
      'Camillas de ambulancia, plegables, cuchara, tableros y accesorios responden a escenarios operativos diferentes.',
      'Antes de comprar se revisan dimensiones, carga declarada, plegado, anclaje, limpieza, accesorios y mantenimiento según fabricante.',
    ],
    body_en: [
      'Ambulance, folding and scoop stretchers, spine boards and accessories fit different operating scenarios.',
      'Before purchase, review dimensions, declared load, folding, anchoring, cleaning, accessories and maintenance per manufacturer.',
    ],
    faq: [
      {
        q_es: '¿Una camilla sirve para cualquier ambulancia?',
        a_es: 'No se debe asumir. Hay que validar dimensiones, sistema de anclaje y referencia del vehículo o instalación.',
        q_en: 'Does one stretcher fit every ambulance?',
        a_en: 'Do not assume so. Validate dimensions, anchoring system and vehicle or installation reference.',
      },
      {
        q_es: '¿Qué camilla necesito para urgencias o procedimientos?',
        a_es: 'Camilla de ambulancia, plegable, de procedimientos o cuchara responden a usos distintos. Documente recorrido, manipulación y protocolo antes de cotizar.',
        q_en: 'Which stretcher do I need for ER or procedures?',
        a_en: 'Ambulance, folding, procedure or scoop stretchers fit different uses. Document route, handling and protocol before quoting.',
      },
    ],
    relatedSlugs: [],
  },
  {
    slug: 'esterilizacion-control-infecciones',
    name_es: 'Esterilización y control de infecciones',
    name_en: 'Sterilization and infection control',
    title_es: 'Esterilización y control de infecciones hospitalarias | I-ME',
    title_en: 'Hospital sterilization and infection-control equipment | I-ME',
    description_es:
      'Autoclaves y equipos de esterilización para centrales en Colombia. Dimensionar por carga y espacio. Precio bajo cotización. WhatsApp +57 313 724 7353.',
    description_en:
      'Autoclaves and sterilization equipment for sterile processing in Colombia. Size by load and space. Price on quotation. WhatsApp +57 313 724 7353.',
    intro_es:
      'Esta familia reúne autoclaves y apoyo para la central. La compra parte del material a procesar, la carga del día, el espacio y las utilidades. El precio de las referencias activas va bajo cotización.',
    intro_en:
      'This family combines processes, equipment and consumables. Purchasing starts from processed material, capacity, cycle, infrastructure and traceability needs.',
    body_es: [
      'Autoclaves, esterilizadores y sistemas de desinfección no son intercambiables: cada tecnología tiene alcance y condiciones documentadas.',
      'Se validan agua, energía, ventilación, drenaje, carga, instalación, capacitación y mantenimiento para la referencia seleccionada.',
    ],
    body_en: [
      'Autoclaves, sterilizers and disinfection systems are not interchangeable: each technology has documented scope and conditions.',
      'Water, power, ventilation, drainage, load, installation, training and maintenance are validated for the selected model.',
    ],
    faq: [
      {
        q_es: '¿Cómo se define capacidad?',
        a_es: 'Desde tipos de carga, volumen por jornada y flujo de la central; no solo por litros nominales.',
        q_en: 'How is capacity defined?',
        a_en: 'From load types, daily volume and sterile-services workflow—not nominal liters alone.',
      },
    ],
    relatedSlugs: [
      'autoclave-horizontal-ref-5075-tuttnauer',
      'autoclave-ref-t-max-6-tuttnauer',
      'esterilizador-de-vapor-ref-sdl-d0313-saikang',
    ],
  },
  {
    slug: 'insumos-accesorios',
    name_es: 'Insumos y accesorios',
    name_en: 'Consumables and accessories',
    title_es: 'Insumos y accesorios para equipos biomédicos | I-ME',
    title_en: 'Biomedical equipment consumables and accessories | I-ME',
    description_es:
      'Circuitos, cables, interfaces, repuestos y accesorios identificados por modelo para equipos biomédicos.',
    description_en:
      'Circuits, cables, interfaces, spare parts and accessories identified by model for biomedical equipment.',
    intro_es:
      'En accesorios, compatibilidad y trazabilidad importan más que la apariencia. Cada pedido debe identificar equipo principal, marca, modelo y referencia.',
    intro_en:
      'For accessories, compatibility and traceability matter more than appearance. Each order should identify main equipment, brand, model and reference.',
    body_es: [
      'El catálogo incluye circuitos, cables, interfaces, mezcladores, arneses y repuestos para distintas líneas.',
      'I-ME confirma presentación, compatibilidad, unidad de empaque y disponibilidad dentro de la propuesta formal.',
    ],
    body_en: [
      'The catalog includes circuits, cables, interfaces, blenders, harnesses and spare parts across different lines.',
      'I-ME confirms presentation, compatibility, pack unit and availability in the formal proposal.',
    ],
    faq: [
      {
        q_es: '¿Puedo comprar por fotografía?',
        a_es: 'No es suficiente. Envíe etiqueta, modelo y referencia del equipo para reducir errores de compatibilidad.',
        q_en: 'Can I purchase from a photo?',
        a_en: 'A photo is not enough. Send label, model and equipment reference to reduce compatibility errors.',
      },
    ],
    relatedSlugs: [],
  },
  {
    slug: 'mobiliario',
    name_es: 'Camas hospitalarias y mobiliario hospitalario',
    name_en: 'Hospital beds and hospital furniture',
    title_es: 'Camas hospitalarias y mobiliario en Colombia | I-ME',
    title_en: 'Hospital beds and hospital furniture in Colombia | I-ME',
    description_es:
      'Cama hospitalaria eléctrica, manual, camilla, carro y mesa de sobrecama en Colombia. Una referencia publica precio con IVA; el resto, bajo cotización.',
    description_en:
      'Electric and manual hospital beds, stretchers, trolleys and overbed tables in Colombia. One reference shows a VAT price; the rest are on quotation.',
    intro_es:
      'La cama hospitalaria se define por el servicio, el personal y el recorrido del área. La eléctrica cambia de posición con motores; la manual, con manivelas. La de 3 funciones KPC-BD02 publica precio en su ficha. El resto de la familia va bajo cotización.',
    intro_en:
      'A hospital bed is chosen for the ward, the staff and the route through the building. An electric bed changes position with motors; a manual bed uses cranks. The 3-function KPC-BD02 shows a price on its sheet. The rest of the family is on quotation.',
    body_es: [
      'En el catálogo activo están la cama eléctrica de 3 funciones KPC-BD02, la Advanced B-1000 Pro, la B-2000 Plus, la Saikang V6K y la cama UCI Y8T, y la manual Advanced B-2000. Las funciones y medidas de cada una están en su página; no se trasladan de un modelo a otro.',
      'Esta familia también reúne camillas, carros y mesas del mismo entorno clínico. Las camillas de traslado están en emergencias, y las camas obstétricas en neonatología. Para cotizar, indique el espacio útil, las puertas y el uso previsto.',
    ],
    body_en: [
      'Active electric hospital beds include the Advanced B-1000 Pro, the B-2000 Plus and the Saikang V6K. The Advanced B-2000 is a manual hospital bed. Functions and dimensions stay on each product page; they are not copied from one model to another.',
      'The same family also lists stretchers, carts and tables used on those wards. Transfer stretchers are in the emergency family, and obstetric beds are with neonatology. When you request a quote, send usable space, doors and the intended service.',
    ],
    faq: [
      {
        q_es: '¿Qué diferencia una cama eléctrica hospitalaria de una manual?',
        a_es: 'La eléctrica ajusta la posición con motores y la manual con manivelas. Cuál conviene depende del servicio, del personal y del espacio. La configuración de cada referencia se confirma en su página y en la cotización.',
        q_en: 'How does an electric hospital bed differ from a manual one?',
        a_en: 'An electric bed changes position with motors; a manual bed uses cranks. Which one fits depends on the service, the staff and the room. Each reference’s configuration is confirmed on its page and in the quote.',
      },
      {
        q_es: '¿Qué medidas debo enviar?',
        a_es: 'Espacio útil, puertas, ascensores, recorridos y restricciones del área, además del uso previsto.',
        q_en: 'Which measurements should I send?',
        a_en: 'Usable space, doors, elevators, routes and area restrictions, plus intended use.',
      },
    ],
    relatedSlugs: [
      'cama-electrica-3-funciones-ref-kpc-bd02',
      'cama-uci-electrica-ref-y8t-saikang',
      'cama-hospitalaria-electrica-ref-v6k-saikang',
      'cama-hospitalaria-electrica-ref-b-1000-pro-advanced',
      'cama-hospitalaria-electrica-ref-b-2000-plus-advanced',
      'cama-hospitalaria-manual-ref-b-2000-advanced',
    ],
  },
  {
    slug: 'movilidad-rehabilitacion',
    name_es: 'Movilidad y rehabilitación',
    name_en: 'Mobility and rehabilitation',
    title_es: 'Movilidad y rehabilitación institucional | I-ME',
    title_en: 'Mobility and rehabilitation equipment | I-ME',
    description_es:
      'Caminadores para adultos, rollators Konfort Plus, sillas de ruedas estándar y transporte. Orientación y cotización institucional en Colombia.',
    description_en:
      'Adult walkers, Konfort Plus rollators and wheelchairs — standard and transport models. Institutional guidance and quotes in Colombia.',
    intro_es:
      'Movilidad no se resuelve solo con talla. Entorno, postura, transferencia, autonomía, acompañante y mantenimiento determinan la configuración.',
    intro_en:
      'Mobility is not solved by size alone. Environment, posture, transfer, independence, caregiver and maintenance determine configuration.',
    body_es: [
      'La familia incluye sillas, bastones, muletas, ayudas de transferencia y repuestos identificados por modelo.',
      'La selección institucional debe documentar recorrido, almacenamiento, ajuste y compatibilidad; la evaluación individual corresponde al profesional responsable.',
    ],
    body_en: [
      'This family includes wheelchairs, canes, crutches, transfer aids and model-identified spare parts.',
      'Institutional selection should document route, storage, adjustment and compatibility; individual assessment belongs to the responsible professional.',
    ],
    faq: [
      {
        q_es: '¿Cómo elijo una silla o ayuda de marcha?',
        a_es: 'I-ME compara referencias y entorno; la indicación y ajuste individual deben confirmarse por el profesional competente.',
        q_en: 'How do I choose a wheelchair or walking aid?',
        a_en: 'I-ME compares models and environment; individual prescription and fitting must be confirmed by the competent professional.',
      },
      {
        q_es: '¿Tienen caminadores para adultos Konfort Plus?',
        a_es: 'Sí. Hay caminadores y rollators Konfort Plus en catálogo. Para orientación por uso y presupuesto, consulte la guía de caminadores o solicite cotización.',
        q_en: 'Do you carry Konfort Plus adult walkers?',
        a_en: 'Yes. Konfort Plus walkers and rollators are in the catalog. For use-case and budget guidance, see the walkers hub or request a quote.',
      },
      {
        q_es: '¿Venden sillas de ruedas Konfort Plus?',
        a_es: 'Sí. Konfort Plus incluye sillas estándar, transporte y reclinables publicadas en catálogo. Confirmamos variante y disponibilidad al cotizar.',
        q_en: 'Do you sell Konfort Plus wheelchairs?',
        a_en: 'Yes. Konfort Plus standard, transport and reclining wheelchairs are published in the catalog. We confirm variant and availability when quoting.',
      },
    ],
    relatedSlugs: [],
  },
  {
    slug: 'ortopedia-confort',
    name_es: 'Ortopedia y confort',
    name_en: 'Orthopedics and comfort',
    title_es: 'Productos de ortopedia y confort institucional | I-ME',
    title_en: 'Orthopedic and comfort products for institutions | I-ME',
    description_es:
      'Cabestrillos, fajas y productos de soporte y confort identificados por talla y referencia.',
    description_en:
      'Slings, binders and support and comfort products identified by size and reference.',
    intro_es:
      'Talla, referencia y uso indicado por el profesional responsable deben confirmarse antes de seleccionar productos de soporte y confort.',
    intro_en:
      'Size, model and use indicated by the responsible professional should be confirmed before selecting support and comfort products.',
    body_es: [
      'El catálogo separa referencias y tallas para evitar tratar productos visualmente parecidos como equivalentes.',
      'I-ME confirma presentación y disponibilidad comercial; no realiza prescripción ni ajuste clínico.',
    ],
    body_en: [
      'The catalog separates models and sizes so visually similar products are not treated as equivalents.',
      'I-ME confirms commercial presentation and availability; it does not prescribe or perform clinical fitting.',
    ],
    faq: [
      {
        q_es: '¿I-ME recomienda talla o tratamiento?',
        a_es: 'No. La talla y el uso deben venir definidos por el profesional responsable; I-ME confirma la referencia comercial.',
        q_en: 'Does I-ME recommend size or treatment?',
        a_en: 'No. Size and use must be defined by the responsible professional; I-ME confirms the commercial model.',
      },
    ],
    relatedSlugs: [],
  },
  {
    slug: 'terapia-respiratoria-soporte-vital',
    name_es: 'Terapia respiratoria y soporte vital',
    name_en: 'Respiratory therapy and life support',
    title_es: 'Nebulizadores, aspiradores y terapia respiratoria | I-ME',
    title_en: 'Nebulizers, suction units and respiratory therapy | I-ME',
    description_es:
      'Nebulizadores, aspiradores de secreciones, oxígeno y ventiladores publicados para terapia respiratoria en Colombia. El alto flujo Airvo no está en el catálogo activo.',
    description_en:
      'Published nebulizers, suction units, oxygen and ventilators for respiratory therapy in Colombia. Airvo high-flow systems are not in the active catalog.',
    intro_es:
      'La familia respiratoria combina equipos y accesorios con funciones distintas. Entorno, gases, flujo, población y protocolo institucional definen la selección.',
    intro_en:
      'The respiratory family combines equipment and accessories with different functions. Setting, gases, flow, population and institutional protocol define selection.',
    body_es: [
      'Aspiradores, mezcladores, humidificación e interfaces deben compararse por función y compatibilidad documentada.',
      'Antes de cotizar se validan infraestructura, accesorios, consumibles, limpieza, capacitación y mantenimiento por referencia.',
    ],
    body_en: [
      'Suction units, blenders, humidification and interfaces should be compared by function and documented compatibility.',
      'Before quoting, infrastructure, accessories, consumables, cleaning, training and maintenance are validated per model.',
    ],
    faq: [
      {
        q_es: '¿Todos los accesorios respiratorios son compatibles?',
        a_es: 'No se debe asumir. Modelo, conexión, rango y documentación del fabricante deben coincidir.',
        q_en: 'Are all respiratory accessories compatible?',
        a_en: 'Do not assume so. Model, connection, range and manufacturer documentation must match.',
      },
      {
        q_es: '¿Tienen sistemas de alto flujo Fisher Paykel?',
        a_es: 'Airvo y los circuitos Optiflow no están en el catálogo activo. La familia publicada incluye nebulizadores, aspiradores, oxígeno, CPAP neonatal y ventiladores Saikang. La referencia se confirma al cotizar.',
        q_en: 'Do you carry Fisher Paykel high-flow systems?',
        a_en: 'Airvo and Optiflow circuits are not in the active catalog. The published family includes nebulizers, suction units, oxygen, neonatal CPAP and Saikang ventilators. The reference is confirmed when quoting.',
      },
    ],
    relatedSlugs: [
      'compresor-nebulizador-carditek-bubu-ref-cdk-222',
      'aspirador-de-secreciones-portatil-ads100-ref-gmr-sm181',
      'ventilador-medico-ref-sk-eh302-saikang',
      'sistema-cpap-neonatal-para-uci',
    ],
  },
  {
    slug: 'robots',
    name_es: 'Robots de servicio e ingeniería robótica en Colombia',
    name_en: 'Service robots and robotics engineering in Colombia',
    title_es: 'Robots de servicio en Colombia: venta y cotización | I-ME',
    title_en: 'Service robots for sale in Colombia | I-ME',
    description_es:
      'Venta de robots de servicio en Colombia: recepción, entrega, limpieza y humanoides. Catálogo I-ME, bajo cotización. WhatsApp +57 313 724 7353.',
    description_en:
      'Service robots for sale in Colombia: reception, delivery, cleaning and humanoids. I-ME catalog, on quotation. WhatsApp +57 313 724 7353.',
    intro_es:
      'I-ME distribuye robots de servicio en Colombia y hace la ingeniería de integración: recepción, comunicación, logística interna, limpieza autónoma y educación, con navegación LiDAR SLAM sobre el plano real de la sede.',
    intro_en:
      'I-ME distributes service robots in Colombia and engineers the integration: reception, on-site communication, internal logistics, autonomous cleaning and education, with LiDAR SLAM navigation on the real floor plan.',
    body_es: [
      'El catálogo activo reúne ocho referencias: PadBot X3 y PadBot X2 (recepción), Cruzr (humanoide y Open API), PadBot P2 (comunicación y recepción), PadBot W2 (gabinete PIN/QR), PadBot W3s (bandejas), robot C3 (limpieza 3-en-1) y PadBot T2 (educación y acompañamiento).',
      'La comparación empieza por el edificio: recorridos, puertas, ascensores, superficies, puntos de carga y el responsable de operación. La integración multiplanta usa puntos de espera y abordaje de ascensor (módulo IoT E-Box o API Cloud) y puntos de control de acceso.',
      'Otras arquitecturas —limpieza industrial pesada, desinfección UV-C o logística cerrada— se estudian como ingeniería bajo proyecto y no se publican como SKUs nuevos. La garantía es la del fabricante, con soporte electromecánico local de I-ME.',
    ],
    body_en: [
      'The active catalog has eight references: PadBot X3 and PadBot X2 (reception), Cruzr (humanoid and Open API), PadBot P2 (communication and reception), PadBot W2 (PIN/QR cabinet), PadBot W3s (trays), the C3 robot (3-in-1 cleaning) and PadBot T2 (education and companionship).',
      'Comparison starts with the building: routes, doors, elevators, floors, charge points and the operating owner. Multi-floor integration uses elevator waiting and boarding points (E-Box IoT module or cloud API) and access-control points.',
      'Other architectures — heavy industrial cleaning, UV-C disinfection or closed logistics — are studied as project engineering and are not published as new SKUs. Warranty is the manufacturer’s, with local electromechanical support from I-ME.',
    ],
    faq: [
      {
        q_es: '¿I-ME es un distribuidor de robots de servicio en Colombia?',
        a_es: 'Sí. Publica ocho robots de recepción, comunicación, logística, limpieza y educación, y acompaña la ingeniería de integración en la sede. El alcance se confirma en la propuesta.',
        q_en: 'Is I-ME a service-robot distributor in Colombia?',
        a_en: 'Yes. It publishes eight reception, communication, logistics, cleaning and education robots, and supports on-site integration engineering. Scope is confirmed in the proposal.',
      },
      {
        q_es: '¿Puede integrarse con ascensores o torniquetes?',
        a_es: 'En los modelos cuyo manual lo describe, sí: puntos de espera y abordaje de ascensor con módulo IoT E-Box o API Cloud, y control de acceso para puertas y torniquetes. Se valida en el plano de la sede.',
        q_en: 'Can it integrate with elevators or turnstiles?',
        a_en: 'On models whose manual describes it, yes: elevator waiting and boarding points via the E-Box IoT module or a cloud API, and access control for doors and turnstiles. It is validated on the site drawing.',
      },
      {
        q_es: '¿La navegación exige obra civil o cinta magnética?',
        a_es: 'Los manuales de esta línea describen mapas SLAM con LiDAR, sin reflectores ni balizas magnéticas. Sensores de ultrasonido, anticaída y parachoques cubren vidrio, escaleras y contacto.',
        q_en: 'Does navigation require civil works or magnetic tape?',
        a_en: 'Manuals for this line describe SLAM maps with LiDAR, without reflectors or magnetic beacons. Ultrasound, cliff sensors and bumpers cover glass, stairs and contact.',
      },
      {
        q_es: faqDemo('es').q,
        a_es: faqDemo('es').a,
        q_en: faqDemo('en').q,
        a_en: faqDemo('en').a,
      },
    ],
    relatedSlugs: [
      'padbot-x3-robot-recepcion-ref-padbot-x3-padbot',
      'padbot-x2-robot-servicio-interactivo-ref-padbot-x2-padbot',
      'padbot-p2-robot-comunicacion-ref-padbot-p2-padbot',
      'padbot-w2-robot-delivery-institucional-ref-padbot-w2-padbot',
      'padbot-w3s-robot-delivery-alimentos-ref-padbot-w3s-padbot',
      'padbot-t2-robot-educativo-social-ref-padbot-t2-padbot',
      'c3-robot-limpieza-autonoma-ref-c3-cleaning-robot',
      'cruzr-robot-comercial-inteligente-ref-cruzr-ahuman-future-ahuman-future',
    ],
  },
  {
    slug: 'radiologia',
    name_es: 'Imagenología y radiología',
    name_en: 'Medical imaging and radiology',
    title_es: 'Equipos de imagenología y rayos X en Colombia | I-ME',
    title_en: 'Imaging equipment and X-ray systems in Colombia | I-ME',
    description_es:
      'Catálogo de imagenología en Colombia: rayos X, arco en C, mamografía y detector. La compra por modalidad está en los hubs. Precio bajo cotización.',
    description_en:
      'Imaging catalog in Colombia: X-ray, C-arm, mammography and detector. Buying pages live on the modality hubs. Price on quotation.',
    intro_es:
      'Esta página es el catálogo de la familia. Para comprar por modalidad use rayos X digital, arco en C o mamografía: cada hub enlaza las fichas activas. El precio va bajo cotización.',
    intro_en:
      'This page is the family catalog. To buy by modality, use digital X-ray, C-arm or mammography: each hub links the active sheets. The price is on quotation.',
    body_es: [
      'I-ME acompaña la selección de tipología — sistemas DR de techo, piso o móvil, detectores planos, mamografía y arco en C — según el servicio y el flujo previsto.',
      'Antes de cotizar se revisan condiciones de sala, requerimientos de instalación, integración y documentación aplicable para cada referencia. La validación regulatoria se confirma por equipo.',
      'Para renovaciones o aperturas de servicio, se puede estructurar una lista de equipos alrededor de prioridades operativas y del alcance definido por la institución.',
    ],
    body_en: [
      'I-ME supports modality selection—ceiling, floor and mobile DR systems, flat-panel detectors, mammography and C-arms—by service and expected workflow.',
      'Before quoting, we review room conditions, installation requirements, integration and applicable documentation for each SKU. Regulatory validation is confirmed per device.',
      'For renewals or new services, equipment lists can be structured around operational priorities and the institution-defined scope.',
    ],
    faq: [
      {
        q_es: '¿Sistema DR móvil, de piso o de techo?',
        a_es: 'Cada tipología responde a un flujo y una infraestructura distintos. Revisamos volumen, movilidad requerida y condiciones de la sala antes de proponer referencias.',
        q_en: 'Mobile, floor-mounted or ceiling-mounted DR?',
        a_en: 'Each modality fits a different workflow and infrastructure. We review volume, mobility needs and room conditions before proposing SKUs.',
      },
      {
        q_es: '¿La documentación regulatoria está disponible?',
        a_es: 'La documentación aplicable se valida para la referencia cotizada; no se generaliza entre equipos.',
        q_en: 'Is regulatory documentation available?',
        a_en: 'Applicable documentation is validated for the quoted SKU; it is not generalized across devices.',
      },
    ],
    relatedSlugs: [
      'mamografo-digital-dm166-series-ref-dm166-angell',
      'detector-plano-inalambrico-ref-tcq-iii-angell',
      'sistema-de-rayos-x-dr-montado-en-techo-ref-dr-ceiling-angell',
      'sistema-radiografico-3d-wr-3d-angell-technology-ref-wr-3d-angell',
    ],
  },
  {
    slug: 'monitores',
    name_es: 'Monitores de signos vitales',
    name_en: 'Patient monitors',
    title_es: 'Monitores de signos vitales y multiparámetro en Colombia | I-ME',
    title_en: 'Vital signs and multiparameter monitors in Colombia | I-ME',
    description_es:
      'Monitor de signos vitales y multiparámetro en Colombia: Biolight S12 y M12, modular PM-200M y transporte. Precio bajo cotización. Soporte I-ME.',
    description_en:
      'Vital signs and multiparameter monitors in Colombia: Biolight S12 and M12, modular PM-200M and transport. Price on quotation. I-ME support.',
    intro_es:
      'Elegir un monitor no es solo “pantalla grande”. En UCI, urgencias o transporte el criterio cambia: parámetros base, modularidad, alarma usable y cómo se integra a la estación central.',
    intro_en:
      'Choosing a monitor is not just “a bigger screen”. ICU, ER or transport change the brief: core parameters, modularity, usable alarms and how it joins a central station.',
    body_es: [
      'En Colombia, las instituciones suelen pedir monitores multiparamétricos con ECG, SpO₂ y NIBP como mínimo, y opciones de capnografía o presión invasiva según el servicio. I-ME ayuda a mapear el uso previsto antes de cotizar referencias.',
      'También importa el flujo operativo: ¿quién responde alarmas?, ¿hay central multicama?, ¿se necesita transporte inter-área sin perder trazo? Esas preguntas evitan comprar potencia que no se usa o quedar cortos en criticidad.',
      'Los monitores de paciente Biolight S12 y M12 están a la venta, con precio bajo cotización. También está el Advanced PM-2000A PRO. La documentación y el soporte se confirman por referencia.',
    ],
    body_en: [
      'Colombian hospitals often need multiparameter monitors with ECG, SpO₂ and NIBP as a baseline, plus capnography or invasive pressure by service. I-ME maps intended use before quoting SKUs.',
      'Operations matter too: who owns alarms, whether a multi-bed central exists, and whether transport must keep the trace. That prevents overbuying or under-specifying critical care.',
      'Biolight S12 and M12 patient monitors are for sale, with price on request. The Advanced PM-2000A PRO is also published. Documentation and support are confirmed per reference.',
    ],
    faq: [
      {
        q_es: '¿Qué diferencia un monitor básico de uno de UCI?',
        a_es: 'La criticidad del servicio: parámetros expandibles, alarmas, autonomía y capacidad de central. Lo básico cubre observación; UCI suele exigir más modularidad y continuidad.',
        q_en: 'What separates a basic monitor from an ICU monitor?',
        a_en: 'Service criticality: expandable parameters, alarms, autonomy and central-station readiness. Basic units fit observation; ICU usually needs modularity and continuity.',
      },
      {
        q_es: '¿I-ME instala y capacita?',
        a_es: 'Sí, el alcance de instalación y capacitación se acuerda en la cotización según sede y cantidad de puntos.',
        q_en: 'Does I-ME install and train?',
        a_en: 'Yes — installation and training scope are agreed in the quote by site and number of points.',
      },
      {
        q_es: '¿Tienen el monitor Biolight S12 y el M12?',
        a_es: 'Sí. El S12 y el M12 están en el catálogo activo, con precio bajo cotización. Otros monitores Biolight retirados no se publican.',
        q_en: 'Do you carry the Biolight S12 and M12 monitors?',
        a_en: 'Yes. The S12 and the M12 are in the active catalog, with price on request. Other withdrawn Biolight monitors are not published.',
      },
    ],
    relatedSlugs: [
      'monitor-de-paciente-ref-s12-biolight',
      'monitor-de-paciente-ref-m12-biolight',
      'monitor-de-paciente-ref-pm-2000a-pro-advanced',
      'monitor-modular-ref-pm-2000m-advanced',
    ],
  },
  {
    slug: 'cardiologia',
    name_es: 'Cardiología',
    name_en: 'Cardiology',
    title_es: 'Equipos de cardiología hospitalaria | ECG y más | I-ME',
    title_en: 'Hospital cardiology equipment | ECG and more | I-ME',
    description_es:
      'Cardiología para hospitales y clínicas en Colombia: electrocardiógrafos y flujo diagnóstico. Asesoría I-ME sin inventar indicaciones clínicas.',
    description_en:
      'Cardiology for hospitals and clinics in Colombia: electrocardiographs and diagnostic flow. I-ME advisory without inventing clinical claims.',
    intro_es:
      'En cardiología ambulatoria y hospitalaria el cuello de botella suele ser el flujo: derivaciones, portabilidad, informe y quién interpreta — no solo el “ECG más barato”.',
    intro_en:
      'In outpatient and hospital cardiology the bottleneck is usually workflow: leads, portability, reporting and who interprets — not only the cheapest ECG.',
    body_es: [
      'Las instituciones preguntan por 3, 6 o 12 derivaciones, impresión/archivo digital y facilidad de uso en consulta o urgencias. I-ME orienta según volumen de pacientes y perfil del servicio.',
      'Cuando el proyecto incluye desfibrilación o monitoreo continuo, se separa tipología (diagnóstico vs reanimación) para no mezclar compras.',
      'Cotizamos con soporte y opciones de financiamiento institucional cuando aplica.',
    ],
    body_en: [
      'Sites ask about 3/6/12 leads, print or digital archive, and ease of use in clinic or ER. I-ME orients by patient volume and service profile.',
      'When defibrillation or continuous monitoring is in scope, we separate diagnostic vs resuscitation typologies so purchases stay coherent.',
      'Quotes include support and institutional financing options when applicable.',
    ],
    faq: [
      {
        q_es: '¿ECG de 12 derivaciones para consulta externa?',
        a_es: 'Es el estándar más pedido en diagnóstico. Confirmamos software, impresión y flujo de historia clínica en la visita técnica.',
        q_en: 'Is a 12-lead ECG right for outpatient clinic?',
        a_en: 'It is the most requested diagnostic baseline. We confirm software, printing and EMR workflow in the technical visit.',
      },
    ],
    relatedSlugs: [
      'electrocardiografo-12-derivaciones-digital',
      'electrocardiografo-ref-ecg-3-plus-advanced',
      'desfibrilador-bifasico-con-monitor',
    ],
  },
  {
    slug: 'cardiologia-reanimacion',
    name_es: 'Cardiología y reanimación',
    name_en: 'Cardiology and resuscitation',
    title_es: 'Cardiología y reanimación hospitalaria | I-ME',
    title_en: 'Hospital cardiology and resuscitation equipment | I-ME',
    description_es:
      'Electrocardiógrafos, Holter y reanimación para hospitales en Colombia. El desfibrilador bifásico se cotiza en su guía.',
    description_en:
      'Electrocardiographs, Holter and resuscitation equipment for hospitals in Colombia. The biphasic defibrillator is quoted on its guide.',
    intro_es:
      'Un desfibrilador no se elige por brochure: se define por protocolo de código, quién lo opera y dónde vive el equipo (urgencias, UCI, quirófano, ambulancia).',
    intro_en:
      'A defibrillator is not chosen from a brochure: it follows code protocol, who operates it and where it lives (ER, ICU, OR, ambulance).',
    body_es: [
      'Pedimos aclarar uso previsto (DEA vs manual/monitor), capacitación y plan de mantenimiento. Documentación regulatoria se valida por referencia — sin inventar registros.',
      'I-ME cubre cotización, puesta en marcha acordada y soporte para instituciones en todo el país.',
    ],
    body_en: [
      'We clarify intended use (AED vs manual/monitor), training and maintenance plan. Regulatory docs are validated per SKU — never invented.',
      'I-ME covers quoting, agreed commissioning and support for institutions nationwide.',
    ],
    faq: [
      {
        q_es: '¿Necesito desfibrilador con monitor?',
        a_es: 'Depende del servicio: urgencias y UCI suelen requerir monitoreo; otros puntos pueden priorizar DEA. Lo definimos con biomédica y jefatura clínica.',
        q_en: 'Do I need a defibrillator with monitor?',
        a_en: 'It depends on the service: ER/ICU often need monitoring; other points may prioritize AED. We define it with biomed and clinical leads.',
      },
    ],
    relatedSlugs: ['desfibrilador-bifasico-con-monitor'],
  },
  {
    slug: 'sala-cirugia',
    name_es: 'Sala de cirugía',
    name_en: 'Operating room',
    title_es: 'Equipos de sala de cirugía hospitalaria | I-ME',
    title_en: 'Hospital operating room equipment | I-ME',
    description_es:
      'Mesas quirúrgicas, iluminación y flujo de quirófano para hospitales en Colombia. Asesoría I-ME orientada a carga quirúrgica real.',
    description_en:
      'Surgical tables, lighting and OR flow for hospitals in Colombia. I-ME advisory driven by real surgical load.',
    intro_es:
      'Quirófano se dimensiona por especialidades, tiempos de cambio y ergonomía — no por “paquete completo” genérico.',
    intro_en:
      'OR sizing follows specialties, turnover time and ergonomics — not a generic “full package”.',
    body_es: [
      'Mesas eléctricas/hidráulicas, radiolúcidas u ortopédicas responden a preguntas distintas. I-ME separa tipologías antes de cotizar referencias.',
      'También alineamos lámparas, aspiración y mobiliario perioperatorio cuando el proyecto es de sala completa.',
    ],
    body_en: [
      'Electric/hydraulic, radiolucent or orthopedic tables answer different questions. I-ME separates typologies before quoting SKUs.',
      'We also align lights, suction and perioperative furniture when the project is a full room.',
    ],
    faq: [
      {
        q_es: '¿Mesa ortopédica o multipropósito?',
        a_es: 'Depende del mix quirúrgico. Si hay traumatología frecuente, la radiolúcida/ortopédica suele priorizarse; si no, multipropósito puede bastar.',
        q_en: 'Orthopedic or multipurpose table?',
        a_en: 'It depends on case mix. Frequent trauma often prioritizes radiolucent/orthopedic; otherwise multipurpose may suffice.',
      },
    ],
    relatedSlugs: [
      'mesa-quirurgica-electrica-ref-a100-4-saikang',
      'mesa-quirurgica-motorizada-multiposicion',
    ],
  },
  {
    slug: 'neonatologia',
    name_es: 'Neonatología',
    name_en: 'Neonatology',
    title_es: 'Equipos de neonatología hospitalaria | I-ME',
    title_en: 'Hospital neonatology equipment | I-ME',
    description_es:
      'Incubadoras, servocunas y soporte neonatal para hospitales en Colombia. Orientación I-ME según nivel de cuidado.',
    description_en:
      'Incubators, warmers and neonatal support for hospitals in Colombia. I-ME guidance by care level.',
    intro_es:
      'Neonatología exige tipología clara: incubadora cerrada, abierta/servocuna, fototerapia o CPAP — según nivel y protocolo institucional.',
    intro_en:
      'Neonatology needs clear typology: closed incubator, open warmer, phototherapy or CPAP — by care level and protocol.',
    body_es: [
      'Ayudamos a biomédica y pediatría a traducir el nivel de cuidado en una lista corta de tipologías, evitando mezclar consumibles con equipos capitales sin plan de soporte.',
    ],
    body_en: [
      'We help biomed and pediatrics translate care level into a short typology list, avoiding mixing consumables with capital equipment without a support plan.',
    ],
    faq: [
      {
        q_es: '¿Incubadora abierta o cerrada?',
        a_es: 'Depende del nivel neonatal y del procedimiento. Lo definimos con el servicio clínico; no hay una sola respuesta “correcta” de catálogo.',
        q_en: 'Open or closed incubator?',
        a_en: 'It depends on neonatal level and procedures. We define it with the clinical service; there is no single catalog “right answer”.',
      },
    ],
    relatedSlugs: [],
  },
  {
    slug: 'ultrasonido',
    name_es: 'Equipos de ultrasonido y ecógrafos en Colombia',
    name_en: 'Ultrasound equipment and scanners in Colombia',
    title_es: 'Ecógrafos Colombia: equipos de ultrasonido hospitalario | I-ME',
    title_en: 'Hospital ultrasound equipment and scanners in Colombia | I-ME',
    description_es:
      'Equipos de ultrasonido y ecógrafos en Colombia para hospitales y clínicas. Compare las referencias del catálogo I-ME y solicite cotización por modelo.',
    description_en:
      'Ultrasound equipment and scanners for hospitals and clinics in Colombia. Compare I-ME catalog references and request a quote by model.',
    intro_es:
      'Equipos de ultrasonido y ecógrafos en Colombia se cotizan por referencia: el catálogo reúne los sistemas DUS y los ecógrafos portátiles publicados. El precio, la sonda y la documentación se confirman en cada ficha, no en un texto genérico.',
    intro_en:
      'Ultrasound equipment in Colombia is quoted by reference: the catalog lists the published DUS systems and portable scanners. Price, probe and documentation are confirmed on each sheet, not in a generic paragraph.',
    body_es: [
      'En el catálogo activo están DUS-3000, DUS-5000, DUS-5000 Plus, DUS-6000 y DUS-7000, el ecógrafo Color Doppler diagnóstico vascular, el ecógrafo portátil con WiFi y DICOM y el ultrasonido point-of-care pocket.',
      'Separar ecógrafo de consulta y equipo point-of-care evita mezclar fichas. Lo que cada modelo hace está en su página.',
    ],
    body_en: [
      'The active catalog includes DUS-3000, DUS-5000, DUS-5000 Plus, DUS-6000 and DUS-7000, the color Doppler vascular scanner, the portable WiFi DICOM scanner and the pocket point-of-care ultrasound.',
      'Separating a clinic scanner from a point-of-care unit avoids mixing sheets. What each model does stays on its page.',
    ],
    faq: [
      {
        q_es: '¿Necesito DICOM sí o sí?',
        a_es: 'Si el hospital exige PACS/HIS, sí. En consulta pequeña puede bastar archivo local; lo confirmamos con sistemas.',
        q_en: 'Is DICOM mandatory?',
        a_en: 'If the hospital requires PACS/HIS, yes. A small clinic may store locally; we confirm with IT.',
      },
    ],
    relatedSlugs: [
      'sistema-de-ultrasonido-ref-dus-5000-advanced',
      'sistema-de-ultrasonido-ref-dus-7000-advanced',
      'ecografo-color-doppler-diagnostico-vascular',
      'ecografo-portatil-con-wifi-y-dicom',
    ],
  },
  {
    slug: 'soluciones-iv',
    name_es: 'Bombas de infusión',
    name_en: 'Infusion pumps',
    title_es: 'Bomba de infusión hospitalaria | I-ME',
    title_en: 'Hospital infusion pumps | I-ME',
    description_es:
      'Bombas de infusión y de jeringa para UCI y hospitalización en Colombia. I-ME orienta el parque antes de cotizar.',
    description_en:
      'Infusion and syringe pumps for ICU and wards in Colombia. I-ME matches the fleet before a quote.',
    intro_es:
      'Una bomba de infusión se elige por el servicio — UCI, hospitalización o pediatría —, la biblioteca de fármacos y quién la programa en el turno.',
    intro_en:
      'An infusion pump is chosen for the service — ICU, ward or pediatrics —, the drug library and who programs it each shift.',
    body_es: [
      'Volumétricas vs jeringa no son intercambiables. I-ME ayuda a mezclar parque según UCI, pediatría y hospitalización general.',
    ],
    body_en: [
      'Volumetric vs syringe pumps are not interchangeable. I-ME helps mix the fleet for ICU, pediatrics and general wards.',
    ],
    faq: [
      {
        q_es: '¿Cuántas bombas por cama UCI?',
        a_es: 'Varía por protocolo. Partimos del mapa de terapias concurrentes del servicio, no de un ratio genérico de internet.',
        q_en: 'How many pumps per ICU bed?',
        a_en: 'It varies by protocol. We start from concurrent therapies in the service — not a generic internet ratio.',
      },
    ],
    relatedSlugs: [
      'bomba-de-infusion-ref-ip-200-advanced',
      'bomba-de-infusion-ref-sk-em211-saikang',
      'bomba-de-jeringa-precision-microdosis',
    ],
  },
  {
    slug: 'anestesia',
    name_es: 'Anestesia',
    name_en: 'Anesthesia',
    title_es: 'Máquinas de anestesia hospitalaria | I-ME',
    title_en: 'Hospital anesthesia machines | I-ME',
    description_es:
      'Anestesia y ventilación de quirófano para hospitales en Colombia. Asesoría I-ME según carga quirúrgica.',
    description_en:
      'OR anesthesia and ventilation for hospitals in Colombia. I-ME advisory by surgical load.',
    intro_es:
      'Una máquina de anestesia se elige por quirófanos activos, tipo de cirugía y soporte de gases — no solo por pantalla.',
    intro_en:
      'An anesthesia machine follows active ORs, surgery mix and gas utilities — not only the display.',
    body_es: [
      'Cuando el proyecto incluye ventilación crítica aparte, separamos tipologías (quirófano vs UCI) para no subespecificar.',
    ],
    body_en: [
      'When critical ventilation is separate, we split OR vs ICU typologies to avoid under-specifying.',
    ],
    faq: [
      {
        q_es: '¿Anestesia con ventilador integrado?',
        a_es: 'Es lo habitual en quirófano moderno. Validamos utilidades (O₂, aire, vacío) con ingeniería biomédica del sitio.',
        q_en: 'Anesthesia with integrated ventilator?',
        a_en: 'Common in modern ORs. We validate utilities (O₂, air, vacuum) with on-site biomed engineering.',
      },
    ],
    relatedSlugs: [
      'maquina-de-anestesia-con-ventilador',
      'maquina-de-anestesia-ref-am-6000-plus-advanced',
    ],
  },
  {
    slug: 'ventiladores',
    name_es: 'Ventiladores',
    name_en: 'Ventilators',
    title_es: 'Ventiladores mecánicos hospitalarios | I-ME',
    title_en: 'Hospital mechanical ventilators | I-ME',
    description_es:
      'Ventilación mecánica para UCI adulto/pediátrica en Colombia. Orientación I-ME por tipología y soporte.',
    description_en:
      'Mechanical ventilation for adult/pediatric ICU in Colombia. I-ME guidance by typology and support.',
    intro_es:
      'Ventilador UCI no es el mismo brief que quirófano o transporte. Definimos tipología con el servicio de cuidados intensivos.',
    intro_en:
      'ICU ventilators are not the same brief as OR or transport. We define typology with the critical-care service.',
    body_es: [
      'Adulto/pediátrico, modos y monitoreo asociados se cotizan tras aclarar población y protocolos — sin promesas clínicas inventadas.',
    ],
    body_en: [
      'Adult/pediatric scope, modes and related monitoring are quoted after clarifying population and protocols — no invented clinical claims.',
    ],
    faq: [
      {
        q_es: '¿Un ventilador sirve para adulto y pediátrico?',
        a_es: 'Algunas referencias sí; otras no. Lo confirmamos por ficha técnica real del equipo cotizado.',
        q_en: 'Can one ventilator cover adult and pediatric?',
        a_en: 'Some SKUs can; others cannot. We confirm from the real datasheet of the quoted unit.',
      },
    ],
    relatedSlugs: ['ventilador-mecanico-uci-adulto-pediatrico'],
  },
  {
    slug: 'terapia-de-infusion',
    name_es: 'Bombas de infusión',
    name_en: 'Infusion pumps',
    title_es: 'Bomba de infusión | página canónica en soluciones IV | I-ME',
    title_en: 'Infusion pumps | canonical family page | I-ME',
    description_es:
      'Esta URL repite la familia de bombas de infusión. La página canónica es /es/familias/soluciones-iv/.',
    description_en:
      'This URL repeats the infusion pump family. The canonical page is /en/families/soluciones-iv/.',
    intro_es:
      'Las bombas de infusión están en la familia canónica. Esta página no se indexa.',
    intro_en:
      'Infusion pumps live on the canonical family page. This page is not indexed.',
    body_es: [
      'Revisamos estandarización de parque para reducir errores de programación y facilitar mantenimiento.',
    ],
    body_en: ['We review fleet standardization to reduce programming errors and ease maintenance.'],
    faq: [
      {
        q_es: '¿Puedo mezclar marcas de bombas?',
        a_es: 'Sí, pero complica capacitación y repuestos. Preferimos un plan de estandarización por servicio.',
        q_en: 'Can I mix pump brands?',
        a_en: 'Yes, but training and spare parts get harder. We prefer a standardization plan by service.',
      },
    ],
    relatedSlugs: [
      'bomba-de-infusion-ref-sk-em211-saikang',
      'bomba-de-infusion-ref-sk-em215-saikang',
    ],
  },
];

export function listFamiliaSeoSlugs(): string[] {
  return FAMILIA_SEO.map(f => f.slug);
}

export function getFamiliaSeo(slug: string): FamiliaSeoContent | undefined {
  return FAMILIA_SEO.find(f => f.slug === slug);
}

export function familiaDisplayName(content: FamiliaSeoContent, locale: Locale): string {
  return locale === 'en' ? content.name_en : content.name_es;
}

/** Guías de decisión institucional. No son indicaciones clínicas ni fichas de producto. */
export interface FamiliaGuide {
  criteria_es: string[];
  criteria_en: string[];
}

const GUIAS_FAMILIA: Record<string, FamiliaGuide> = {
  'actividades-vida-diaria': {
    criteria_es: [
      'Identificar actividad, entorno, medidas del usuario y nivel de asistencia requerido.',
      'Validar dimensiones, ajustes, materiales, limpieza y capacidad de carga por referencia.',
      'Probar ergonomía y seguridad con el equipo asistencial antes de estandarizar.',
    ],
    criteria_en: [
      'Identify activity, environment, user measurements and required assistance level.',
      'Validate dimensions, adjustments, materials, cleaning and load capacity per SKU.',
      'Test ergonomics and safety with the care team before standardizing.',
    ],
  },
  'diagnostico-clinico-basico': {
    criteria_es: [
      'Definir parámetros, población, frecuencia de uso y necesidad de portabilidad.',
      'Comparar rango, resolución, accesorios, limpieza y requisitos de calibración documentados.',
      'Planear recepción, capacitación, control metrológico y reposición de accesorios.',
    ],
    criteria_en: [
      'Define parameters, population, use frequency and portability needs.',
      'Compare documented range, resolution, accessories, cleaning and calibration requirements.',
      'Plan acceptance, training, metrology control and accessory replacement.',
    ],
  },
  'emergencias-traslado-inmovilizacion': {
    criteria_es: [
      'Mapear escenarios de rescate, rutas, vehículos, espacios y número de operadores.',
      'Validar dimensiones, carga, plegado, sujeción, limpieza y accesorios compatibles.',
      'Incluir inspección periódica, entrenamiento y disponibilidad de repuestos en el protocolo.',
    ],
    criteria_en: [
      'Map rescue scenarios, routes, vehicles, spaces and number of operators.',
      'Validate dimensions, load, folding, restraints, cleaning and compatible accessories.',
      'Include periodic inspection, training and spare-part availability in protocol.',
    ],
  },
  'esterilizacion-control-infecciones': {
    criteria_es: [
      'Definir carga, materiales, ciclos, capacidad diaria y flujo limpio-sucio institucional.',
      'Confirmar utilidades, instalación, monitoreo, trazabilidad y consumibles por referencia.',
      'Acordar calificación, capacitación, mantenimiento y controles de proceso aplicables.',
    ],
    criteria_en: [
      'Define load, materials, cycles, daily capacity and institutional clean-dirty flow.',
      'Confirm utilities, installation, monitoring, traceability and consumables per SKU.',
      'Agree on qualification, training, maintenance and applicable process controls.',
    ],
  },
  'insumos-accesorios': {
    criteria_es: [
      'Vincular cada insumo o accesorio con equipo, referencia y uso institucional previsto.',
      'Verificar compatibilidad, presentación, almacenamiento, vida útil y documentación oficial.',
      'Definir consumo, inventario de seguridad, rotación y trazabilidad antes de comprar.',
    ],
    criteria_en: [
      'Link every supply or accessory to equipment, SKU and intended institutional use.',
      'Verify compatibility, packaging, storage, shelf life and official documentation.',
      'Define consumption, safety stock, rotation and traceability before purchasing.',
    ],
  },
  mobiliario: {
    criteria_es: [
      'Levantar espacio, circulación, usuarios, carga y flujo de limpieza de cada área.',
      'Comparar dimensiones, materiales, ajustes, ruedas, frenos y accesorios por referencia.',
      'Revisar montaje, recepción, repuestos y mantenimiento para el ciclo de vida esperado.',
    ],
    criteria_en: [
      'Survey space, circulation, users, load and cleaning flow in each area.',
      'Compare dimensions, materials, adjustments, casters, brakes and accessories per SKU.',
      'Review assembly, acceptance, spare parts and maintenance for expected lifecycle.',
    ],
  },
  'movilidad-rehabilitacion': {
    criteria_es: [
      'Definir objetivo funcional, entorno, medidas del usuario y nivel de apoyo profesional.',
      'Validar ajuste, estabilidad, capacidad, maniobrabilidad y accesorios según referencia.',
      'Incluir prueba, capacitación, seguimiento y mantenimiento en el proceso de entrega.',
    ],
    criteria_en: [
      'Define functional goal, environment, user measurements and professional support level.',
      'Validate adjustment, stability, capacity, maneuverability and accessories per SKU.',
      'Include trial, training, follow-up and maintenance in delivery process.',
    ],
  },
  'ortopedia-confort': {
    criteria_es: [
      'Precisar zona corporal, medidas, entorno de uso y objetivo definido por el profesional tratante.',
      'Comparar talla, ajuste, materiales, cuidado y contraindicaciones documentadas por fabricante.',
      'Verificar adaptación, instrucciones de uso y criterios institucionales de seguimiento.',
    ],
    criteria_en: [
      'Specify body area, measurements, use environment and treating professional’s goal.',
      'Compare size, fit, materials, care and manufacturer-documented contraindications.',
      'Verify fitting, use instructions and institutional follow-up criteria.',
    ],
  },
  'terapia-respiratoria-soporte-vital': {
    criteria_es: [
      'Separar oxigenoterapia, aerosolterapia, aspiración y soporte respiratorio por flujo clínico.',
      'Confirmar fuente, interfaces, consumibles, alarmas, limpieza y compatibilidad por referencia.',
      'Coordinar capacitación, recepción técnica, mantenimiento y contingencia con biomédica.',
    ],
    criteria_en: [
      'Separate oxygen, aerosol, suction and respiratory-support workflows.',
      'Confirm source, interfaces, consumables, alarms, cleaning and compatibility per SKU.',
      'Coordinate training, technical acceptance, maintenance and contingency with biomed.',
    ],
  },
  robots: {
    criteria_es: [
      'Definir tarea, recorrido, usuarios y responsable operativo antes de comparar modelos.',
      'Levantar puertas, ascensores, pendientes, superficies, red y puntos de carga del entorno real.',
      'Validar navegación, integración, autonomía, accesorios, soporte y puesta en marcha por referencia.',
    ],
    criteria_en: [
      'Define task, route, users and operating owner before comparing models.',
      'Survey doors, elevators, slopes, surfaces, network and charging points in the real environment.',
      'Validate navigation, integration, runtime, accessories, support and commissioning per model.',
    ],
  },
  radiologia: {
    criteria_es: [
      'Definir estudios, volumen esperado y continuidad requerida antes de comparar modalidades.',
      'Validar sala, energía, blindaje, conectividad e integración con el flujo de imágenes.',
      'Solicitar por referencia el alcance de instalación, aceptación, capacitación y mantenimiento.',
    ],
    criteria_en: [
      'Define studies, expected volume and required continuity before comparing modalities.',
      'Validate room, power, shielding, connectivity and image-workflow integration.',
      'Request installation, acceptance, training and maintenance scope per SKU.',
    ],
  },
  monitores: {
    criteria_es: [
      'Separar observación, transporte, urgencias y UCI: no tienen el mismo flujo ni criticidad.',
      'Acordar parámetros, alarmas, accesorios, centralización e interoperabilidad que realmente usará el servicio.',
      'Planear capacitación, pruebas de aceptación y mantenimiento con ingeniería biomédica.',
    ],
    criteria_en: [
      'Separate observation, transport, ER and ICU: they do not share the same workflow or criticality.',
      'Agree on parameters, alarms, accessories, centralization and interoperability the service will actually use.',
      'Plan training, acceptance testing and maintenance with biomedical engineering.',
    ],
  },
  'cardiologia-reanimacion': {
    criteria_es: [
      'Definir ubicación, responsable operativo y protocolo institucional aplicable.',
      'Diferenciar equipos de diagnóstico, monitoreo y reanimación para comparar propuestas equivalentes.',
      'Revisar accesorios, consumibles, capacitación, mantenimiento y trazabilidad documental por referencia.',
    ],
    criteria_en: [
      'Define location, operating owner and applicable institutional protocol.',
      'Separate diagnostic, monitoring and resuscitation equipment to compare equivalent proposals.',
      'Review accessories, consumables, training, maintenance and documentation traceability per SKU.',
    ],
  },
  cardiologia: {
    criteria_es: [
      'Partir del flujo de atención, volumen y necesidad de registro o archivo de datos.',
      'Confirmar compatibilidad operativa con los procesos y sistemas existentes de la institución.',
      'Comparar alcance de capacitación, accesorios, mantenimiento y documentación por referencia.',
    ],
    criteria_en: [
      'Start from care workflow, volume and record or data-archive needs.',
      'Confirm operational compatibility with the institution’s existing processes and systems.',
      'Compare training, accessories, maintenance and documentation scope per SKU.',
    ],
  },
  'sala-cirugia': {
    criteria_es: [
      'Mapear especialidades, turnos, ergonomía y circulación del quirófano antes de armar el paquete.',
      'Validar dimensiones, cargas, utilidades y compatibilidad entre mesa, iluminación y accesorios.',
      'Acordar instalación, recepción técnica, capacitación y plan de mantenimiento desde la cotización.',
    ],
    criteria_en: [
      'Map specialties, shifts, ergonomics and OR circulation before assembling a package.',
      'Validate dimensions, loads, utilities and compatibility among table, lighting and accessories.',
      'Agree on installation, technical acceptance, training and maintenance plan in the quotation.',
    ],
  },
  neonatologia: {
    criteria_es: [
      'Definir nivel de cuidado, capacidad instalada y flujo entre áreas antes de seleccionar tipologías.',
      'Revisar espacio, alimentación eléctrica, accesorios, consumibles y limpieza según ficha del fabricante.',
      'Coordinar capacitación, recepción técnica y mantenimiento con pediatría y biomédica.',
    ],
    criteria_en: [
      'Define level of care, installed capacity and flow between areas before selecting typologies.',
      'Review space, power, accessories, consumables and cleaning according to manufacturer documentation.',
      'Coordinate training, technical acceptance and maintenance with pediatrics and biomed.',
    ],
  },
  anestesia: {
    criteria_es: [
      'Dimensionar por quirófanos activos, especialidades, utilidades y plan de continuidad operativa.',
      'Separar requerimientos de anestesia de los de ventilación crítica para no mezclar alcances.',
      'Validar instalación, pruebas de aceptación, accesorios y mantenimiento por referencia.',
    ],
    criteria_en: [
      'Size by active operating rooms, specialties, utilities and continuity plan.',
      'Separate anesthesia requirements from critical ventilation requirements to avoid mixing scopes.',
      'Validate installation, acceptance tests, accessories and maintenance per SKU.',
    ],
  },
  ventiladores: {
    criteria_es: [
      'Definir entorno de uso, población atendida y flujo de traslado con el equipo clínico y biomédico.',
      'Confirmar infraestructura, accesorios, consumibles, alarmas y conectividad según referencia.',
      'Establecer capacitación, pruebas de recepción, mantenimiento y soporte antes de la compra.',
    ],
    criteria_en: [
      'Define use setting, population served and transport workflow with clinical and biomed teams.',
      'Confirm infrastructure, accessories, consumables, alarms and connectivity per SKU.',
      'Set training, receiving tests, maintenance and support before purchase.',
    ],
  },
  ultrasonido: {
    criteria_es: [
      'Partir de aplicaciones autorizadas, volumen, portabilidad y flujo de archivo que requiere el servicio.',
      'Comparar transductores, conectividad, espacio y accesorios únicamente contra fichas oficiales.',
      'Acordar capacitación, aceptación técnica y mantenimiento por referencia.',
    ],
    criteria_en: [
      'Start from authorized applications, volume, portability and archive workflow required by the service.',
      'Compare transducers, connectivity, space and accessories only against official datasheets.',
      'Agree on training, technical acceptance and maintenance per SKU.',
    ],
  },
  'soluciones-iv': {
    criteria_es: [
      'Mapear terapias, camas y flujo de programación con enfermería y biomédica.',
      'Revisar compatibilidad de accesorios y consumibles por referencia, sin asumir equivalencias.',
      'Incluir capacitación, mantenimiento y trazabilidad de activos en el plan de compra.',
    ],
    criteria_en: [
      'Map therapies, beds and programming workflow with nursing and biomed.',
      'Review accessory and consumable compatibility per SKU; do not assume equivalence.',
      'Include training, maintenance and asset traceability in the purchase plan.',
    ],
  },
  'terapia-de-infusion': {
    criteria_es: [
      'Definir terapias concurrentes, servicios y estandarización deseada antes de seleccionar equipos.',
      'Validar consumibles compatibles, disponibilidad operativa, capacitación y mantenimiento por referencia.',
      'Documentar recepción, inventario y plan de soporte desde el inicio.',
    ],
    criteria_en: [
      'Define concurrent therapies, services and desired standardization before selecting equipment.',
      'Validate compatible consumables, operational availability, training and maintenance per SKU.',
      'Document acceptance, inventory and support plan from the start.',
    ],
  },
};

export function getFamiliaGuide(slug: string, locale: Locale): string[] {
  const guide = GUIAS_FAMILIA[slug];
  if (guide) return locale === 'en' ? guide.criteria_en : guide.criteria_es;
  return locale === 'en'
    ? [
        'Define the institutional need and operating environment.',
        'Validate manufacturer documentation and applicable requirements per SKU.',
        'Agree on acceptance, training, maintenance and support before purchase.',
      ]
    : [
        'Definir necesidad institucional y entorno de operación.',
        'Validar documentación del fabricante y requisitos aplicables por referencia.',
        'Acordar aceptación, capacitación, mantenimiento y soporte antes de comprar.',
      ];
}

/** GSC-driven quick links on family hub pages (high-click PDPs / campaign landings). */
export interface FamiliaHubLink {
  href_es: string;
  href_en: string;
  label_es: string;
  label_en: string;
  /** Comienzo de la etiqueta que basta en móvil. */
  corto_es?: string;
  corto_en?: string;
}

const FAMILIA_HUB_LINKS: Record<string, FamiliaHubLink[]> = {
  robots: [
    {
      href_es: '/es/conocimiento/robots-en-colombia/',
      href_en: '/en/knowledge/robots-in-colombia/',
      label_es: 'Guía: robots en Colombia',
      label_en: 'Guide: robots in Colombia',
    },
    {
      href_es: '/es/conocimiento/robot-recepcion-o-entrega-que-revisar/',
      href_en: '/en/knowledge/robot-recepcion-o-entrega-que-revisar/',
      label_es: 'Qué revisar antes de comprar un robot de recepción o entrega',
      label_en: 'What to check before buying a reception or delivery robot',
    },
    {
      href_es:
        '/es/distribuidores-de-robots-e-ingenieria-robotica-en-colombia-y-latinoamerica/',
      href_en:
        '/en/robot-distributors-and-robotics-engineering-in-colombia-and-latin-america/',
      label_es: 'Distribuidores de robots e ingeniería robótica en Colombia y Latinoamérica',
      label_en: 'Robot distributors and robotics engineering in Colombia and Latin America',
      corto_es: 'Distribuidores de robots',
      corto_en: 'Robot distributors',
    },
    {
      href_es: '/es/robotica-rehabilitacion/comunicacion-videollamada/',
      href_en: '/en/robotics-rehabilitation/communication-video-calling/',
      label_es: 'Comunicación y recepción en instalaciones',
      label_en: 'On-site communication and reception',
    },
  ],
  'movilidad-rehabilitacion': [
    {
      href_es: '/es/caminadores-para-adultos/',
      href_en: '/en/adult-walkers/',
      label_es: 'Guía de caminadores para adultos',
      label_en: 'Adult walkers guide',
    },
    {
      href_es: '/es/conocimiento/caminadores-para-adultos-guia-compra-colombia/',
      href_en: '/en/knowledge/caminadores-para-adultos-guia-compra-colombia/',
      label_es: 'Artículo: cómo elegir caminador',
      label_en: 'Article: how to choose a walker',
    },
    {
      href_es: '/es/sillas-de-ruedas/',
      href_en: '/en/wheelchairs/',
      label_es: 'Sillas de ruedas con precio',
      label_en: 'Wheelchairs with a published price',
    },
    {
      href_es: '/es/bastones/',
      href_en: '/en/canes/',
      label_es: 'Bastones con precio',
      label_en: 'Walking canes with a published price',
    },
    {
      href_es: '/es/tensiometros-digitales/',
      href_en: '/en/digital-blood-pressure-monitors/',
      label_es: 'Tensiómetros digitales',
      label_en: 'Digital blood pressure monitors',
    },
  ],
  mobiliario: [
    {
      href_es: '/es/conocimiento/como-elegir-cama-hospitalaria-electrica/',
      href_en: '/en/knowledge/como-elegir-cama-hospitalaria-electrica/',
      label_es: 'Cómo elegir una cama hospitalaria eléctrica',
      label_en: 'How to choose an electric hospital bed',
    },
    {
      href_es: '/es/conocimiento/cama-manual-electrica-o-uci/',
      href_en: '/en/knowledge/cama-manual-electrica-o-uci/',
      label_es: 'Cama manual, de 3 funciones o de UCI',
      label_en: 'Manual, 3-function or ICU bed',
    },
    {
      href_es: '/es/camas-hospitalarias/',
      href_en: '/en/hospital-beds/',
      label_es: 'Comparar camas eléctricas: carga, medidas y altura',
      label_en: 'Compare electric beds: load, size and height',
    },
    {
      href_es: '/es/productos/cama-electrica-3-funciones-ref-kpc-bd02/',
      href_en: '/en/products/cama-electrica-3-funciones-ref-kpc-bd02/',
      label_es: 'Cama eléctrica 3 funciones KPC-BD02',
      label_en: '3-function electric bed KPC-BD02',
    },
    {
      href_es: '/es/productos/cama-hospitalaria-electrica-ref-b-1000-pro-advanced/',
      href_en: '/en/products/cama-hospitalaria-electrica-ref-b-1000-pro-advanced/',
      label_es: 'Cama hospitalaria eléctrica B-1000 Pro',
      label_en: 'Electric hospital bed B-1000 Pro',
    },
    {
      href_es: '/es/productos/cama-hospitalaria-electrica-ref-v6k-saikang/',
      href_en: '/en/products/cama-hospitalaria-electrica-ref-v6k-saikang/',
      label_es: 'Cama hospitalaria eléctrica V6K',
      label_en: 'Electric hospital bed V6K',
    },
    {
      href_es: '/es/familias/emergencias-traslado-inmovilizacion/',
      href_en: '/en/families/emergencias-traslado-inmovilizacion/',
      label_es: 'Familia de camillas y traslado',
      label_en: 'Stretchers and transfer family',
    },
    {
      href_es: '/es/camillas-medicas/',
      href_en: '/en/medical-stretchers/',
      label_es: 'Guía de camillas médicas',
      label_en: 'Medical stretchers guide',
    },
    {
      href_es: '/es/familias/neonatologia/',
      href_en: '/en/families/neonatologia/',
      label_es: 'Familia de neonatología',
      label_en: 'Neonatology family',
    },
  ],
  monitores: [
    {
      href_es: '/es/repuestos-equipos-biomedicos/',
      href_en: '/es/repuestos-equipos-biomedicos/',
      label_es: 'Repuestos de equipos biomédicos',
      label_en: 'Biomedical equipment spare parts',
    },
    {
      href_es: '/es/productos/monitor-de-paciente-ref-s12-biolight/',
      href_en: '/en/products/monitor-de-paciente-ref-s12-biolight/',
      label_es: 'Monitor Biolight S12',
      label_en: 'Biolight S12 patient monitor',
    },
    {
      href_es: '/es/productos/monitor-de-paciente-ref-m12-biolight/',
      href_en: '/en/products/monitor-de-paciente-ref-m12-biolight/',
      label_es: 'Monitor Biolight M12',
      label_en: 'Biolight M12 patient monitor',
    },
    {
      href_es: '/es/dotacion-monitoreo-uci/',
      href_en: '/en/icu-monitoring-projects/',
      label_es: 'Proyectos de monitoreo para UCI',
      label_en: 'ICU monitoring projects',
    },
    {
      href_es: '/es/monitores-biolight-uci/',
      href_en: '/en/biolight-icu-monitors/',
      label_es: 'Monitores Biolight S12 y M12 para UCI',
      label_en: 'Biolight S12 and M12 ICU monitors',
    },
    {
      href_es: '/es/conocimiento/monitor-signos-vitales-por-servicio/',
      href_en: '/en/knowledge/monitor-signos-vitales-por-servicio/',
      label_es: 'Monitor de signos vitales por servicio',
      label_en: 'Vital signs monitor by service',
    },
    {
      href_es: '/es/conocimiento/guia-monitores-multiparametricos-hospitalarios-colombia/',
      href_en: '/en/knowledge/guia-monitores-multiparametricos-hospitalarios-colombia/',
      label_es: 'Guía de monitores multiparamétricos hospitalarios',
      label_en: 'Hospital multiparameter monitor guide',
    },
    {
      href_es: '/es/familias/cardiologia/',
      href_en: '/en/families/cardiologia/',
      label_es: 'Familia de cardiología',
      label_en: 'Cardiology family',
    },
    {
      href_es: '/es/familias/ventiladores/',
      href_en: '/en/families/ventiladores/',
      label_es: 'Familia de ventiladores',
      label_en: 'Ventilator family',
    },
    {
      href_es: '/es/conocimiento/central-monitoreo-multicama-o-monitores-independientes/',
      href_en: '/en/knowledge/central-monitoreo-multicama-o-monitores-independientes/',
      label_es: 'Central de monitoreo o monitores de cabecera',
      label_en: 'Central station or bedside monitors',
    },
  ],
  'sala-cirugia': [
    {
      href_es: '/es/lampara-cialitica/',
      href_en: '/en/surgical-light/',
      label_es: 'Lámpara cielítica para quirófano',
      label_en: 'Surgical light for the operating room',
    },
    {
      href_es: '/es/productos/lampara-cielitica-ref-led-x36-ilumitec/',
      href_en: '/en/products/lampara-cielitica-ref-led-x36-ilumitec/',
      label_es: 'Lámpara cielítica LED-X36',
      label_en: 'LED-X36 surgical light',
    },
  ],
  'esterilizacion-control-infecciones': [
    {
      href_es: '/es/esterilizacion/',
      href_en: '/en/sterilization/',
      label_es: 'Equipos de esterilización',
      label_en: 'Sterilization equipment',
    },
    {
      href_es: '/es/esterilizacion/autoclaves-hospitalarios/',
      href_en: '/en/sterilization/autoclaves-hospitalarios/',
      label_es: 'Autoclaves hospitalarios',
      label_en: 'Hospital autoclaves',
    },
    {
      href_es: '/es/conocimiento/guia-autoclave-central-esterilizacion-colombia/',
      href_en: '/en/knowledge/guia-autoclave-central-esterilizacion-colombia/',
      label_es: 'Guía: autoclave y central de esterilización',
      label_en: 'Guide: autoclave and sterile processing',
    },
    {
      href_es: '/es/conocimiento/dimensionar-autoclave-central-esterilizacion/',
      href_en: '/en/knowledge/dimensionar-autoclave-central-esterilizacion/',
      label_es: 'Cómo dimensionar el autoclave según la carga',
      label_en: 'How to size the autoclave from the load',
    },
  ],
  ultrasonido: [
    {
      href_es: '/es/imagenologia/',
      href_en: '/en/imaging/',
      label_es: 'Equipos de imagenología',
      label_en: 'Imaging equipment',
    },
    {
      href_es: '/es/ciudades/medellin/',
      href_en: '/en/cities/medellin/',
      label_es: 'Ecógrafos para Medellín',
      label_en: 'Ultrasound for Medellín',
    },
    {
      href_es: '/es/ecografos-portatiles/',
      href_en: '/en/portable-ultrasound/',
      label_es: 'Ecógrafos portátiles: modelos y precio',
      label_en: 'Portable ultrasound: models and price',
    },
  ],
  radiologia: [
    {
      href_es: '/es/imagenologia/',
      href_en: '/en/imaging/',
      label_es: 'Equipos de imagenología',
      label_en: 'Imaging equipment',
    },
    {
      href_es: '/es/imagenologia/rayos-x-digital/',
      href_en: '/en/imaging/rayos-x-digital/',
      label_es: 'Rayos X digital DR',
      label_en: 'Digital DR X-ray',
    },
    {
      href_es: '/es/imagenologia/arco-en-c/',
      href_en: '/en/imaging/arco-en-c/',
      label_es: 'Arco en C',
      label_en: 'C-arm',
    },
    {
      href_es: '/es/imagenologia/mamografia-digital/',
      href_en: '/en/imaging/mamografia-digital/',
      label_es: 'Mamografía digital',
      label_en: 'Digital mammography',
    },
    {
      href_es: '/es/conocimiento/sala-rayos-x-licencia-colombia/',
      href_en: '/en/knowledge/sala-rayos-x-licencia-colombia/',
      label_es: 'Licencia y documentos de una sala de rayos X',
      label_en: 'License and documents for an X-ray room',
    },
    {
      href_es: '/es/productos/mamografo-digital-dm166-series-ref-dm166-angell/',
      href_en: '/en/products/mamografo-digital-dm166-series-ref-dm166-angell/',
      label_es: 'Mamógrafo digital DM166',
      label_en: 'DM166 digital mammography',
    },
    {
      href_es: '/es/productos/mamografo-digital-dm156-series-angell-technology-ref-dm156-angell/',
      href_en: '/en/products/mamografo-digital-dm156-series-angell-technology-ref-dm156-angell/',
      label_es: 'Mamógrafo digital DM156',
      label_en: 'DM156 digital mammography',
    },
  ],
  ventiladores: [
    {
      href_es: '/es/ventiladores-mecanicos-uci/',
      href_en: '/en/mechanical-ventilators-icu/',
      label_es: 'Guía ventiladores UCI',
      label_en: 'ICU ventilators guide',
    },
    {
      href_es: '/es/productos/ventilador-mecanico-uci-adulto-pediatrico/',
      href_en: '/en/products/ventilador-mecanico-uci-adulto-pediatrico/',
      label_es: 'Ventilador mecánico UCI adulto y pediátrico',
      label_en: 'Adult and pediatric ICU mechanical ventilator',
    },
  ],
  'cardiologia-reanimacion': [
    {
      href_es: '/es/desfibriladores-hospitalarios/',
      href_en: '/en/hospital-defibrillators/',
      label_es: 'Guía desfibriladores hospitalarios',
      label_en: 'Hospital defibrillators guide',
    },
    {
      href_es: '/es/productos/desfibrilador-bifasico-con-monitor/',
      href_en: '/en/products/desfibrilador-bifasico-con-monitor/',
      label_es: 'Desfibrilador bifásico con monitor',
      label_en: 'Biphasic defibrillator with monitor',
    },
  ],
  cardiologia: [
    {
      href_es: '/es/desfibriladores-hospitalarios/',
      href_en: '/en/hospital-defibrillators/',
      label_es: 'Desfibriladores hospitalarios',
      label_en: 'Hospital defibrillators',
    },
    {
      href_es: '/es/conocimiento/holter-vs-ecg/',
      href_en: '/en/knowledge/holter-vs-ecg/',
      label_es: 'Holter y ECG de 12 derivaciones',
      label_en: 'Holter and 12-lead ECG',
    },
    {
      href_es: '/es/conocimiento/desfibrilador-bifasico-que-incluye/',
      href_en: '/en/knowledge/desfibrilador-bifasico-que-incluye/',
      label_es: 'Qué incluye el desfibrilador bifásico',
      label_en: 'What the biphasic defibrillator includes',
    },
    {
      href_es: '/es/electrocardiografos/',
      href_en: '/en/ecg-machines/',
      label_es: 'Electrocardiógrafos: modelos y precio',
      label_en: 'ECG machines: models and price',
    },
    {
      href_es: '/es/conocimiento/dea-o-desfibrilador-con-monitor/',
      href_en: '/en/knowledge/aed-or-defibrillator-with-monitor/',
      label_es: 'DEA o desfibrilador con monitor',
      label_en: 'AED or defibrillator with monitor',
    },
  ],
  'terapia-respiratoria-soporte-vital': [
    {
      href_es: '/es/ventiladores-mecanicos-uci/',
      href_en: '/en/mechanical-ventilators-icu/',
      label_es: 'Ventilador mecánico UCI',
      label_en: 'ICU mechanical ventilator',
    },
  ],
  'emergencias-traslado-inmovilizacion': [
    {
      href_es: '/es/camillas-medicas/',
      href_en: '/en/medical-stretchers/',
      label_es: 'Guía de camillas médicas',
      label_en: 'Medical stretchers guide',
    },
  ],
  'diagnostico-clinico-basico': [
    {
      href_es: '/es/conocimiento/como-elegir-tensiometro-digital/',
      href_en: '/en/knowledge/como-elegir-tensiometro-digital/',
      label_es: 'Cómo elegir tensiómetro digital',
      label_en: 'How to choose a digital blood pressure monitor',
    },
    {
      href_es: '/es/conocimiento/analizador-hematologico-para-laboratorio/',
      href_en: '/en/knowledge/analizador-hematologico-para-laboratorio/',
      label_es: 'Analizador hematológico para laboratorio',
      label_en: 'Hematology analyzer for the laboratory',
    },
    {
      href_es: '/es/tensiometros-digitales/',
      href_en: '/en/digital-blood-pressure-monitors/',
      label_es: 'Tensiómetros digitales con precio',
      label_en: 'Digital blood pressure monitors with price',
    },
  ],
  anestesia: [
    {
      href_es: '/es/repuestos-equipos-biomedicos/',
      href_en: '/es/repuestos-equipos-biomedicos/',
      label_es: 'Repuestos de equipos biomédicos',
      label_en: 'Biomedical equipment spare parts',
    },
  ],
  'insumos-accesorios': [
    {
      href_es: '/es/repuestos-equipos-biomedicos/',
      href_en: '/es/repuestos-equipos-biomedicos/',
      label_es: 'Repuestos de equipos biomédicos',
      label_en: 'Biomedical equipment spare parts',
    },
  ],
};

export function getFamiliaHubLinks(
  slug: string,
  locale: Locale
): Array<{ href: string; label: string; corto?: string | undefined }> {
  const links = FAMILIA_HUB_LINKS[slug];
  if (!links?.length) return [];
  return links.map(link => ({
    href: locale === 'en' ? link.href_en : link.href_es,
    label: locale === 'en' ? link.label_en : link.label_es,
    corto: locale === 'en' ? link.corto_en : link.corto_es,
  }));
}
