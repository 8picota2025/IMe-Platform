/**
 * Guías «modelos y precio en Colombia».
 * Cada celda sale de la ficha del catálogo, de la base o del PDF publicado.
 * Si la fuente no trae el dato, la celda queda vacía y la página dice que la ficha no lo publica.
 * La documentación INVIMA no se afirma como registro vigente y no se publica un número junto al modelo.
 */
import type { Locale } from '../i18n/utils';
import {
  DEMO_PROPIETARIO,
  GARANTIA_ANTICIPO_PARRAFOS,
  GARANTIA_PROPIETARIO,
} from './identidad-publica';

export type CtaGuia = 'cotizacion' | 'whatsapp' | 'ambos';

export interface FilaGuia {
  slug: string;
  parametros_es: string;
  parametros_en: string;
  pantalla_es: string;
  pantalla_en: string;
  extra_es: string;
  extra_en: string;
  nota_es?: string;
  nota_en?: string;
}

export interface BloqueGuia {
  titulo_es: string;
  titulo_en: string;
  parrafos_es: string[];
  parrafos_en: string[];
}

export interface GuiaModelos {
  id: string;
  path_es: string;
  path_en: string;
  familia_href_es: string;
  familia_href_en: string;
  familia_nombre_es: string;
  familia_nombre_en: string;
  title_es: string;
  title_en: string;
  description_es: string;
  description_en: string;
  h1_es: string;
  h1_en: string;
  lead_es: string;
  lead_en: string;
  columnas_es: [string, string, string];
  columnas_en: [string, string, string];
  filas: FilaGuia[];
  bloques: BloqueGuia[];
  enlaces: Array<{ href_es: string; href_en: string; label_es: string; label_en: string }>;
  faq: Array<{ q_es: string; a_es: string; q_en: string; a_en: string }>;
  cta: CtaGuia;
  pendientes_es: string[];
  pendientes_en: string[];
}

const SIN = '';

export const SLUGS_MONITORES = [
  'monitor-de-paciente-ref-s12-biolight',
  'monitor-de-paciente-ref-m12-biolight',
  'monitor-de-signos-vitales-ref-vsm-300-advanced',
  'monitor-multiparametrico-basico',
  'monitor-de-transporte-prehospitalario',
  'sistema-de-monitorizacion-ref-pm-2000xl-advanced',
  'monitor-de-paciente-ref-pm-2000a-pro-advanced',
  'monitor-modular-de-paciente-ref-pm-200m-advanced',
  'monitor-modular-ref-pm-2000m-advanced',
  'monitor-central-uci-multicama',
  'monitor-multiparametrico-uci-avanzado',
  'sistema-de-monitorizacion-ref-pm-2000xl-pro-advanced',
  'monitor-de-paciente-ref-sk-em001-saikang',
  'monitor-de-paciente-ref-sk-em005-saikang',
  'monitor-de-paciente-ref-sk-em401-saikang',
  'monitor-de-paciente-ref-sk-em402-saikang',
  'monitor-de-paciente-ref-sk-em403-saikang',
  'monitor-de-paciente-ref-sk-em404-saikang',
] as const;

const FILAS_MONITORES: FilaGuia[] = [
  {
    slug: 'monitor-modular-de-paciente-ref-pm-200m-advanced',
    parametros_es: 'ECG de 12 derivaciones.',
    parametros_en: '12-lead ECG.',
    pantalla_es: SIN,
    pantalla_en: SIN,
    extra_es: 'Diseño modular y conexión plug-and-play, según la ficha.',
    extra_en: 'Modular design and plug-and-play connection, per the sheet.',
  },
  {
    slug: 'monitor-de-paciente-ref-m12-biolight',
    parametros_es: 'ECG 3/5/6 derivaciones, SpO₂, pulso, NIBP y temperatura. Opcionales: IBP, CO₂ y gasto cardíaco.',
    parametros_en: 'ECG 3/5/6 leads, SpO₂, pulse, NIBP and temperature. Optional: IBP, CO₂ and cardiac output.',
    pantalla_es: 'Táctil de 12,1 pulgadas, 1280×800',
    pantalla_en: '12.1-inch touch, 1280×800',
    extra_es: 'La ficha no publica un módulo de central.',
    extra_en: 'The sheet does not publish a central-station module.',
  },
  {
    slug: 'monitor-de-paciente-ref-s12-biolight',
    parametros_es: 'ECG, SpO₂, NIBP, temperatura y frecuencia respiratoria. Opcionales: CO₂, IBP y gasto cardíaco.',
    parametros_en: 'ECG, SpO₂, NIBP, temperature and respiratory rate. Optional: CO₂, IBP and cardiac output.',
    pantalla_es: 'Multitáctil HD de 12,1 pulgadas',
    pantalla_en: '12.1-inch HD multi-touch',
    extra_es: 'La ficha no publica un módulo de central.',
    extra_en: 'The sheet does not publish a central-station module.',
  },
  {
    slug: 'monitor-de-signos-vitales-ref-vsm-300-advanced',
    parametros_es: 'SpO2, pulso, PANI (SYS/DIA/MAP) y temperatura.',
    parametros_en: 'SpO2, pulse, NIBP (SYS/DIA/MAP) and temperature.',
    pantalla_es: SIN,
    pantalla_en: SIN,
    extra_es: 'USB y Ethernet RJ-45. Sin módulo de central en la ficha.',
    extra_en: 'USB and RJ-45 Ethernet. No central-station module on the sheet.',
  },
  {
    slug: 'monitor-multiparametrico-basico',
    parametros_es: 'La ficha de especificaciones repite el modelo VSM-300: SpO2, pulso, PANI y temperatura.',
    parametros_en: 'The specification sheet repeats model VSM-300: SpO2, pulse, NIBP and temperature.',
    pantalla_es: SIN,
    pantalla_en: SIN,
    extra_es: 'USB y Ethernet RJ-45, según esa misma ficha.',
    extra_en: 'USB and RJ-45 Ethernet, on that same sheet.',
    nota_es: 'La descripción corta habla de ECG de 3 derivaciones y pantalla de 10 pulgadas. Esas dos cifras no están en las especificaciones. No se usan en la tabla.',
    nota_en: 'The short description mentions 3-lead ECG and a 10-inch screen. Those two figures are not in the specifications. They are not used in the table.',
  },
  {
    slug: 'monitor-de-transporte-prehospitalario',
    parametros_es: 'La ficha de especificaciones identifica el modelo PM-2000XL: ECG 3/5 derivaciones y OxyCRG neonatal.',
    parametros_en: 'The specification sheet identifies model PM-2000XL: ECG 3/5 leads and neonatal OxyCRG.',
    pantalla_es: SIN,
    pantalla_en: SIN,
    extra_es: 'Conectividad publicada: CMS-2000, HL7, LAN, USB, WiFi.',
    extra_en: 'Published connectivity: CMS-2000, HL7, LAN, USB, WiFi.',
    nota_es: 'La descripción corta habla de batería de 4 horas. Esa cifra no está en las especificaciones.',
    nota_en: 'The short description mentions a 4-hour battery. That figure is not in the specifications.',
  },
  {
    slug: 'sistema-de-monitorizacion-ref-pm-2000xl-advanced',
    parametros_es: 'ECG 3/5 derivaciones y OxyCRG neonatal.',
    parametros_en: 'ECG 3/5 leads and neonatal OxyCRG.',
    pantalla_es: SIN,
    pantalla_en: SIN,
    extra_es: 'CMS-2000, HL7, LAN, USB, WiFi.',
    extra_en: 'CMS-2000, HL7, LAN, USB, WiFi.',
  },
  {
    slug: 'monitor-de-paciente-ref-pm-2000a-pro-advanced',
    parametros_es: 'ECG 3/5, RESP, SpO2, PANI y 2 temperaturas. IBP y CO2 opcionales.',
    parametros_en: 'ECG 3/5, RESP, SpO2, NIBP and 2 temperatures. Optional IBP and CO2.',
    pantalla_es: 'TFT LCD color de 12,1 pulgadas, 800×600, hasta 8 trazos',
    pantalla_en: '12.1-inch color TFT LCD, 800×600, up to 8 traces',
    extra_es: 'La ficha no nombra una central.',
    extra_en: 'The sheet does not name a central station.',
  },
  {
    slug: 'monitor-modular-ref-pm-2000m-advanced',
    parametros_es: 'Opcionales publicados: ICG, RM y BIS. Módulo neonatal PM-2000TM con pantalla OxyCRG.',
    parametros_en: 'Published options: ICG, RM and BIS. Neonatal module PM-2000TM with OxyCRG display.',
    pantalla_es: SIN,
    pantalla_en: SIN,
    extra_es: 'Modular, módulos plug-and-play.',
    extra_en: 'Modular, plug-and-play modules.',
  },
  {
    slug: 'monitor-central-uci-multicama',
    parametros_es: 'La descripción corta dice: estación central, hasta 32 monitores por central.',
    parametros_en: 'The short description says: central station, up to 32 monitors per station.',
    pantalla_es: SIN,
    pantalla_en: SIN,
    extra_es: 'Las especificaciones de esta ficha repiten el modelo PM-2000M. No se toman como datos de la central.',
    extra_en: 'The specifications on this sheet repeat model PM-2000M. They are not used as central-station data.',
    nota_es: 'Hay un conflicto entre el nombre de la ficha y las especificaciones cargadas. Queda pendiente de corregir en el catálogo.',
    nota_en: 'The sheet name and the loaded specifications conflict. Catalog correction is pending.',
  },
  {
    slug: 'monitor-multiparametrico-uci-avanzado',
    parametros_es: 'La ficha de especificaciones identifica PM-2000XL PRO: ECG 3/5 y 12 derivaciones.',
    parametros_en: 'The specification sheet identifies PM-2000XL PRO: ECG 3/5 and 12 leads.',
    pantalla_es: 'TFT táctil color de 15 pulgadas, 1024×768, hasta 13 formas de onda',
    pantalla_en: '15-inch color touch TFT, 1024×768, up to 13 waveforms',
    extra_es: 'CMS-2000, WiFi, HL7 por XML, USB, RJ-45.',
    extra_en: 'CMS-2000, WiFi, HL7 over XML, USB, RJ-45.',
    nota_es: 'La descripción corta habla de capnografía. Esa palabra no está en las especificaciones.',
    nota_en: 'The short description mentions capnography. That word is not in the specifications.',
  },
  {
    slug: 'sistema-de-monitorizacion-ref-pm-2000xl-pro-advanced',
    parametros_es: 'ECG 3/5 y 12 derivaciones.',
    parametros_en: 'ECG 3/5 and 12 leads.',
    pantalla_es: 'TFT táctil color de 15 pulgadas, 1024×768, hasta 13 formas de onda',
    pantalla_en: '15-inch color touch TFT, 1024×768, up to 13 waveforms',
    extra_es: 'CMS-2000, WiFi, HL7 por XML, USB, RJ-45.',
    extra_en: 'CMS-2000, WiFi, HL7 over XML, USB, RJ-45.',
  },
  {
    slug: 'monitor-de-paciente-ref-sk-em001-saikang',
    parametros_es: 'PDF: ECG/FC, SpO2, NIBP, RESP, TEMP y PR. EtCO2 de flujo lateral o principal como opcional.',
    parametros_en: 'PDF: ECG/HR, SpO2, NIBP, RESP, TEMP and PR. Sidestream or mainstream EtCO2 as an option.',
    pantalla_es: 'PDF: TFT LCD color de 12,1 pulgadas',
    pantalla_en: 'PDF: 12.1-inch color TFT LCD',
    extra_es: 'PDF: CMS, red inalámbrica, montaje en pared y carro como opcionales.',
    extra_en: 'PDF: CMS, wireless network, wall mount and trolley as options.',
  },
  {
    slug: 'monitor-de-paciente-ref-sk-em005-saikang',
    parametros_es: 'PDF: SpO₂, FC, NIBP, TEMP, ECG, RESP, FHR, TOCO y movimiento fetal.',
    parametros_en: 'PDF: SpO₂, HR, NIBP, TEMP, ECG, RESP, FHR, TOCO and fetal movement.',
    pantalla_es: 'PDF: 12,1 pulgadas, no táctil, 800×600',
    pantalla_en: 'PDF: 12.1-inch non-touch, 800×600',
    extra_es: 'PDF: CMS y red cableada o inalámbrica como opcionales. El PDF lo titula equipo de monitoreo materno e infantil.',
    extra_en: 'PDF: CMS and wired or wireless network as options. The PDF titles it a maternal and child monitoring device.',
  },
  {
    slug: 'monitor-de-paciente-ref-sk-em401-saikang',
    parametros_es: 'PDF: SpO₂, ECG, PR, presión, respiración y temperatura. Cable ECG de 5 derivaciones.',
    parametros_en: 'PDF: SpO₂, ECG, PR, pressure, respiration and temperature. 5-lead ECG cable.',
    pantalla_es: 'PDF: 12,1 pulgadas, no táctil, 800×600',
    pantalla_en: 'PDF: 12.1-inch non-touch, 800×600',
    extra_es: 'El extracto del PDF no lista un módulo de central.',
    extra_en: 'The PDF extract does not list a central-station module.',
  },
  {
    slug: 'monitor-de-paciente-ref-sk-em402-saikang',
    parametros_es: 'PDF: SpO₂, ECG, PR, presión, respiración y temperatura. Cable ECG de 5 derivaciones.',
    parametros_en: 'PDF: SpO₂, ECG, PR, pressure, respiration and temperature. 5-lead ECG cable.',
    pantalla_es: 'PDF: 12,1 pulgadas, no táctil, 800×600',
    pantalla_en: 'PDF: 12.1-inch non-touch, 800×600',
    extra_es: 'El extracto del PDF no lista un módulo de central.',
    extra_en: 'The PDF extract does not list a central-station module.',
  },
  {
    slug: 'monitor-de-paciente-ref-sk-em403-saikang',
    parametros_es: 'PDF: SpO₂, ECG, PR, presión, respiración y temperatura. Cable de 5 derivaciones; 3 y 12 derivaciones opcionales.',
    parametros_en: 'PDF: SpO₂, ECG, PR, pressure, respiration and temperature. 5-lead cable; 3-lead and 12-lead optional.',
    pantalla_es: 'PDF: 14 pulgadas, no táctil, 800×600',
    pantalla_en: 'PDF: 14-inch non-touch, 800×600',
    extra_es: 'El extracto del PDF no lista un módulo de central.',
    extra_en: 'The PDF extract does not list a central-station module.',
  },
  {
    slug: 'monitor-de-paciente-ref-sk-em404-saikang',
    parametros_es: 'PDF: SpO₂, ECG, PR, presión, respiración y temperatura. Cable ECG de 5 derivaciones.',
    parametros_en: 'PDF: SpO₂, ECG, PR, pressure, respiration and temperature. 5-lead ECG cable.',
    pantalla_es: 'PDF: 15 pulgadas, no táctil, 800×600',
    pantalla_en: 'PDF: 15-inch non-touch, 800×600',
    extra_es: 'PDF: sistema de monitoreo central, EtCO2 e IBP de dos canales como opcionales, con caja de módulos opcional.',
    extra_en: 'PDF: central monitoring system, EtCO2 and dual-channel IBP as options, with an optional module box.',
  },
];

function faqComercial(locale: Locale): { q: string; a: string } {
  if (locale === 'en') {
    return {
      q: 'What warranty and demonstration terms does I-ME publish?',
      a: `${GARANTIA_PROPIETARIO.en} ${GARANTIA_ANTICIPO_PARRAFOS.en[0]} ${GARANTIA_ANTICIPO_PARRAFOS.en[2]} ${DEMO_PROPIETARIO.en}`,
    };
  }
  return {
    q: '¿Qué garantía, respaldo y demostración publica I-ME?',
    a: `${GARANTIA_PROPIETARIO.es} Para compras de más de $10.000.000 COP hay certificado de garantía de anticipo y cumplimiento respaldado por una entidad aseguradora. ${DEMO_PROPIETARIO.es}`,
  };
}

export function faqGarantiaGuia(locale: Locale): { q: string; a: string } {
  return faqComercial(locale);
}

export const GUIA_MONITORES: GuiaModelos = {
  id: 'monitores',
  path_es: '/es/familias/monitores/',
  path_en: '/en/families/monitores/',
  familia_href_es: '/es/catalogo/',
  familia_href_en: '/en/catalog/',
  familia_nombre_es: 'Catálogo',
  familia_nombre_en: 'Catalog',
  title_es: 'Monitores de signos vitales: modelos y precio | I-ME',
  title_en: 'Vital signs monitors: models and price | I-ME',
  description_es:
    'Monitores de signos vitales en Colombia: tabla con parámetros, pantalla y módulos de las fichas. Precio bajo cotización.',
  description_en:
    'Vital signs monitors in Colombia: table of parameters, screen and modules from the sheets. Price on quotation.',
  h1_es: 'Monitores de signos vitales: modelos y precio en Colombia',
  h1_en: 'Vital signs monitors: models and price in Colombia',
  lead_es:
    'El precio de un monitor lo mueven los parámetros publicados, la pantalla, los módulos opcionales y si el proyecto incluye central. Ninguna de estas referencias tiene precio en la base: todas van bajo cotización.',
  lead_en:
    'A monitor price follows the published parameters, the screen, the optional modules and whether the project includes a central station. None of these references has a price in the database: all are on quotation.',
  columnas_es: ['Parámetros publicados', 'Pantalla', 'Módulos y central'],
  columnas_en: ['Published parameters', 'Screen', 'Modules and central station'],
  filas: FILAS_MONITORES,
  bloques: [
    {
      titulo_es: 'Qué determina el precio',
      titulo_en: 'What sets the price',
      parrafos_es: [
        'Parámetros: la ficha dice si el equipo publica SpO2, NIBP, ECG, temperatura, respiración u opcionales como CO2, IBP o gasto cardíaco. Un parámetro que la ficha no escribe no entra en la cotización como si estuviera incluido.',
        'Pantalla: hay fichas con 12,1, 14 o 15 pulgadas, y fichas que no publican el tamaño. El tamaño solo se cita cuando la ficha o el PDF lo trae.',
        'Módulos: en los modulares la ficha habla de módulos plug-and-play u opcionales ICG, RM y BIS. En otros modelos el CO2 o el IBP figuran como opcionales.',
        'Central: la conectividad CMS-2000 aparece en algunas fichas Advanced. La referencia de central multicama se cotiza aparte. Su descripción corta dice hasta 32 monitores; las especificaciones cargadas no coinciden con ese nombre.',
      ],
      parrafos_en: [
        'Parameters: the sheet says whether the unit publishes SpO2, NIBP, ECG, temperature, respiration or options such as CO2, IBP or cardiac output. A parameter the sheet does not write is not treated as included.',
        'Screen: some sheets state 12.1, 14 or 15 inches, and some sheets publish no size. The size is cited only when the sheet or the PDF states it.',
        'Modules: modular sheets mention plug-and-play modules or optional ICG, RM and BIS. On other models CO2 or IBP are listed as optional.',
        'Central station: CMS-2000 connectivity appears on some Advanced sheets. The multi-bed central reference is quoted separately. Its short description says up to 32 monitors; the loaded specifications do not match that name.',
      ],
    },
    {
      titulo_es: 'Qué revisar según el servicio',
      titulo_en: 'What to check by service',
      parrafos_es: [
        'Urgencias: pida en la cotización el peso, la batería y los parámetros que el servicio ya usa. La ficha del monitor de transporte es otra referencia; no se sustituye por un monitor de cabecera.',
        'Hospitalización: compare parámetros estándar y si hace falta central. Si no hay central, la cotización debe decir quién recibe la alarma. Eso se acuerda con la institución; esta página no lo asigna.',
        'UCI: abra la guía de monitores para UCI adulto, pediátrica y neonatal, y la página de dotación de monitoreo UCI. El S12 y el M12 publican uso en adultos, pediátricos y neonatales.',
        'Transporte: use la ficha del monitor de transporte prehospitalario. La conectividad publicada en esa ficha incluye CMS-2000, HL7, LAN, USB y WiFi.',
      ],
      parrafos_en: [
        'Emergency: ask the quote for weight, battery and the parameters the service already uses. The transport monitor is a separate sheet; a bedside monitor does not replace it.',
        'Ward: compare standard parameters and whether a central station is required. If there is no central station, the quote should say who receives the alarm. That is agreed with the institution; this page does not assign it.',
        'ICU: open the adult, pediatric and neonatal ICU monitor guide, and the ICU monitoring project page. The S12 and M12 sheets publish adult, pediatric and neonatal use.',
        'Transport: use the prehospital transport monitor sheet. Published connectivity on that sheet includes CMS-2000, HL7, LAN, USB and WiFi.',
      ],
    },
    {
      titulo_es: 'Checklist de recepción',
      titulo_en: 'Receiving checklist',
      parrafos_es: [
        'Antes de firmar, contraste modelo, número de serie, accesorios y PDF con la cotización. El checklist de recepción e instalación está en recursos. No firme en el andén.',
        'Pida que la propuesta nombre parámetros incluidos, módulos opcionales, central si aplica, instalación y capacitación. Los repuestos se piden por número de parte.',
      ],
      parrafos_en: [
        'Before signing, match model, serial number, accessories and PDF to the quote. The receiving and installation checklist is under resources. Do not sign on the dock.',
        'Ask the proposal to name included parameters, optional modules, central station if applicable, installation and training. Spare parts are requested by part number.',
      ],
    },
  ],
  enlaces: [
    {
      href_es: '/es/conocimiento/central-monitoreo-multicama-o-monitores-independientes/',
      href_en: '/en/knowledge/central-monitoreo-multicama-o-monitores-independientes/',
      label_es: 'Central de monitoreo multicama o monitores independientes',
      label_en: 'Multi-bed central station or independent monitors',
    },
    {
      href_es: '/es/conocimiento/monitores-uci-adulto-pediatrica-neonatal/',
      href_en: '/en/knowledge/monitores-uci-adulto-pediatrica-neonatal/',
      label_es: 'Monitores para UCI adulto, pediátrica y neonatal',
      label_en: 'Monitors for adult, pediatric and neonatal ICU',
    },
    {
      href_es: '/es/dotacion-monitoreo-uci/',
      href_en: '/en/icu-monitoring-projects/',
      label_es: 'Dotación de monitoreo para UCI',
      label_en: 'ICU monitoring projects',
    },
    {
      href_es: '/es/conocimiento/repuestos-accesorios-monitor-signos-vitales/',
      href_en: '/es/conocimiento/repuestos-accesorios-monitor-signos-vitales/',
      label_es: 'Repuestos y accesorios de monitor',
      label_en: 'Monitor spare parts and accessories',
    },
    {
      href_es: '/es/recursos/checklist-recepcion-monitor/',
      href_en: '/en/resources/monitor-receiving-checklist/',
      label_es: 'Checklist de recepción del monitor',
      label_en: 'Monitor receiving checklist',
    },
    {
      href_es: '/es/conocimiento/monitor-signos-vitales-por-servicio/',
      href_en: '/en/knowledge/monitor-signos-vitales-por-servicio/',
      label_es: 'Monitor de signos vitales por servicio',
      label_en: 'Vital signs monitor by service',
    },
  ],
  faq: [
    {
      q_es: '¿Cuánto cuesta un monitor de signos vitales en Colombia?',
      a_es: 'En la base de datos ninguna de estas referencias tiene precio. El precio queda bajo cotización. No hay una tarifa única.',
      q_en: 'How much does a vital signs monitor cost in Colombia?',
      a_en: 'None of these references has a price in the database. The price is on quotation. There is no single rate.',
    },
    {
      q_es: '¿Estas fichas publican el registro INVIMA?',
      a_es: 'La documentación regulatoria INVIMA de cada referencia se confirma en la cotización. Esta página no publica un número de registro junto al modelo.',
      q_en: 'Do these sheets publish the INVIMA registration?',
      a_en: 'INVIMA regulatory documentation for each reference is confirmed in the quote. This page does not publish a registration number next to the model.',
    },
    {
      q_es: '¿La central multicama es el mismo equipo que el PM-2000M?',
      a_es: 'Son dos fichas. La central se llama Monitor Central UCI Multicama y su descripción corta habla de hasta 32 monitores. Las especificaciones cargadas en esa ficha repiten el modelo PM-2000M. Esa diferencia queda pendiente de corregir en el catálogo.',
      q_en: 'Is the multi-bed central station the same unit as the PM-2000M?',
      a_en: 'They are two sheets. The central station is named Multi-Bed ICU Central Monitor and its short description mentions up to 32 monitors. The specifications loaded on that sheet repeat model PM-2000M. That difference is pending a catalog correction.',
    },
  ],
  cta: 'ambos',
  pendientes_es: [
    'Ningún monitor de esta familia tiene precio en la base.',
    'La documentación INVIMA se confirma en la cotización; no se publica número junto al modelo.',
    'La ficha Monitor Central UCI Multicama tiene especificaciones del PM-2000M.',
    'Monitor Multiparamétrico Básico: la descripción corta y las especificaciones no dicen lo mismo.',
    'Monitor de transporte: la descripción corta cita batería de 4 horas; las especificaciones no la traen.',
    'El PDF del Biolight S12 no está cargado en la ficha.',
  ],
  pendientes_en: [
    'No monitor in this family has a price in the database.',
    'INVIMA documentation is confirmed in the quote; no number is published next to the model.',
    'The Multi-Bed ICU Central Monitor sheet carries PM-2000M specifications.',
    'Basic multiparameter monitor: the short description and the specifications do not say the same thing.',
    'Transport monitor: the short description cites a 4-hour battery; the specifications do not.',
    'The Biolight S12 PDF is not loaded on the sheet.',
  ],
};

export const GUIA_AUTOCLAVES: GuiaModelos = {
  id: 'autoclaves',
  path_es: '/es/esterilizacion/autoclaves-hospitalarios/',
  path_en: '/en/sterilization/autoclaves-hospitalarios/',
  familia_href_es: '/es/esterilizacion/',
  familia_href_en: '/en/sterilization/',
  familia_nombre_es: 'Esterilización',
  familia_nombre_en: 'Sterilization',
  title_es: 'Autoclaves hospitalarios: modelos y precio | I-ME',
  title_en: 'Hospital autoclaves: models and price | I-ME',
  description_es:
    'Autoclaves en Colombia: 5075, T-Max 6, SDL-D0313 y SDL-D0450. Capacidad solo si la ficha o el PDF la trae. Precio bajo cotización.',
  description_en:
    'Autoclaves in Colombia: 5075, T-Max 6, SDL-D0313 and SDL-D0450. Capacity only when the sheet or PDF states it. Price on quotation.',
  h1_es: 'Autoclaves hospitalarios: modelos y precio en Colombia',
  h1_en: 'Hospital autoclaves: models and price in Colombia',
  lead_es:
    'El precio se cotiza por referencia. El dimensionamiento parte de la carga del día, el tipo de equipo y el espacio. Ninguna de estas fichas dice «clase B».',
  lead_en:
    'Price is quoted by reference. Sizing starts from the day’s load, the equipment type and the space. None of these sheets says “class B”.',
  columnas_es: ['Tipo publicado', 'Capacidad publicada', 'Dato de dimensionamiento'],
  columnas_en: ['Published type', 'Published capacity', 'Sizing figure'],
  filas: [
    {
      slug: 'autoclave-horizontal-ref-5075-tuttnauer',
      parametros_es: 'Catálogo: autoclave horizontal de vapor con doble puerta batiente.',
      parametros_en: 'Catalog: horizontal steam autoclave with double swing door.',
      pantalla_es: 'Catálogo: 1010 litros de volumen de cámara.',
      pantalla_en: 'Catalog: 1010 liters of chamber volume.',
      extra_es: 'Catálogo: cámara 610 × 910 × 1815 mm.',
      extra_en: 'Catalog: chamber 610 × 910 × 1815 mm.',
      nota_es:
        'El PDF adjunto a la ficha es un folleto de laboratorio D-Line y lista un 5075 de 160 litros. Esa cifra no coincide con los 1010 litros del catálogo. La tabla usa el catálogo y deja el conflicto pendiente.',
      nota_en:
        'The PDF attached to the sheet is a D-Line laboratory brochure and lists a 160-liter 5075. That figure does not match the catalog’s 1010 liters. The table uses the catalog and leaves the conflict pending.',
    },
    {
      slug: 'autoclave-ref-t-max-6-tuttnauer',
      parametros_es: 'Catálogo: autoclave hospitalario de vapor de la serie angosta T-Max, para CSSD, quirófano y centros médicos.',
      parametros_en: 'Catalog: narrow T-Max hospital steam autoclave for CSSD, OR and medical centers.',
      pantalla_es: 'Catálogo y PDF: 430 litros y 6 STU.',
      pantalla_en: 'Catalog and PDF: 430 liters and 6 STU.',
      extra_es: 'PDF: ancho 999 mm, alto 1980 mm. Cámara 660 × 660 × 990 mm.',
      extra_en: 'PDF: width 999 mm, height 1980 mm. Chamber 660 × 660 × 990 mm.',
    },
    {
      slug: 'esterilizador-de-vapor-ref-sdl-d0313-saikang',
      parametros_es: 'PDF: esterilizador de vapor cilíndrico horizontal, por desplazamiento de gravedad.',
      parametros_en: 'PDF: horizontal cylindrical steam sterilizer, gravity displacement.',
      pantalla_es: SIN,
      pantalla_en: SIN,
      extra_es: 'El PDF no publica litros ni STU. El vapor externo, si se usa, figura entre 0,3 MPa y 0,6 MPa.',
      extra_en: 'The PDF publishes neither liters nor STU. External steam, when used, is listed from 0.3 MPa to 0.6 MPa.',
    },
    {
      slug: 'esterilizador-de-mesa-ref-sdl-d0450-saikang',
      parametros_es: 'Catálogo y PDF: esterilizador de mesa.',
      parametros_en: 'Catalog and PDF: tabletop sterilizer.',
      pantalla_es: 'PDF: volumen de cámara 23 L.',
      pantalla_en: 'PDF: chamber volume 23 L.',
      extra_es: 'PDF: 490 × 455 × 690 mm. Temperaturas de esterilización 121 °C y 134 °C.',
      extra_en: 'PDF: 490 × 455 × 690 mm. Sterilization temperatures 121 °C and 134 °C.',
    },
  ],
  bloques: [
    {
      titulo_es: 'Tipos y dimensionamiento',
      titulo_en: 'Types and sizing',
      parrafos_es: [
        'Hay tres tipos publicados: horizontal de central, cilíndrico horizontal y de mesa. El volumen solo se escribe cuando el catálogo o el PDF lo trae.',
        'Para dimensionar, parta de contenedores o paquetes por turno, de si la carga va envuelta y de si la central ya tiene doble puerta. Las guías de dimensionamiento y de central están enlazadas abajo.',
        'La palabra «clase B» no aparece en estas fichas ni en estos PDF. No se asigna esa clase en esta página.',
      ],
      parrafos_en: [
        'Three published types: central horizontal, horizontal cylindrical and tabletop. Volume is written only when the catalog or the PDF states it.',
        'To size the unit, start from containers or packs per shift, whether the load is wrapped, and whether the department already has a double door. The sizing and sterile-processing guides are linked below.',
        'The words “class B” do not appear on these sheets or these PDFs. This page does not assign that class.',
      ],
    },
  ],
  enlaces: [
    {
      href_es: '/es/conocimiento/dimensionar-autoclave-central-esterilizacion/',
      href_en: '/en/knowledge/dimensionar-autoclave-central-esterilizacion/',
      label_es: 'Cómo dimensionar el autoclave según la carga',
      label_en: 'How to size the autoclave from the load',
    },
    {
      href_es: '/es/conocimiento/guia-autoclave-central-esterilizacion-colombia/',
      href_en: '/en/knowledge/guia-autoclave-central-esterilizacion-colombia/',
      label_es: 'Guía: autoclave y central de esterilización',
      label_en: 'Guide: autoclave and sterile processing',
    },
    {
      href_es: '/es/familias/esterilizacion-control-infecciones/',
      href_en: '/en/families/esterilizacion-control-infecciones/',
      label_es: 'Familia de esterilización',
      label_en: 'Sterilization family',
    },
  ],
  faq: [
    {
      q_es: '¿Cuánto cuesta un autoclave hospitalario?',
      a_es: 'Estas referencias no tienen precio en la base. Quedan bajo cotización. La documentación regulatoria INVIMA de cada referencia se confirma en la cotización.',
      q_en: 'How much does a hospital autoclave cost?',
      a_en: 'These references have no price in the database. They are on quotation. INVIMA regulatory documentation for each reference is confirmed in the quote.',
    },
    {
      q_es: '¿Alguno de estos autoclaves es clase B?',
      a_es: 'Las fichas y los PDF revisados no dicen clase B. Esta página no asigna esa clase.',
      q_en: 'Is any of these autoclaves class B?',
      a_en: 'The sheets and PDFs reviewed do not say class B. This page does not assign that class.',
    },
  ],
  cta: 'whatsapp',
  pendientes_es: [
    'Ningún autoclave de esta página tiene precio en la base.',
    'La documentación INVIMA de cada autoclave se confirma en la cotización.',
    'El 5075 del catálogo dice 1010 litros; el PDF adjunto describe un equipo de laboratorio de 160 litros.',
    'El SDL-D0313 no publica volumen de cámara.',
    'Ninguna ficha dice clase B.',
  ],
  pendientes_en: [
    'No autoclave on this page has a price in the database.',
    'INVIMA documentation for each autoclave is confirmed in the quote.',
    'The catalog 5075 says 1010 liters; the attached PDF describes a 160-liter laboratory unit.',
    'The SDL-D0313 publishes no chamber volume.',
    'No sheet says class B.',
  ],
};

export function textoGuia(guia: GuiaModelos, locale: Locale) {
  const es = locale === 'es';
  return {
    path: es ? guia.path_es : guia.path_en,
    familiaHref: es ? guia.familia_href_es : guia.familia_href_en,
    familiaNombre: es ? guia.familia_nombre_es : guia.familia_nombre_en,
    title: es ? guia.title_es : guia.title_en,
    description: es ? guia.description_es : guia.description_en,
    h1: es ? guia.h1_es : guia.h1_en,
    lead: es ? guia.lead_es : guia.lead_en,
    columnas: es ? guia.columnas_es : guia.columnas_en,
    pendientes: es ? guia.pendientes_es : guia.pendientes_en,
  };
}
