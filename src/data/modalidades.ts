/**
 * Subpáginas de modalidad. Los slugs son los canónicos del catálogo
 * (las URLs cortas dr-mobile, dr-uc-arm y arco-en-c-alc-280-series redirigen).
 * Sin precios, INVIMA ni capacidades que no estén en la ficha.
 * Plasma, peróxido y lavadoras termodesinfectoras no se publican: el catálogo no tiene modelos activos.
 */
export interface GrupoModalidad {
  titulo_es: string;
  titulo_en: string;
  slugs: string[];
}

export interface EnlaceModalidad {
  href_es: string;
  href_en: string;
  label_es: string;
  label_en: string;
}

export interface SeccionModalidad {
  titulo_es: string;
  titulo_en: string;
  parrafos_es: string[];
  parrafos_en: string[];
}

export interface PaginaModalidad {
  slug: string;
  title_es: string;
  title_en: string;
  description_es: string;
  description_en: string;
  h1_es: string;
  h1_en: string;
  intro_es: string;
  intro_en: string;
  body_es: string[];
  body_en: string[];
  grupos: GrupoModalidad[];
  /** Tabla solo con capacidades que la ficha ya publica. */
  tablaCapacidad?: boolean;
  todo_es?: string;
  todo_en?: string;
  enlaces?: EnlaceModalidad[];
  faq?: Array<{ q_es: string; a_es: string; q_en: string; a_en: string }>;
  secciones?: SeccionModalidad[];
  ctaPrimario_es?: string;
  ctaPrimario_en?: string;
  notaCta_es?: string;
  notaCta_en?: string;
  mostrarGarantia?: boolean;
  mostrarGarantiaAnticipo?: boolean;
  mostrarPadbotImagen?: boolean;
  /** Slug cuya tabla de especificaciones se copia de la ficha, sin añadir datos. */
  tablaFichaSlug?: string;
}

const DR_FIJO: GrupoModalidad = {
  titulo_es: 'Rayos X digital DR fijos y de sala',
  titulo_en: 'Fixed and room digital DR X-ray',
  slugs: [
    'sistema-de-rayos-x-dr-montado-en-techo-ref-dr-ceiling-angell',
    'sistema-de-rayos-x-dr-montado-en-suelo-ref-dr-floor-angell',
    'rx-techo-dinamico-qomo',
    'rx-techo-dinamico-changfeng',
    'rx-piso-mtp',
    'sistema-dr-de-mesa-telecomandada-ref-dr-telecomand-angell',
    'dr-dinamico-ref-dtp573-angell',
    'telemando-digital-rf-ref-talent-ii-angell',
  ],
};

const DR_BRAZO: GrupoModalidad = {
  titulo_es: 'DR de brazo UC',
  titulo_en: 'UC-arm DR',
  slugs: ['dr-dinamico-de-brazo-ref-dr-uc-arm-angell', 'rx-multifuncional-uc-arm-ref-dtp580'],
};

const DR_MOVIL: GrupoModalidad = {
  titulo_es: 'Rayos X digital DR móviles',
  titulo_en: 'Mobile digital DR X-ray',
  slugs: ['sistema-de-rayos-x-dr-movil-ref-dr-mobile-angell', 'rx-movil-dinamico-lingxi'],
};

export const MODALIDADES_IMAGEN: PaginaModalidad[] = [
  {
    slug: 'rayos-x-digital',
    title_es: 'Rayos X digital y proyecto de sala en Colombia | I-ME',
    title_en: 'Digital X-ray and room project in Colombia | I-ME',
    description_es:
      'Rayos X digital DR de sala y móvil en Colombia. Proyecto llave en mano: equipo, instalación, capacitación y acompañamiento en la licencia. Bajo cotización.',
    description_en:
      'Room and mobile digital DR X-ray in Colombia. Turnkey project: equipment, installation, training and license support. Price on quotation.',
    h1_es: 'Rayos X digital: sala, equipo y licencia',
    h1_en: 'Digital X-ray: room, equipment and license',
    intro_es:
      'Un sistema de rayos X no se cierra con la ficha del tubo. La sala, la instalación y la licencia van en el mismo proyecto. Aquí están las referencias activas del catálogo, separadas por instalación. El precio de estos equipos va bajo cotización.',
    intro_en:
      'An X-ray system is not closed by the tube sheet alone. The room, the installation and the license belong in the same project. The active catalog references are here, split by how they are installed. These units are priced on quotation.',
    body_es: [
      'El grupo de equipos móviles reúne el DR móvil y el Lingxi. El de sala reúne techo, piso y mesa. dr-mobile y dr-uc-arm son alias que redirigen a la ficha canónica.',
    ],
    body_en: [
      'The mobile group lists the mobile DR and the Lingxi unit. The room group lists ceiling, floor and table systems. dr-mobile and dr-uc-arm redirect to the canonical sheet.',
    ],
    ctaPrimario_es: 'Solicite cotización de proyecto',
    ctaPrimario_en: 'Request a project quotation',
    notaCta_es: 'La visita técnica se agenda solo a solicitud.',
    notaCta_en: 'A technical site visit is scheduled only on request.',
    mostrarGarantia: true,
    mostrarGarantiaAnticipo: true,
    mostrarPadbotImagen: true,
    secciones: [
      {
        titulo_es: 'Qué cambia con la Resolución 1811 de 2025',
        titulo_en: 'What Resolution 1811 of 2025 changes',
        parrafos_es: [
          'La Resolución 1811 de 2025 del Ministerio de Salud y Protección Social, del 4 de septiembre de 2025, reglamenta el uso de equipos generadores de radiación ionizante, el control de calidad, las licencias y la prestación de servicios de protección radiológica. El texto oficial está en el PDF del Ministerio.',
          'El artículo 16 exige licencia de práctica médica ante la secretaría departamental o distrital de salud de la jurisdicción de la instalación, para equipos fijos, portátiles, móviles o unidades móviles. El artículo 17 clasifica el radiodiagnóstico de alta, media y baja complejidad en la categoría II. El artículo 20 pide, entre otros documentos, el cálculo de blindaje elaborado por quien tenga la licencia de protección radiológica y control de calidad, y el informe de control de calidad.',
          'El artículo 47 dispone que la resolución rige seis meses después de su publicación en el Diario Oficial y que, desde esa fecha, deroga la Resolución 482 de 2018. La página de radiaciones ionizantes del Ministerio anuncia la entrada en vigencia el 6 de marzo de 2026. La Superintendencia Nacional de Salud, en su compilación jurídica, registra la publicación en el Diario Oficial No. 53.234 del 5 de septiembre de 2025.',
          'Las licencias vigentes de categoría I o II se mantienen hasta su vencimiento, según el artículo 46. Las solicitudes nuevas o de renovación se adelantan con la 1811. I-ME no expide la licencia: acompaña el expediente del equipo y de la instalación. El detalle del trámite está en la guía de licencia, blindaje y documentos de la sala.',
        ],
        parrafos_en: [
          'Resolution 1811 of 2025 of the Ministry of Health, dated 4 September 2025, regulates ionizing-radiation equipment, quality control, licenses and radiological-protection services. The official text is the Ministry PDF.',
          'Article 16 requires a medical-practice license from the departmental or district health secretariat of the installation, for fixed, portable, mobile or mobile-unit equipment. Article 17 places high-, medium- and low-complexity radiodiagnosis in category II. Article 20 asks, among other documents, for a shielding calculation prepared by a holder of the radiological-protection and quality-control license, and for the quality-control report.',
          'Article 47 states that the resolution takes effect six months after publication in the Diario Oficial and, from that date, repeals Resolution 482 of 2018. The Ministry ionizing-radiation page announces entry into force on 6 March 2026. The Superintendencia Nacional de Salud legal compilation records publication in Diario Oficial No. 53.234 of 5 September 2025.',
          'Category I or II licenses already issued remain valid until they expire, under article 46. New or renewal applications follow Resolution 1811. I-ME does not issue the license: it supports the equipment and installation file. The procedure is set out in the room-license guide.',
        ],
      },
      {
        titulo_es: 'Qué incluye un proyecto llave en mano',
        titulo_en: 'What a turnkey project includes',
        parrafos_es: [
          'La cotización de proyecto cubre cuatro piezas, y cada una se deja por escrito: el equipo de la referencia elegida, la instalación en la sala o en el punto de uso, la capacitación del personal que operará el sistema, y el acompañamiento en la licencia. Ese acompañamiento reúne la documentación del equipo y el alcance de instalación que la secretaría pueda pedir. No sustituye al físico, al cálculo de blindaje ni al acto administrativo de la secretaría.',
          'La habilitación del servicio sigue el estándar de habilitación vigente. La licencia de radiación y la habilitación del prestador son trámites distintos. Confirme ambos con su área regulatoria antes de firmar la orden.',
        ],
        parrafos_en: [
          'The project quotation covers four items, each in writing: the chosen reference, installation in the room or at the point of use, training for the staff who will operate the system, and support during the license file. That support gathers the equipment documents and the installation scope the secretariat may ask for. It does not replace the physicist, the shielding calculation or the secretariat’s administrative act.',
          'Service habilitation still follows the habilitation standard in force. The radiation license and provider habilitation are different procedures. Confirm both with your regulatory team before signing the order.',
        ],
      },
    ],
    enlaces: [
      {
        href_es: '/es/imagenologia/',
        href_en: '/en/imaging/',
        label_es: 'Equipos de imagenología',
        label_en: 'Imaging equipment',
      },
      {
        href_es: '/es/conocimiento/sala-rayos-x-licencia-colombia/',
        href_en: '/en/knowledge/sala-rayos-x-licencia-colombia/',
        label_es: 'Licencia, blindaje y documentos de la sala',
        label_en: 'Room license, shielding and documents',
      },
      {
        href_es: '/es/productos/sistema-de-rayos-x-dr-movil-ref-dr-mobile-angell/',
        href_en: '/en/products/sistema-de-rayos-x-dr-movil-ref-dr-mobile-angell/',
        label_es: 'Sistema de rayos X DR móvil',
        label_en: 'Mobile DR X-ray system',
      },
    ],
    faq: [
      {
        q_es: '¿Qué diferencia un sistema de rayos X móvil de uno de sala?',
        a_es: 'El móvil se desplaza entre áreas. El de sala (piso, techo o mesa) se instala en un recinto. La licencia, el blindaje y la energía se confirman para el servicio, no se copian de una ficha a otra.',
        q_en: 'What separates a mobile X-ray system from a room system?',
        a_en: 'The mobile unit moves between areas. A room system (floor, ceiling or table) is installed in a suite. License, shielding and power are confirmed for the service, not copied from one sheet to another.',
      },
      {
        q_es: '¿Cómo se cotiza el DR móvil?',
        a_es: 'Bajo cotización, por referencia. La propuesta incluye la instalación y el soporte que el servicio pida.',
        q_en: 'How is the mobile DR quoted?',
        a_en: 'On quotation, by reference. The proposal includes the installation and support the service asks for.',
      },
      {
        q_es: '¿I-ME expide la licencia de la sala?',
        a_es: 'No. La licencia la expide la secretaría de salud. I-ME cotiza el equipo, la instalación, la capacitación y el acompañamiento documental del proyecto.',
        q_en: 'Does I-ME issue the room license?',
        a_en: 'No. The health secretariat issues the license. I-ME quotes the equipment, installation, training and documentary support for the project.',
      },
    ],
    grupos: [DR_FIJO, DR_BRAZO, DR_MOVIL],
  },
  {
    slug: 'arco-en-c',
    title_es: 'Arco en C para quirófano en Colombia | I-ME',
    title_en: 'C-arm systems for the operating room in Colombia | I-ME',
    description_es:
      'Arco en C para quirófano en Colombia: ALC-280 Series y HUA II, dos referencias distintas. Precio bajo cotización, según el servicio.',
    description_en:
      'C-arm for the operating room in Colombia: ALC-280 Series and HUA II, two different references. Price on quotation, by service.',
    h1_es: 'Arco en C: ALC-280 Series y HUA II',
    h1_en: 'C-arm: ALC-280 Series and HUA II',
    intro_es:
      'El catálogo publica dos arcos en C con nombre, imagen y texto distintos. No son la misma ficha ni un duplicado de URL.',
    intro_en:
      'The catalog publishes two C-arms with different names, images and text. They are not the same product page.',
    body_es: [
      'La URL canónica del ALC-280 es /es/productos/arco-en-c-alc-280-series-ref-alc-280-angell/. arco-en-c-alc-280-series redirige ahí.',
      'HUA II vive en /es/productos/arco-c-movil-dinamico-hua-ii/. No comparte slug, imagen ni descripción con el ALC-280.',
    ],
    body_en: [
      'The ALC-280 canonical URL is /en/products/arco-en-c-alc-280-series-ref-alc-280-angell/. arco-en-c-alc-280-series redirects there.',
      'HUA II lives at /en/products/arco-c-movil-dinamico-hua-ii/. It does not share slug, image or description with the ALC-280.',
    ],
    grupos: [
      {
        titulo_es: 'Referencias de arco en C',
        titulo_en: 'C-arm references',
        slugs: ['arco-en-c-alc-280-series-ref-alc-280-angell', 'arco-c-movil-dinamico-hua-ii'],
      },
    ],
    enlaces: [
      {
        href_es: '/es/imagenologia/',
        href_en: '/en/imaging/',
        label_es: 'Equipos de imagenología',
        label_en: 'Imaging equipment',
      },
      {
        href_es: '/es/conocimiento/sala-rayos-x-licencia-colombia/',
        href_en: '/en/knowledge/sala-rayos-x-licencia-colombia/',
        label_es: 'Licencia y documentos de la sala',
        label_en: 'Room license and documents',
      },
    ],
    faq: [
      {
        q_es: '¿ALC-280 y HUA II son el mismo arco en C?',
        a_es: 'No. Son dos fichas, con nombre e imagen distintos. Se cotiza la referencia que corresponda al quirófano.',
        q_en: 'Are the ALC-280 and the HUA II the same C-arm?',
        a_en: 'No. They are two sheets, with different names and images. Quote the reference that fits the operating room.',
      },
    ],
  },
  {
    slug: 'mamografia-digital',
    title_es: 'Mamografía digital y proyecto DM166 en Colombia | I-ME',
    title_en: 'Digital mammography and DM166 project in Colombia | I-ME',
    description_es:
      'Mamógrafo digital para clínicas en Colombia: DM156, DM166 y Fanghua. La tabla del DM166 copia solo la ficha. Precio bajo cotización.',
    description_en:
      'Digital mammography for clinics in Colombia: DM156, DM166 and Fanghua. The DM166 table copies only the sheet. Price on quotation.',
    h1_es: 'Mamografía digital: referencias y proyecto',
    h1_en: 'Digital mammography: references and project',
    intro_es:
      'Tres sistemas de mamografía digital están activos en el catálogo. Las opciones de cada uno están solo en su ficha. El DM166 se cotiza como proyecto: equipo, instalación y capacitación según la propuesta. El precio va bajo cotización.',
    intro_en:
      'Three digital mammography systems are active in the catalog. Options on each one stay on its own sheet. The DM166 is quoted as a project: equipment, installation and training as set out in the proposal. The price is on quotation.',
    body_es: [
      'La tabla siguiente copia únicamente las especificaciones publicadas en la ficha del DM166. Si una configuración cambia detector, software o accesorios, esa diferencia se confirma en la cotización, no se completa aquí.',
    ],
    body_en: [
      'The table below copies only the specifications published on the DM166 sheet. If a configuration changes detector, software or accessories, that difference is confirmed in the quotation and is not filled in here.',
    ],
    ctaPrimario_es: 'Solicite cotización de proyecto',
    ctaPrimario_en: 'Request a project quotation',
    notaCta_es: 'La videollamada técnica se agenda solo a solicitud.',
    notaCta_en: 'A technical video call is scheduled only on request.',
    mostrarGarantia: true,
    mostrarGarantiaAnticipo: true,
    mostrarPadbotImagen: true,
    tablaFichaSlug: 'mamografo-digital-dm166-series-ref-dm166-angell',
    secciones: [
      {
        titulo_es: 'Cómo se arma el proyecto de mamografía',
        titulo_en: 'How the mammography project is scoped',
        parrafos_es: [
          'DM156, DM166 y Fanghua se cotizan por separado. Abra la ficha de la referencia y pida la configuración que el servicio va a instalar. I-ME no publica un precio de lista para estos equipos.',
          'La propuesta de proyecto deja por escrito el equipo, la instalación y la capacitación. La visita o la videollamada técnica no se dan por hechas: se agendan solo si usted las solicita.',
        ],
        parrafos_en: [
          'DM156, DM166 and Fanghua are quoted separately. Open the sheet for the reference and ask for the configuration the service will install. I-ME does not publish a list price for these units.',
          'The project proposal sets out the equipment, installation and training in writing. A site visit or a technical video call is not assumed: it is scheduled only if you request it.',
        ],
      },
    ],
    grupos: [
      {
        titulo_es: 'Sistemas publicados',
        titulo_en: 'Published systems',
        slugs: [
          'mamografo-digital-dm166-series-ref-dm166-angell',
          'mamografo-digital-dm156-series-angell-technology-ref-dm156-angell',
          'mamografo-digital-fanghua',
        ],
      },
    ],
    enlaces: [
      {
        href_es: '/es/imagenologia/',
        href_en: '/en/imaging/',
        label_es: 'Equipos de imagenología',
        label_en: 'Imaging equipment',
      },
      {
        href_es: '/es/familias/radiologia/',
        href_en: '/en/families/radiologia/',
        label_es: 'Familia de imagenología',
        label_en: 'Imaging family',
      },
      {
        href_es: '/es/productos/mamografo-digital-dm166-series-ref-dm166-angell/',
        href_en: '/en/products/mamografo-digital-dm166-series-ref-dm166-angell/',
        label_es: 'Ficha del mamógrafo DM166',
        label_en: 'DM166 mammography sheet',
      },
    ],
    faq: [
      {
        q_es: '¿Hay un precio único de mamógrafo?',
        a_es: 'No. DM156, DM166 y Fanghua se cotizan por separado. Las opciones de cada uno están solo en su ficha.',
        q_en: 'Is there a single mammography price?',
        a_en: 'No. DM156, DM166 and Fanghua are quoted separately. Options on each one stay on its own sheet.',
      },
      {
        q_es: '¿La tabla del DM166 añade datos que la ficha no trae?',
        a_es: 'No. La tabla copia las especificaciones publicadas en la ficha. La configuración final se confirma en la cotización.',
        q_en: 'Does the DM166 table add data the sheet does not state?',
        a_en: 'No. The table copies the specifications published on the sheet. The final configuration is confirmed in the quotation.',
      },
    ],
  },
];

export const MODALIDADES_ESTERILIZACION: PaginaModalidad[] = [
  {
    slug: 'autoclaves-hospitalarios',
    title_es: 'Autoclaves hospitalarios en Colombia | I-ME',
    title_en: 'Hospital autoclaves in Colombia | I-ME',
    description_es:
      'Autoclaves hospitalarios en Colombia: 5075, T-Max 6 y SDL-D0313. La capacidad se muestra solo si la ficha la trae. El resto, bajo cotización.',
    description_en:
      'Hospital autoclaves in Colombia: 5075, T-Max 6 and SDL-D0313. Capacity is shown only when the sheet states it. The rest is on quotation.',
    h1_es: 'Autoclaves hospitalarios en Colombia',
    h1_en: 'Hospital autoclaves in Colombia',
    intro_es:
      'Tres esterilizadores de vapor están activos. La tabla copia litros o STU que la ficha ya escribe. Si la ficha no trae volumen, el equipo sigue en la lista y el precio queda bajo cotización.',
    intro_en:
      'Three steam sterilizers are active. The table copies liters or STU the sheet already states. If the sheet has no volume, the unit stays in the list and the price stays on quotation.',
    body_es: [
      'Para dimensionar la central, parta de la carga del día, no de un litro suelto. La guía de autoclave y el artículo de dimensionamiento están enlazados abajo.',
    ],
    body_en: [
      'Size the central from the day’s load, not from a loose liter figure. The autoclave guide and the sizing article are linked below.',
    ],
    enlaces: [
      {
        href_es: '/es/esterilizacion/',
        href_en: '/en/sterilization/',
        label_es: 'Equipos de esterilización',
        label_en: 'Sterilization equipment',
      },
      {
        href_es: '/es/familias/esterilizacion-control-infecciones/',
        href_en: '/en/families/esterilizacion-control-infecciones/',
        label_es: 'Familia de esterilización',
        label_en: 'Sterilization family',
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
    faq: [
      {
        q_es: '¿Cuánto cuesta un autoclave hospitalario?',
        a_es: 'Estas referencias están bajo cotización. La propuesta sale del volumen de carga, del espacio y de la referencia, no de una tarifa única.',
        q_en: 'How much does a hospital autoclave cost?',
        a_en: 'These references are on quotation. The proposal follows load volume, space and the reference, not a single rate.',
      },
      {
        q_es: '¿I-ME alquila autoclaves?',
        a_es: 'El catálogo publicado es de venta y cotización. No hay un servicio de alquiler anunciado en esta página.',
        q_en: 'Does I-ME rent autoclaves?',
        a_en: 'The published catalog is for sale and quotation. This page does not advertise a rental service.',
      },
    ],
    tablaCapacidad: true,
    grupos: [
      {
        titulo_es: 'Esterilizadores de vapor publicados',
        titulo_en: 'Published steam sterilizers',
        slugs: [
          'autoclave-horizontal-ref-5075-tuttnauer',
          'autoclave-ref-t-max-6-tuttnauer',
          'esterilizador-de-vapor-ref-sdl-d0313-saikang',
        ],
      },
    ],
  },
];

export const ULTRASONIDO_SLUGS = [
  'sistema-de-ultrasonido-ref-dus-3000-advanced',
  'sistema-de-ultrasonido-ref-dus-5000-advanced',
  'sistema-de-ultrasonido-ref-dus-5000-plus-advanced',
  'sistema-de-ultrasonido-versatil-ref-dus-6000-advanced',
  'sistema-de-ultrasonido-ref-dus-7000-advanced',
  'ecografo-color-doppler-diagnostico-vascular',
  'ecografo-portatil-con-wifi-y-dicom',
  'ultrasonido-point-of-care-pocket',
];

export const TELEPRESENCIA_SLUG = 'padbot-p2-robot-comunicacion-ref-padbot-p2-padbot';

export function slugsDeModalidad(pagina: PaginaModalidad): string[] {
  return pagina.grupos.flatMap(grupo => grupo.slugs);
}

export function getModalidad(lista: PaginaModalidad[], slug: string): PaginaModalidad | undefined {
  return lista.find(pagina => pagina.slug === slug);
}
