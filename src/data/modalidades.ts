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
    title_es: 'Rayos X digital DR fijos y móviles en Colombia | I-ME',
    title_en: 'Fixed and mobile digital DR X-ray in Colombia | I-ME',
    description_es:
      'Sistemas de rayos X móviles y DR de sala en Colombia. Compare el DR móvil, el de piso y el de techo del catálogo I-ME. Precio bajo cotización.',
    description_en:
      'Mobile X-ray systems and room DR in Colombia. Compare the mobile, floor and ceiling DR units in the I-ME catalog. Price on quotation.',
    h1_es: 'Sistemas de rayos X móviles y DR de sala',
    h1_en: 'Mobile X-ray systems and room DR',
    intro_es:
      'Si busca un sistema de rayos X móvil o un DR de sala, aquí están las referencias activas, separadas por instalación. El precio va bajo cotización, por equipo, con instalación y documentos en la propuesta.',
    intro_en:
      'If you need a mobile X-ray system or a room DR, the active references are here, split by how they are installed. The price is on quotation, per unit, with installation and documents in the proposal.',
    body_es: [
      'El grupo de equipos móviles reúne el DR móvil y el Lingxi. El de sala reúne techo, piso y mesa. dr-mobile y dr-uc-arm son alias que redirigen a la ficha canónica.',
    ],
    body_en: [
      'The mobile group lists the mobile DR and the Lingxi unit. The room group lists ceiling, floor and table systems. dr-mobile and dr-uc-arm redirect to the canonical sheet.',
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
    title_es: 'Mamografía digital para clínicas en Colombia | I-ME',
    title_en: 'Digital mammography for clinics in Colombia | I-ME',
    description_es:
      'Mamógrafo digital para clínicas en Colombia: DM156, DM166 y Fanghua. Cada ficha es una referencia. Precio bajo cotización.',
    description_en:
      'Digital mammography for clinics in Colombia: DM156, DM166 and Fanghua. Each sheet is its own reference. Price on quotation.',
    h1_es: 'Mamografía digital en el catálogo I-ME',
    h1_en: 'Digital mammography in the I-ME catalog',
    intro_es:
      'Tres sistemas de mamografía digital están activos en el catálogo. Las opciones de cada uno (tomosíntesis, detector u otras) están solo en su ficha, no se copian de un modelo a otro.',
    intro_en:
      'Three digital mammography systems are active in the catalog. Options on each one stay on its own page and are not copied from another model.',
    body_es: [],
    body_en: [],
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
    ],
    faq: [
      {
        q_es: '¿Hay un precio único de mamógrafo?',
        a_es: 'No. DM156, DM166 y Fanghua se cotizan por separado. Las opciones de cada uno están solo en su ficha.',
        q_en: 'Is there a single mammography price?',
        a_en: 'No. DM156, DM166 and Fanghua are quoted separately. Options on each one stay on its own sheet.',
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
