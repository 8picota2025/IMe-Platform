/**
 * Copy de las landings comerciales INVIMA para fabricantes (7 idiomas).
 * Sin tarifas, plazos garantizados ni promesa de aprobación.
 * Las afirmaciones regulatorias están listadas en docs/invima-landings-validacion.md
 * y deben validarse antes de publicar.
 */
import type { InvimaLandingLocale } from '../i18n/invima-landings-rutas';

export interface InvimaLandingFaq {
  q: string;
  a: string;
}

export interface InvimaLandingFormLabels {
  legend: string;
  name: string;
  company: string;
  country: string;
  countryPlaceholder: string;
  email: string;
  phone: string;
  manufacturer: string;
  productType: string;
  productPlaceholder: string;
  skus: string;
  skusPlaceholder: string;
  requestType: string;
  select: string;
  timeline: string;
  timeline03: string;
  timeline412: string;
  timelineExplore: string;
  message: string;
  messagePlaceholder: string;
  consentBefore: string;
  privacy: string;
  consentAnd: string;
  habeas: string;
  consentAfter: string;
  whatsappFallback: string;
  aria: string;
}

export interface InvimaLandingCopy {
  title: string;
  description: string;
  h1: string;
  heroAlt: string;
  lead: string;
  primaryCta: string;
  whatsappCta: string;
  whatsappPrefill: string;
  trust: string[];
  audienceTitle: string;
  audience: { title: string; body: string }[];
  servicesTitle: string;
  servicesIntro: string;
  services: { title: string; body: string }[];
  processTitle: string;
  process: { title: string; body: string }[];
  chinaTitle: string;
  chinaBody: string;
  chinaPoints: string[];
  rolesTitle: string;
  rolesBody: string[];
  docsTitle: string;
  docsIntro: string;
  docs: string[];
  faqTitle: string;
  faqs: InvimaLandingFaq[];
  guidesTitle: string;
  guides: { title: string; href: string }[];
  formTitle: string;
  formIntro: string;
  closeTitle: string;
  closeBody: string;
  companyLine: string;
  langNavLabel: string;
  form: InvimaLandingFormLabels;
  projectOptions: { value: string; label: string }[];
}

const GUIDES_ES = [
  {
    title: 'Guías INVIMA: regulación y consulta',
    href: '/es/conocimiento/tema/invima-regulacion/',
  },
  {
    title: 'Registro sanitario INVIMA de equipos biomédicos',
    href: '/es/conocimiento/registro-sanitario-invima-equipos-biomedicos/',
  },
  {
    title: 'Checklist INVIMA para comprar equipos médicos',
    href: '/es/conocimiento/checklist-invima-compra-equipos-medicos/',
  },
  {
    title: 'Clasificación de riesgo de dispositivos médicos',
    href: '/es/conocimiento/clasificacion-riesgo-dispositivos-medicos/',
  },
  {
    title: 'Renovación y modificación del registro INVIMA',
    href: '/es/conocimiento/renovacion-modificacion-registro-invima/',
  },
];

const GUIDES_EN = [
  {
    title: 'INVIMA guides: rules and registration checks',
    href: '/en/knowledge/topic/invima-regulation/',
  },
  {
    title: 'INVIMA registration for biomedical equipment',
    href: '/en/knowledge/invima-registration-biomedical-equipment/',
  },
  {
    title: 'INVIMA checklist for buying medical equipment',
    href: '/en/knowledge/invima-checklist-buying-medical-equipment/',
  },
  {
    title: 'How medical devices are classified by risk in Colombia',
    href: '/en/medical-device-classification-colombia/',
  },
  {
    title: 'INVIMA registration validity, renewal and modification',
    href: '/en/knowledge/invima-registration-renewal-modification/',
  },
];

const ES: InvimaLandingCopy = {
  heroAlt:
    'Documentación técnica y equipos biomédicos preparados para el registro sanitario INVIMA',
  title: 'Registro sanitario INVIMA para fabricantes extranjeros',
  description:
    'Servicio de registro sanitario INVIMA para fabricantes que quieren vender dispositivos y equipos biomédicos en Colombia. Evaluación inicial de su producto.',
  h1: 'Registro sanitario INVIMA para fabricantes extranjeros de dispositivos médicos',
  lead: 'I-ME acompaña a fabricantes de China y de otros países que quieren vender dispositivos y equipos biomédicos en Colombia. El servicio cubre la evaluación del producto, el expediente, y las opciones de titular, importador y CCAA. La decisión corresponde a INVIMA.',
  primaryCta: 'Solicitar evaluación de mi producto',
  whatsappCta: 'WhatsApp +57 313 724 7353',
  whatsappPrefill:
    'Hola, soy fabricante y quiero evaluar el registro sanitario INVIMA de mi producto con I-ME.',
  trust: [
    'International Medical Enterprise IME S.A.S.',
    'NIT 901871720-1',
    'CR 43 A 1 50, Medellín',
    'Importador y distribuidor biomédico',
  ],
  audienceTitle: 'Para quién es este servicio',
  audience: [
    {
      title: 'Fabricante sin presencia en Colombia',
      body: 'Produce fuera del país y necesita una ruta clara para el registro, el titular y el importador antes de vender.',
    },
    {
      title: 'Fabricante que vende con un distribuidor',
      body: 'Ya llega al mercado a través de un tercero y quiere revisar quién figura como titular y cómo se organiza la importación.',
    },
    {
      title: 'Registro a nombre de un tercero',
      body: 'El registro existe, pero no está a nombre del fabricante. Revisamos las opciones de titularidad e importador según el caso.',
    },
    {
      title: 'Entrada a Colombia y conversación regional',
      body: 'Quiere usar Colombia como primer mercado. El registro colombiano aplica en Colombia; el alcance en otros países se confirma en la propuesta.',
    },
  ],
  servicesTitle: 'Qué hace I-ME',
  servicesIntro:
    'El alcance exacto se confirma después de ver el producto, las referencias y los documentos disponibles. No publicamos tarifas en esta página.',
  services: [
    {
      title: 'Titular del registro',
      body: 'Revisamos si el fabricante puede figurar como titular y qué actor local hace falta para el trámite.',
    },
    {
      title: 'Importador',
      body: 'Definimos el papel del importador y cómo se relaciona con el titular y con la entrada del equipo a Colombia.',
    },
    {
      title: 'CCAA',
      body: 'El CCAA es el certificado de capacidad de almacenamiento y acondicionamiento que expide INVIMA. Los establecimientos importadores y comercializadores de dispositivos médicos deben cumplir los requisitos de capacidad de almacenamiento y acondicionamiento.',
    },
    {
      title: 'Clasificación y ruta',
      body: 'La clase orienta la ruta: los dispositivos de clases I y IIa que no son de tecnología controlada requieren registro sanitario automático, y los de clases IIb y III que no son de tecnología controlada, registro sanitario con evaluación técnica. Los equipos biomédicos de tecnología controlada, incluidos los usados o repotenciados, requieren permiso de comercialización. La clase la declara el fabricante.',
    },
    {
      title: 'Expediente',
      body: 'Revisamos la documentación disponible, los faltantes y la preparación del expediente antes de radicar.',
    },
    {
      title: 'Renovación y modificaciones',
      body: 'Acompañamos renovaciones y modificaciones del registro cuando formen parte del alcance acordado.',
    },
    {
      title: 'Cambio de importador',
      body: 'Revisamos cómo añadir o cambiar importadores mediante una modificación, cuando el registro y la norma lo permitan.',
    },
  ],
  processTitle: 'Cómo trabajamos',
  process: [
    {
      title: 'Diagnóstico',
      body: 'Usted envía fabricante, país, tipo de producto, referencias y los certificados que ya tiene.',
    },
    {
      title: 'Clasificación y ruta',
      body: 'Revisamos la clase probable y la ruta de registro que corresponde evaluar. Es una orientación, no una decisión de INVIMA.',
    },
    {
      title: 'Revisión documental',
      body: 'Contrastamos CVL u otros certificados, autorización del fabricante, calidad, ficha técnica y etiquetas con lo que el caso exige.',
    },
    {
      title: 'Preparación y presentación',
      body: 'Preparamos el expediente y coordinamos titular, importador y radicación dentro del alcance de la propuesta.',
    },
    {
      title: 'Seguimiento',
      body: 'Acompañamos requerimientos o subsanaciones acordados. Los tiempos de la autoridad no los fija I-ME.',
    },
  ],
  chinaTitle: 'Si fabrica en China',
  chinaBody:
    'Muchos fabricantes chinos necesitan el registro INVIMA para vender en Colombia y no tienen equipo local. El punto de partida es el producto concreto, no una plantilla.',
  chinaPoints: [
    'Indique modelos, uso previsto y si ya tiene CE, FDA u otro certificado de venta.',
    'Los documentos oficiales expedidos en el extranjero, como el certificado de venta libre, deben estar apostillados o legalizados por vía consular, y si no están en castellano requieren traducción oficial.',
    'La atención es en inglés y español. Antes de recibir la documentación técnica, ofrecemos un acuerdo de confidencialidad (NDA). El expediente se presenta en el idioma que exija el trámite.',
    'El primer paso es la evaluación. El alcance, el esquema de titular e importador y la propuesta se confirman después.',
  ],
  rolesTitle: 'Titular, importador y CCAA',
  rolesBody: [
    'El titular es quien figura en el registro sanitario. El fabricante es quien produce el equipo. El importador es quien introduce el producto en Colombia. Esos papeles pueden coincidir o no, según el caso.',
    'Hay que definir desde el principio quién será el titular y quién el importador, porque eso cambia los documentos y la carta de autorización. I-ME puede actuar como importador y distribuidor y, si hace falta, como titular del registro. I-ME quiere ser un distribuidor más, no exclusivo, para que la marca del fabricante crezca todo lo posible en Colombia. I-ME no es dueño del registro de la marca.',
    'El CCAA es el certificado de capacidad de almacenamiento y acondicionamiento que expide INVIMA. Los establecimientos importadores y comercializadores de dispositivos médicos deben cumplir los requisitos de capacidad de almacenamiento y acondicionamiento. I-ME tiene CCAA (Certificado de Capacidad de Almacenamiento y Acondicionamiento). Si su esquema de importación tiene alguna particularidad, se revisa con el producto y con la norma vigente.',
  ],
  docsTitle: 'Documentos habituales',
  docsIntro:
    'Lista orientativa. No todos los productos piden lo mismo. La lista definitiva se confirma en la evaluación.',
  docs: [
    'El certificado de venta libre debe listar exactamente los modelos y el fabricante. Lo expide la autoridad competente del país de origen. Si el producto no se vende en el país de origen, el certificado de un país de referencia o el documento de la autoridad competente que admita la norma. Un certificado de exportación no reemplaza el certificado de venta libre.',
    'Autorización o poder del fabricante, cuando el titular no es el propio fabricante.',
    'Certificados de calidad del fabricante, si el caso los exige.',
    'Documentación técnica del producto y de su uso previsto.',
    'Etiquetas e instrucciones. La etiqueta del envase debe llevar en castellano la información mínima exigida, y el inserto, cuando lo haya, debe estar en castellano. En equipos importados, la etiqueta, el empaque o las instrucciones deben incluir además el nombre y la dirección del importador o del representante autorizado por el fabricante.',
  ],
  faqTitle: 'Preguntas frecuentes',
  faqs: [
    {
      q: '¿Puede un fabricante extranjero ser titular del registro sanitario?',
      a: 'Un fabricante extranjero puede figurar como titular en la práctica, aunque el decreto no lo dice de forma expresa. Para vender en Colombia necesita, además, que el fabricante autorice a quien importe o comercialice, que normalmente es un establecimiento en Colombia. I-ME revisa esa ruta en la evaluación.',
    },
    {
      q: '¿Necesito una empresa o un importador en Colombia?',
      a: 'Para importar y vender en Colombia suele hacer falta un importador habilitado. Si además hace falta una empresa local como titular o representante, se define en la evaluación. No hay un esquema único para todos los fabricantes.',
    },
    {
      q: '¿Qué es el CCAA y quién debe tenerlo?',
      a: 'El CCAA es el certificado de capacidad de almacenamiento y acondicionamiento que expide INVIMA. Los establecimientos importadores y comercializadores de dispositivos médicos deben cumplir los requisitos de capacidad de almacenamiento y acondicionamiento. I-ME tiene CCAA (Certificado de Capacidad de Almacenamiento y Acondicionamiento). Si su esquema de importación tiene alguna particularidad, se revisa con el producto y con la norma vigente.',
    },
    {
      q: '¿Qué documentos necesito y en qué idioma?',
      a: 'Lo habitual incluye certificado de venta libre, autorización del fabricante, evidencia técnica y datos del producto. El expediente se presenta en español. Si un documento oficial no está en castellano, requiere traducción oficial. La información técnica o científica puede presentarse en inglés con traducción oficial al castellano. La lista exacta se confirma por producto.',
    },
    {
      q: '¿Hay que apostillar los documentos?',
      a: 'Los documentos oficiales expedidos en el extranjero, como el certificado de venta libre, deben estar apostillados o legalizados por vía consular, y si no están en castellano requieren traducción oficial.',
    },
    {
      q: '¿Si ya tengo FDA o CE, necesito registro INVIMA?',
      a: 'FDA o CE pueden servir como evidencia, pero no sustituyen el registro INVIMA ni abren por sí solos una vía abreviada. Cada producto se evalúa con la norma colombiana vigente.',
    },
    {
      q: '¿Cómo se clasifica mi producto?',
      a: 'En Colombia los dispositivos se agrupan en clases I, IIa, IIb y III, según riesgo y reglas aplicables. La clase orienta la ruta: los dispositivos de clases I y IIa que no son de tecnología controlada requieren registro sanitario automático, y los de clases IIb y III que no son de tecnología controlada, registro sanitario con evaluación técnica. Los equipos biomédicos de tecnología controlada, incluidos los usados o repotenciados, requieren permiso de comercialización. La clase la declara el fabricante. «Automático» no significa que el expediente quede sin revisión posterior.',
    },
    {
      q: '¿Cuánto tarda el registro?',
      a: 'No hay un plazo único ni un plazo garantizado. Influyen la clase, la calidad del expediente y los requerimientos de la autoridad. El calendario orientativo de la propuesta describe la preparación del servicio de I-ME. No es la fecha en que INVIMA expide el registro.',
    },
    {
      q: '¿Cuánto cuesta?',
      a: 'En esta página no publicamos cifras. Las tasas oficiales de INVIMA son independientes del servicio de I-ME. El valor del acompañamiento se confirma en la propuesta, según producto, referencias y documentos.',
    },
    {
      q: '¿Cuánto dura el registro?',
      a: 'La FAQ de INVIMA indica una vigencia de 10 años para dispositivos médicos y equipos biomédicos, con base en el Decreto 4725 de 2005. Es un dato orientativo: se confirma con la norma vigente y con el acto concreto.',
    },
    {
      q: '¿Cómo se renueva o se modifica el registro?',
      a: 'La renovación y las modificaciones siguen las reglas vigentes y deben tramitarse con el registro en el estado que la norma exija. La antelación y los documentos se confirman en la propuesta. No publicamos un calendario fijo.',
    },
    {
      q: '¿Puedo cambiar de importador?',
      a: 'Los derechos de importación y la titularidad son cosas distintas: el fabricante puede autorizar varios importadores bajo el mismo registro. En muchos casos se pueden añadir o cambiar importadores mediante una modificación del registro. Hace falta revisar el acto vigente y los documentos del nuevo importador. I-ME evalúa ese cambio cuando forma parte del servicio.',
    },
    {
      q: '¿A nombre de quién expide INVIMA el registro?',
      a: 'INVIMA expide el registro a nombre del titular. Quien gestiona el trámite no se convierte en dueño del registro, y el registro de otro país no se traslada a Colombia.',
    },
    {
      q: '¿Varios modelos pueden ir en un solo registro?',
      a: 'Varios modelos pueden ir en un solo registro si comparten titular, fabricante, clase de riesgo, denominación genérica y uso previsto, y sus diferencias no afectan la seguridad (Decreto 4725 de 2005, art. 28, y Circular 500-1298-2013). Si no, cada modelo necesita su propio registro.',
    },
    {
      q: '¿I-ME garantiza la aprobación?',
      a: 'No. I-ME prepara y acompaña el trámite. La decisión corresponde a INVIMA. No prometemos aprobación, plazos ni un resultado regulatorio.',
    },
    {
      q: '¿I-ME también distribuye o vende mis equipos en Colombia?',
      a: 'I-ME es importador y distribuidor de equipos biomédicos. Quiere ser un distribuidor más, no exclusivo, para que la marca del fabricante crezca todo lo posible en Colombia. La distribución se evalúa aparte del registro y no lo sustituye. I-ME no es dueño del registro de la marca.',
    },
  ],
  guidesTitle: 'Guías informativas',
  guides: GUIDES_ES,
  formTitle: 'Solicite la evaluación de su producto',
  formIntro:
    'Indique empresa, país, fabricante, tipo de producto y referencias. Respondemos con el alcance posible y el siguiente paso. La propuesta confirma el servicio.',
  closeTitle: 'Hablemos de su producto',
  closeBody:
    'International Medical Enterprise IME S.A.S. · CR 43 A 1 50, Medellín · +57 313 724 7353 · info@i-me.com.co · NIT 901871720-1',
  companyLine: 'Sede en Medellín. Atención comercial por formulario, correo o WhatsApp.',
  langNavLabel: 'Idioma de esta página',
  form: {
    legend: 'Fabricante y producto',
    name: 'Nombre',
    company: 'Empresa',
    country: 'País',
    countryPlaceholder: 'Ej. China, Alemania, Japón…',
    email: 'Email corporativo',
    phone: 'Teléfono o WhatsApp',
    manufacturer: 'Fabricante / marca',
    productType: 'Tipo de producto',
    productPlaceholder: 'Ej. monitor de signos, autoclave…',
    skus: 'Referencias o modelos',
    skusPlaceholder: 'Ej. 3, 12, 40…',
    requestType: 'Tipo de solicitud',
    select: 'Selecciona…',
    timeline: 'Horizonte',
    timeline03: '0–3 meses',
    timeline412: '4–12 meses',
    timelineExplore: 'Exploración temprana',
    message: 'Mensaje',
    messagePlaceholder: 'Uso previsto, certificados CE, FDA o CVL, y lo que ya tenga listo…',
    consentBefore: 'Autorizo el contacto sobre esta evaluación regulatoria, conforme a la ',
    privacy: 'política de privacidad',
    consentAnd: ' y la ',
    habeas: 'autorización de habeas data',
    consentAfter: '.',
    whatsappFallback: 'Abrir WhatsApp',
    aria: 'Formulario de evaluación INVIMA',
  },
  projectOptions: [
    { value: 'evaluacion_producto', label: 'Evaluación de mi producto / ruta regulatoria' },
    { value: 'cotizar_acompanamiento', label: 'Cotizar acompañamiento INVIMA' },
    { value: 'esquema_importador', label: 'Definir titular / importador / CCAA' },
    { value: 'expediente', label: 'Revisión o preparación de expediente' },
  ],
};

const EN: InvimaLandingCopy = {
  heroAlt:
    'Technical documents and biomedical equipment prepared for INVIMA registration in Colombia',
  title: 'INVIMA Registration Service for Foreign Medical Device Manufacturers',
  description:
    'INVIMA sanitary registration support for manufacturers that want to sell medical devices and biomedical equipment in Colombia. Request a product assessment.',
  h1: 'INVIMA registration service for foreign medical device manufacturers',
  lead: 'I-ME works with manufacturers in China and other countries that want to sell medical devices and biomedical equipment in Colombia. The service covers product assessment, the dossier, and holder, importer and CCAA options. INVIMA makes the decision.',
  primaryCta: 'Request an assessment of my product',
  whatsappCta: 'WhatsApp +57 313 724 7353',
  whatsappPrefill:
    'Hello, I am a manufacturer and I want I-ME to assess INVIMA registration for my product.',
  trust: [
    'International Medical Enterprise IME S.A.S.',
    'NIT 901871720-1',
    'CR 43 A 1 50, Medellín',
    'Biomedical importer and distributor',
  ],
  audienceTitle: 'Who this service is for',
  audience: [
    {
      title: 'Manufacturer with no presence in Colombia',
      body: 'You manufacture outside Colombia and need a clear route for registration, the holder and the importer before you sell.',
    },
    {
      title: 'Manufacturer selling through a distributor',
      body: 'Your devices already reach the market through a third party, and you want to review who holds the registration and how import is set up.',
    },
    {
      title: 'Registration held by a third party',
      body: 'A registration exists, but not in the manufacturer’s name. We review holder and importer options for that case.',
    },
    {
      title: 'Colombia first, then a regional conversation',
      body: 'You want Colombia as the first market. A Colombian registration applies in Colombia. Scope in other countries is confirmed in the proposal.',
    },
  ],
  servicesTitle: 'What I-ME does',
  servicesIntro:
    'The exact scope is confirmed after we see the product, the models and the documents you already have. This page does not publish fees.',
  services: [
    {
      title: 'Registration holder',
      body: 'We review whether the manufacturer can be named as holder and which local party the filing needs.',
    },
    {
      title: 'Importer',
      body: 'We define the importer’s role and how it relates to the holder and to bringing the device into Colombia.',
    },
    {
      title: 'CCAA',
      body: 'The CCAA is the storage and conditioning capacity certificate issued by INVIMA. Establishments that import and market medical devices must meet the storage and conditioning capacity requirements.',
    },
    {
      title: 'Classification and route',
      body: 'The class indicates the route: class I and IIa devices that are not controlled technology require an automatic sanitary registration, and class IIb and III devices that are not controlled technology require a sanitary registration with technical evaluation. Controlled-technology biomedical equipment, including used or refurbished equipment, requires a marketing permit. The manufacturer declares the class.',
    },
    {
      title: 'Dossier',
      body: 'We review the documents you have, the gaps, and dossier preparation before filing.',
    },
    {
      title: 'Renewal and modifications',
      body: 'We support renewals and modifications when they are part of the agreed scope.',
    },
    {
      title: 'Change of importer',
      body: 'We review how importers can be added or changed through a modification, when the registration and the rules allow it.',
    },
  ],
  processTitle: 'How we work',
  process: [
    {
      title: 'Diagnosis',
      body: 'You send the manufacturer, country, product type, models and the certificates you already hold.',
    },
    {
      title: 'Classification and route',
      body: 'We review the likely class and the registration route to assess. This is guidance, not an INVIMA decision.',
    },
    {
      title: 'Document review',
      body: 'We compare the free sale certificate or other certificates, manufacturer authorization, quality evidence, technical file and labels with what the case requires.',
    },
    {
      title: 'Preparation and filing',
      body: 'We prepare the dossier and coordinate holder, importer and filing within the scope of the proposal.',
    },
    {
      title: 'Follow-up',
      body: 'We support agreed queries or corrections. I-ME does not set the authority’s timelines.',
    },
  ],
  chinaTitle: 'If you manufacture in China',
  chinaBody:
    'Many Chinese manufacturers need INVIMA registration to sell in Colombia and do not have a local team. The starting point is the specific product, not a template.',
  chinaPoints: [
    'Share models, intended use, and whether you already have CE, FDA or another sales certificate.',
    'Official documents issued abroad, such as the certificate of free sale, must be apostilled or consularized and legalized, and if they are not in Spanish they require an official translation.',
    'Support is in English and Spanish. Before we receive technical documentation, we offer a confidentiality agreement (NDA). The dossier is filed in the language the procedure requires.',
    'The first step is the assessment. Scope, holder and importer setup, and the proposal are confirmed afterwards.',
  ],
  rolesTitle: 'Holder, importer and CCAA',
  rolesBody: [
    'The holder is the party named on the sanitary registration. The manufacturer makes the device. The importer brings the product into Colombia. Those roles may or may not be the same party.',
    'The holder and the importer must be defined from the start, because that changes the documents and the authorization letter. I-ME can act as importer and distributor and, if needed, as holder of the registration. I-ME wants to be one more distributor, not an exclusive one, so the manufacturer’s brand can grow as much as possible in Colombia. I-ME is not the owner of the brand’s registration.',
    'The CCAA is the storage and conditioning capacity certificate issued by INVIMA. Establishments that import and market medical devices must meet the storage and conditioning capacity requirements. I-ME holds a CCAA (storage and conditioning capacity certificate). If your import setup has any particular feature, we review it against the product and the current rules.',
  ],
  docsTitle: 'Documents usually requested',
  docsIntro:
    'This list is indicative. Not every product needs the same file. The final list is confirmed in the assessment.',
  docs: [
    'The certificate of free sale must list exactly the models and the manufacturer. It is issued by the competent authority of the country of origin. If the product is not sold in the country of origin, a certificate from a reference country or the competent-authority document that the rules allow. An export certificate does not replace the certificate of free sale.',
    'Manufacturer authorization or power of attorney, when the holder is not the manufacturer.',
    'Manufacturer quality certificates, if the case requires them.',
    'Technical documentation and intended use.',
    'Labels and instructions. The container label must carry the required minimum information in Spanish, and the insert, where there is one, must be in Spanish. For imported devices, the label, packaging or instructions must also include the name and address of the importer or of the representative authorized by the manufacturer.',
  ],
  faqTitle: 'Frequently asked questions',
  faqs: [
    {
      q: 'Can a foreign manufacturer be the holder of the sanitary registration?',
      a: 'A foreign manufacturer can be named as holder in practice, although the decree does not state this expressly. To sell in Colombia, the manufacturer must also authorize whoever imports or markets the device, which is usually an establishment in Colombia. I-ME reviews that route in the assessment.',
    },
    {
      q: 'Do I need a company or an importer in Colombia?',
      a: 'Importing and selling in Colombia usually requires an authorized importer. Whether a local company is also needed as holder or representative is defined in the assessment. There is no single setup for every manufacturer.',
    },
    {
      q: 'What is the CCAA and who must hold it?',
      a: 'The CCAA is the storage and conditioning capacity certificate issued by INVIMA. Establishments that import and market medical devices must meet the storage and conditioning capacity requirements. I-ME holds a CCAA (storage and conditioning capacity certificate). If your import setup has any particular feature, we review it against the product and the current rules.',
    },
    {
      q: 'Which documents do I need, and in which language?',
      a: 'A typical file includes a certificate of free sale, manufacturer authorization, technical evidence and product data. The dossier is filed in Spanish. If an official document is not in Spanish, it requires an official translation. Technical or scientific information may be submitted in English with an official translation into Spanish. The exact list is confirmed per product.',
    },
    {
      q: 'Do documents need an apostille?',
      a: 'Official documents issued abroad, such as the certificate of free sale, must be apostilled or consularized and legalized, and if they are not in Spanish they require an official translation.',
    },
    {
      q: 'If I already have FDA or CE, do I still need INVIMA registration?',
      a: 'FDA or CE can serve as evidence, but they do not replace INVIMA registration and do not by themselves open an abbreviated route. Each product is assessed under current Colombian rules.',
    },
    {
      q: 'How is my product classified?',
      a: 'In Colombia, devices are grouped as class I, IIa, IIb or III, according to risk and the applicable rules. The class indicates the route: class I and IIa devices that are not controlled technology require an automatic sanitary registration, and class IIb and III devices that are not controlled technology require a sanitary registration with technical evaluation. Controlled-technology biomedical equipment, including used or refurbished equipment, requires a marketing permit. The manufacturer declares the class. “Automatic” does not mean the file is free of later review.',
    },
    {
      q: 'How long does registration take?',
      a: 'There is no single timeline and no guaranteed timeline. Class, dossier quality and authority queries all matter. The indicative calendar in the proposal describes preparation of the I-ME service. It is not the date on which INVIMA issues the registration.',
    },
    {
      q: 'How much does it cost?',
      a: 'This page does not publish figures. Official INVIMA fees are separate from the I-ME service. The support fee is confirmed in the proposal, based on the product, models and documents.',
    },
    {
      q: 'How long does the registration last?',
      a: 'INVIMA’s FAQ states a 10-year validity for medical devices and biomedical equipment, based on Decree 4725 of 2005. Treat this as indicative: it is confirmed against the current rule and the specific act.',
    },
    {
      q: 'How is the registration renewed or modified?',
      a: 'Renewal and modifications follow the current rules and must be filed while the registration is in the status those rules require. Timing and documents are confirmed in the proposal. We do not publish a fixed calendar.',
    },
    {
      q: 'Can I change importer?',
      a: 'Import rights and holder status are different things: the manufacturer can authorize several importers under the same registration. In many cases importers can be added or changed through a modification of the registration. The current act and the new importer’s documents need to be reviewed. I-ME assesses that change when it is part of the service.',
    },
    {
      q: 'In whose name does INVIMA issue the registration?',
      a: 'INVIMA issues the registration in the holder’s name. Whoever manages the filing does not become the owner of the registration, and a registration from another country is not transferred to Colombia.',
    },
    {
      q: 'Can several models go on one registration?',
      a: 'Several models can go on one registration if they share the holder, manufacturer, risk class, generic name and intended use, and their differences do not affect safety (Decree 4725 of 2005, art. 28, and Circular 500-1298-2013). Otherwise, each model needs its own registration.',
    },
    {
      q: 'Does I-ME guarantee approval?',
      a: 'No. I-ME prepares and supports the filing. INVIMA makes the decision. We do not promise approval, timelines or a regulatory outcome.',
    },
    {
      q: 'Does I-ME also distribute or sell my devices in Colombia?',
      a: 'I-ME is an importer and distributor of biomedical equipment. It wants to be one more distributor, not an exclusive one, so the manufacturer’s brand can grow as much as possible in Colombia. Distribution is assessed separately from registration and does not replace it. I-ME is not the owner of the brand’s registration.',
    },
  ],
  guidesTitle: 'Informational guides',
  guides: GUIDES_EN,
  formTitle: 'Request an assessment of your product',
  formIntro:
    'Share company, country, manufacturer, product type and models. We reply with the possible scope and the next step. The proposal confirms the service.',
  closeTitle: 'Tell us about your product',
  closeBody:
    'International Medical Enterprise IME S.A.S. · CR 43 A 1 50, Medellín · +57 313 724 7353 · info@i-me.com.co · NIT 901871720-1',
  companyLine: 'Office in Medellín. Commercial contact by form, email or WhatsApp.',
  langNavLabel: 'Language of this page',
  form: {
    legend: 'Manufacturer and product',
    name: 'Name',
    company: 'Company',
    country: 'Country',
    countryPlaceholder: 'e.g. China, Germany, Japan…',
    email: 'Corporate email',
    phone: 'Phone or WhatsApp',
    manufacturer: 'Manufacturer / brand',
    productType: 'Product type',
    productPlaceholder: 'e.g. patient monitor, autoclave…',
    skus: 'Models or references',
    skusPlaceholder: 'e.g. 3, 12, 40…',
    requestType: 'Request type',
    select: 'Select…',
    timeline: 'Timeline',
    timeline03: '0–3 months',
    timeline412: '4–12 months',
    timelineExplore: 'Early exploration',
    message: 'Message',
    messagePlaceholder:
      'Intended use, CE, FDA or free sale certificate, and what you already have…',
    consentBefore: 'I authorize contact about this regulatory assessment, under the ',
    privacy: 'privacy policy',
    consentAnd: ' and the ',
    habeas: 'habeas data authorization',
    consentAfter: '.',
    whatsappFallback: 'Open WhatsApp',
    aria: 'INVIMA manufacturer assessment form',
  },
  projectOptions: [
    { value: 'evaluacion_producto', label: 'Product assessment / regulatory route' },
    { value: 'cotizar_acompanamiento', label: 'Quote INVIMA support' },
    { value: 'esquema_importador', label: 'Define holder / importer / CCAA' },
    { value: 'expediente', label: 'Dossier review or preparation' },
  ],
};

export { ES as INVIMA_LANDING_ES, EN as INVIMA_LANDING_EN };

export function getInvimaLandingCopy(
  locale: Exclude<InvimaLandingLocale, 'zh'>
): InvimaLandingCopy {
  if (locale === 'es') return ES;
  if (locale === 'en') return EN;
  throw new Error(`La copia de ${locale} se carga desde invima-landing-copy-extra o asia`);
}
