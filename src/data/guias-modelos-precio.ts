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
    slug: 'monitor-de-paciente-ref-s12-biolight',
    parametros_es: 'ECG, SpO₂, NIBP, temperatura y frecuencia respiratoria. Opcionales: CO₂, IBP y gasto cardíaco.',
    parametros_en: 'ECG, SpO₂, NIBP, temperature and respiratory rate. Optional: CO₂, IBP and cardiac output.',
    pantalla_es: 'Multitáctil HD de 12,1 pulgadas',
    pantalla_en: '12.1-inch HD multi-touch',
    extra_es: 'La ficha no publica un módulo de central.',
    extra_en: 'The sheet does not publish a central-station module.',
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
    slug: 'monitor-modular-de-paciente-ref-pm-200m-advanced',
    parametros_es: 'ECG de 12 derivaciones.',
    parametros_en: '12-lead ECG.',
    pantalla_es: SIN,
    pantalla_en: SIN,
    extra_es: 'Diseño modular y conexión plug-and-play, según la ficha.',
    extra_en: 'Modular design and plug-and-play connection, per the sheet.',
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

export const GUIA_DESFIBRILADORES: GuiaModelos = {
  id: 'desfibriladores',
  path_es: '/es/desfibriladores-hospitalarios/',
  path_en: '/en/hospital-defibrillators/',
  familia_href_es: '/es/familias/cardiologia-reanimacion/',
  familia_href_en: '/en/families/cardiologia-reanimacion/',
  familia_nombre_es: 'Cardiología y reanimación',
  familia_nombre_en: 'Cardiology and resuscitation',
  title_es: 'Desfibriladores hospitalarios: modelos y precio | I-ME',
  title_en: 'Hospital defibrillators: models and price | I-ME',
  description_es:
    'Desfibrilador bifásico con monitor en Colombia. El catálogo no tiene DEA. Precio bajo cotización. I-ME puede cotizar un DEA a solicitud.',
  description_en:
    'Biphasic defibrillator with monitor in Colombia. The catalog has no AED. Price on quotation. I-ME can quote an AED on request.',
  h1_es: 'Desfibriladores hospitalarios: modelos y precio en Colombia',
  h1_en: 'Hospital defibrillators: models and price in Colombia',
  lead_es:
    'La referencia publicada es el desfibrilador bifásico con monitor. El catálogo activo no tiene un DEA. I-ME puede cotizar un DEA a solicitud. No se presenta como producto disponible.',
  lead_en:
    'The published reference is the biphasic defibrillator with monitor. The active catalog has no AED. I-ME can quote an AED on request. It is not presented as an available product.',
  columnas_es: ['Qué publica la ficha', 'Uso escrito', 'Documentación'],
  columnas_en: ['What the sheet publishes', 'Written use', 'Documentation'],
  filas: [
    {
      slug: 'desfibrilador-bifasico-con-monitor',
      parametros_es:
        'Bifásico. Monitoreo ECG continuo, marcapasos externo no invasivo y capnografía. Carga en menos de 7 segundos.',
      parametros_en:
        'Biphasic. Continuous ECG monitoring, non-invasive external pacemaker and capnography. Charge in under 7 seconds.',
      pantalla_es: 'Uso hospitalario y prehospitalario, según la descripción publicada.',
      pantalla_en: 'Hospital and prehospital use, per the published description.',
      extra_es: 'Sin PDF y sin especificaciones estructuradas. Marca, modelo y documentación INVIMA se informan en la cotización.',
      extra_en: 'No PDF and no structured specifications. Brand, model and INVIMA documentation are stated in the quote.',
    },
  ],
  bloques: [
    {
      titulo_es: 'Según el servicio y la documentación',
      titulo_en: 'By service and documentation',
      parrafos_es: [
        'Urgencias, UCI y traslado no piden el mismo expediente. La cotización debe nombrar el servicio, la cantidad y si el equipo debe llevar monitor. Esta página no indica un tratamiento.',
        'Pida por escrito ficha, accesorios y capacitación. Marca, modelo y documentación INVIMA se informan en la cotización.',
        'El carro de paro es mobiliario de apoyo. No es el desfibrilador. Hay dos fichas activas: Carro de Paro para Reanimación y Carro de Emergencias SKR054-ET.',
        'Si el servicio pregunta por un DEA: en Colombia es un dispositivo clase IIb y necesita permiso de comercialización del INVIMA, según el Decreto 4725 de 2005. La Ley 1831 de 2017 y el Decreto 1465 de 2019 obligan a ciertos lugares a tener DEA. Esa obligación es del lugar, no un permiso del equipo. El catálogo no lista un DEA.',
      ],
      parrafos_en: [
        'Emergency, ICU and transport do not use the same file. The quote should name the service, the quantity and whether the unit must include a monitor. This page does not indicate a treatment.',
        'Ask in writing for the sheet, accessories and training. Brand, model and INVIMA documentation are stated in the quote.',
        'The crash cart is supporting furniture. It is not the defibrillator. Two sheets are active: the resuscitation crash cart and the SKR054-ET emergency cart.',
        'If the service asks about an AED: in Colombia it is a class IIb device and needs an INVIMA marketing authorization under Decree 4725 of 2005. Law 1831 of 2017 and Decree 1465 of 2019 require certain places to have an AED. That duty belongs to the place, not to a permit printed on the device. The catalog does not list an AED.',
      ],
    },
  ],
  enlaces: [
    {
      href_es: '/es/conocimiento/dea-o-desfibrilador-con-monitor/',
      href_en: '/en/knowledge/aed-or-defibrillator-with-monitor/',
      label_es: 'DEA o desfibrilador con monitor',
      label_en: 'AED or defibrillator with monitor',
    },
    {
      href_es: '/es/conocimiento/checklist-compra-desfibrilador-documentacion/',
      href_en: '/en/knowledge/checklist-compra-desfibrilador-documentacion/',
      label_es: 'Checklist de compra y documentación',
      label_en: 'Purchase and documentation checklist',
    },
    {
      href_es: '/es/conocimiento/desfibrilador-bifasico-que-incluye/',
      href_en: '/en/knowledge/desfibrilador-bifasico-que-incluye/',
      label_es: 'Qué incluye el desfibrilador bifásico',
      label_en: 'What the biphasic defibrillator includes',
    },
    {
      href_es: '/es/productos/carro-de-paro-para-reanimacion/',
      href_en: '/en/products/carro-de-paro-para-reanimacion/',
      label_es: 'Carro de paro para reanimación',
      label_en: 'Resuscitation crash cart',
    },
    {
      href_es: '/es/productos/carro-de-emergencias-ref-skr054-et-saikang/',
      href_en: '/en/products/carro-de-emergencias-ref-skr054-et-saikang/',
      label_es: 'Carro de emergencias SKR054-ET',
      label_en: 'SKR054-ET emergency cart',
    },
  ],
  faq: [
    {
      q_es: '¿I-ME vende un DEA en el catálogo?',
      a_es: 'No. El catálogo activo no tiene un DEA. I-ME puede cotizarlo a solicitud. No es un producto disponible en esta página.',
      q_en: 'Does I-ME sell an AED in the catalog?',
      a_en: 'No. The active catalog has no AED. I-ME can quote one on request. It is not an available product on this page.',
    },
    {
      q_es: '¿Cuánto cuesta el desfibrilador bifásico con monitor?',
      a_es: 'No tiene precio en la base. Queda bajo cotización. Marca, modelo y documentación INVIMA se informan en la cotización.',
      q_en: 'How much does the biphasic defibrillator with monitor cost?',
      a_en: 'It has no price in the database. It is on quotation. Brand, model and INVIMA documentation are stated in the quote.',
    },
  ],
  cta: 'whatsapp',
  pendientes_es: [
    'El desfibrilador no tiene precio, PDF ni especificaciones estructuradas.',
    'Marca, modelo y documentación INVIMA del desfibrilador se informan en la cotización.',
    'No hay DEA en el catálogo activo.',
  ],
  pendientes_en: [
    'The defibrillator has no price, PDF or structured specifications.',
    'Brand, model and INVIMA documentation are stated in the quote.',
    'There is no AED in the active catalog.',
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

export const SLUGS_ECG = [
  'electrocardiografo-ref-ecg-12c-advanced',
  'electrocardiografo-12-derivaciones-digital',
  'electrocardiografo-ref-ecg-3-plus-advanced',
  'electrocardiografo-ref-sk-em103-saikang',
  'electrocardiografo-inalambrico-portatil',
] as const;

export const GUIA_ECG: GuiaModelos = {
  id: 'ecg',
  path_es: '/es/electrocardiografos/',
  path_en: '/en/ecg-machines/',
  familia_href_es: '/es/familias/cardiologia/',
  familia_href_en: '/en/families/cardiologia/',
  familia_nombre_es: 'Cardiología',
  familia_nombre_en: 'Cardiology',
  title_es: 'Electrocardiógrafos: modelos y precio | I-ME',
  title_en: 'ECG machines: models and price | I-ME',
  description_es:
    'Electrocardiógrafos en Colombia: canales según la ficha de ECG-12C, ECG-3 Plus y SK-EM103. Precio bajo cotización.',
  description_en:
    'ECG machines in Colombia: channels as stated on the ECG-12C, ECG-3 Plus and SK-EM103 sheets. Price on quotation.',
  h1_es: 'Electrocardiógrafos: modelos y precio en Colombia',
  h1_en: 'ECG machines: models and price in Colombia',
  lead_es:
    'Los canales se copian de la ficha o del PDF. Si la ficha no dice canales, la tabla no los completa. Ningún electrocardiógrafo de esta lista tiene precio en la base.',
  lead_en:
    'Channels are copied from the sheet or the PDF. If the sheet does not state channels, the table does not fill them in. No ECG on this list has a price in the database.',
  columnas_es: ['Canales según ficha', 'Pantalla o impresión', 'Otros datos publicados'],
  columnas_en: ['Channels per sheet', 'Screen or print', 'Other published data'],
  filas: [
    {
      slug: 'electrocardiografo-ref-ecg-12c-advanced',
      parametros_es: 'Ficha y PDF: 3, 6 y 12 canales; 12 derivaciones simultáneas.',
      parametros_en: 'Sheet and PDF: 3, 6 and 12 channels; 12 simultaneous leads.',
      pantalla_es: 'PDF: LCD multicolor 800×600. Registrador térmico integrado.',
      pantalla_en: 'PDF: multicolor LCD 800×600. Built-in thermal recorder.',
      extra_es: 'Catálogo: 420 × 330 × 105 mm; unos 5,0 kg sin papel ni batería.',
      extra_en: 'Catalog: 420 × 330 × 105 mm; about 5.0 kg without paper or battery.',
    },
    {
      slug: 'electrocardiografo-12-derivaciones-digital',
      parametros_es: 'Las especificaciones de esta ficha repiten el modelo ECG-12C y «3, 6 y 12; 12 derivaciones simultáneas».',
      parametros_en: 'The specifications on this sheet repeat model ECG-12C and “3, 6 and 12; 12 simultaneous leads”.',
      pantalla_es: SIN,
      pantalla_en: SIN,
      extra_es: 'Es otra URL del catálogo. Conviene abrir las dos fichas antes de cotizar.',
      extra_en: 'It is another catalog URL. Open both sheets before quoting.',
      nota_es: 'Puede ser un duplicado del ECG-12C. Queda pendiente confirmarlo en el catálogo.',
      nota_en: 'It may be a duplicate of the ECG-12C. Catalog confirmation is pending.',
    },
    {
      slug: 'electrocardiografo-ref-ecg-3-plus-advanced',
      parametros_es: 'Ficha: canales 1 / 3. El PDF dice ECG 1/3 canales y también 12 derivaciones simultáneas.',
      parametros_en: 'Sheet: channels 1 / 3. The PDF says 1/3-channel ECG and also 12 simultaneous leads.',
      pantalla_es: 'Ficha: LCD color de 3,9 pulgadas, 320 × 240.',
      pantalla_en: 'Sheet: 3.9-inch color LCD, 320 × 240.',
      extra_es: 'Catálogo: 300 × 260 × 80 mm; unos 2,5 kg con batería y papel.',
      extra_en: 'Catalog: 300 × 260 × 80 mm; about 2.5 kg with battery and paper.',
    },
    {
      slug: 'electrocardiografo-ref-sk-em103-saikang',
      parametros_es: 'PDF: ECG de 12 canales; 12 derivaciones estándar; adquisición sincrónica de 12 derivaciones.',
      parametros_en: 'PDF: 12-channel ECG; standard 12 leads; synchronous 12-lead acquisition.',
      pantalla_es: 'PDF: LCD color de 7 pulgadas. Papel 215 mm.',
      pantalla_en: 'PDF: 7-inch color LCD. 215 mm paper.',
      extra_es: 'PDF: peso neto 3,5 kg. USB para copiar datos.',
      extra_en: 'PDF: net weight 3.5 kg. USB to copy data.',
      nota_es: 'La descripción corta del catálogo habla de monitor de paciente. El PDF titula el equipo como ECG de 12 canales. La tabla usa el PDF.',
      nota_en: 'The catalog short description talks about a patient monitor. The PDF titles the unit as a 12-channel ECG. The table uses the PDF.',
    },
    {
      slug: 'electrocardiografo-inalambrico-portatil',
      parametros_es: 'La descripción publicada dice ECG de 12 derivaciones inalámbrico. No hay especificaciones estructuradas.',
      parametros_en: 'The published description says wireless 12-lead ECG. There are no structured specifications.',
      pantalla_es: SIN,
      pantalla_en: SIN,
      extra_es: 'La descripción dice transmisión a tablet o PC y almacenamiento de 100 ECG. No hay PDF en la ficha.',
      extra_en: 'The description says transmission to a tablet or PC and storage of 100 ECGs. The sheet has no PDF.',
    },
  ],
  bloques: [
    {
      titulo_es: 'Cómo leer los canales',
      titulo_en: 'How to read the channels',
      parrafos_es: [
        'ECG-12C: la ficha publica 3, 6 y 12 canales. ECG-3 Plus: la ficha publica 1 / 3 canales. SK-EM103: el PDF publica 12 canales. El inalámbrico solo tiene la descripción, sin tabla de especificaciones.',
        'La garantía de fábrica del PDF del fabricante no sustituye el texto de garantía de I-ME que aparece en esta página.',
      ],
      parrafos_en: [
        'ECG-12C: the sheet publishes 3, 6 and 12 channels. ECG-3 Plus: the sheet publishes 1 / 3 channels. SK-EM103: the PDF publishes 12 channels. The wireless unit only has the description, with no specification table.',
        'A manufacturer PDF warranty does not replace the I-ME warranty text on this page.',
      ],
    },
  ],
  enlaces: [
    {
      href_es: '/es/familias/cardiologia/',
      href_en: '/en/families/cardiologia/',
      label_es: 'Familia de cardiología',
      label_en: 'Cardiology family',
    },
    {
      href_es: '/es/conocimiento/holter-vs-ecg/',
      href_en: '/en/knowledge/holter-vs-ecg/',
      label_es: 'Holter y ECG de 12 derivaciones',
      label_en: 'Holter and 12-lead ECG',
    },
    {
      href_es: '/es/desfibriladores-hospitalarios/',
      href_en: '/en/hospital-defibrillators/',
      label_es: 'Desfibriladores hospitalarios',
      label_en: 'Hospital defibrillators',
    },
  ],
  faq: [
    {
      q_es: '¿Cuánto cuesta un electrocardiógrafo?',
      a_es: 'Ninguno de estos modelos tiene precio en la base. Quedan bajo cotización. Para el ECG-12C: consulte con I-ME la documentación regulatoria vigente de la referencia.',
      q_en: 'How much does an ECG machine cost?',
      a_en: 'None of these models has a price in the database. They are on quotation. For the ECG-12C, ask I-ME for the current regulatory documentation of the reference.',
    },
    {
      q_es: '¿Cuántos canales tiene cada equipo?',
      a_es: 'Solo los que escribe su ficha o su PDF. Si la ficha no trae canales, esta página no los inventa.',
      q_en: 'How many channels does each unit have?',
      a_en: 'Only those written on its sheet or PDF. If the sheet has no channel count, this page does not invent one.',
    },
  ],
  cta: 'cotizacion',
  pendientes_es: [
    'Ningún electrocardiógrafo de esta lista tiene precio en la base.',
    'Para el ECG-12C: consulte con I-ME la documentación regulatoria vigente de la referencia.',
    'Electrocardiógrafo 12 derivaciones digital parece duplicar el ECG-12C.',
    'SK-EM103: la descripción del catálogo no coincide con el PDF de ECG de 12 canales.',
    'El electrocardiógrafo inalámbrico no tiene especificaciones ni PDF.',
  ],
  pendientes_en: [
    'No ECG on this list has a price in the database.',
    'For the ECG-12C, ask I-ME for the current regulatory documentation of the reference.',
    'The digital 12-lead electrocardiograph appears to duplicate the ECG-12C.',
    'SK-EM103: the catalog description does not match the 12-channel ECG PDF.',
    'The wireless electrocardiograph has no specifications and no PDF.',
  ],
};

export const SLUGS_ECO_PORTATIL = [
  'sistema-de-ultrasonido-ref-dus-5000-advanced',
  'sistema-de-ultrasonido-ref-dus-5000-plus-advanced',
  'ecografo-portatil-con-wifi-y-dicom',
  'ecografo-color-doppler-diagnostico-vascular',
  'sistema-de-ultrasonido-versatil-ref-dus-6000-advanced',
  'ultrasonido-point-of-care-pocket',
] as const;

export const GUIA_ECOGRAFOS: GuiaModelos = {
  id: 'ecografos',
  path_es: '/es/ecografos-portatiles/',
  path_en: '/en/portable-ultrasound/',
  familia_href_es: '/es/familias/ultrasonido/',
  familia_href_en: '/en/families/ultrasonido/',
  familia_nombre_es: 'Ultrasonido',
  familia_nombre_en: 'Ultrasound',
  title_es: 'Ecógrafos portátiles: modelos y precio | I-ME',
  title_en: 'Portable ultrasound: models and price | I-ME',
  description_es:
    'Ecógrafos portátiles en Colombia: DUS-5000, DUS-5000 Plus y DUS-6000 según ficha y PDF. Precio bajo cotización.',
  description_en:
    'Portable ultrasound in Colombia: DUS-5000, DUS-5000 Plus and DUS-6000 per sheet and PDF. Price on quotation.',
  h1_es: 'Ecógrafos portátiles: modelos y precio en Colombia',
  h1_en: 'Portable ultrasound: models and price in Colombia',
  lead_es:
    'Entran las referencias cuya ficha o PDF dice portátil, compacto o de bolsillo. El DUS-7000 publica una pantalla de 18,5 pulgadas en brazo y no se lista aquí como portátil. Ninguno tiene precio en la base.',
  lead_en:
    'This list includes references whose sheet or PDF says portable, compact or pocket. The DUS-7000 publishes an 18.5-inch arm-mounted screen and is not listed here as portable. None has a price in the database.',
  columnas_es: ['Qué dice la ficha o el PDF', 'Pantalla o puertos', 'Conectividad publicada'],
  columnas_en: ['What the sheet or PDF says', 'Screen or ports', 'Published connectivity'],
  filas: [
    {
      slug: 'sistema-de-ultrasonido-ref-dus-5000-plus-advanced',
      parametros_es: 'PDF: sistema compacto y portátil. Catálogo: Doppler color, de potencia y onda pulsada.',
      parametros_en: 'PDF: compact portable system. Catalog: color, power and pulsed Doppler.',
      pantalla_es: 'Catálogo: modos B, THI, PHI, CFM, PDI, PW, CW y M, entre otros.',
      pantalla_en: 'Catalog: B, THI, PHI, CFM, PDI, PW, CW and M modes, among others.',
      extra_es: 'Catálogo y PDF: DICOM 3.0 con WiFi.',
      extra_en: 'Catalog and PDF: DICOM 3.0 with WiFi.',
    },
    {
      slug: 'sistema-de-ultrasonido-ref-dus-5000-advanced',
      parametros_es: 'PDF: sistema compacto descrito como portátil. Catálogo: compacto y portátil.',
      parametros_en: 'PDF: compact system described as portable. Catalog: compact and portable.',
      pantalla_es: 'Catálogo: TFT-LCD color; 2 puertos de transductor.',
      pantalla_en: 'Catalog: color TFT-LCD; 2 transducer ports.',
      extra_es: 'Catálogo: 2 USB, DICOM 3.0, VGA y video. Batería recargable integrada.',
      extra_en: 'Catalog: 2 USB, DICOM 3.0, VGA and video. Built-in rechargeable battery.',
    },
    {
      slug: 'ecografo-portatil-con-wifi-y-dicom',
      parametros_es: 'El nombre publicado dice portátil. Las especificaciones identifican el modelo DUS-5000 Plus.',
      parametros_en: 'The published name says portable. The specifications identify model DUS-5000 Plus.',
      pantalla_es: 'Las especificaciones repiten los modos del DUS-5000 Plus.',
      pantalla_en: 'The specifications repeat the DUS-5000 Plus modes.',
      extra_es: 'Especificaciones: DICOM 3.0 con WiFi.',
      extra_en: 'Specifications: DICOM 3.0 with WiFi.',
      nota_es: 'Puede ser un duplicado del DUS-5000 Plus. Queda pendiente confirmarlo en el catálogo.',
      nota_en: 'It may be a duplicate of the DUS-5000 Plus. Catalog confirmation is pending.',
    },
    {
      slug: 'ecografo-color-doppler-diagnostico-vascular',
      parametros_es: 'Las especificaciones identifican el modelo DUS-5000 y dicen compacto y portátil.',
      parametros_en: 'The specifications identify model DUS-5000 and say compact and portable.',
      pantalla_es: 'Especificaciones: TFT-LCD color; 2 puertos de transductor.',
      pantalla_en: 'Specifications: color TFT-LCD; 2 transducer ports.',
      extra_es: 'Especificaciones: DICOM 3.0.',
      extra_en: 'Specifications: DICOM 3.0.',
      nota_es: 'Puede ser un duplicado del DUS-5000. Queda pendiente confirmarlo en el catálogo.',
      nota_en: 'It may be a duplicate of the DUS-5000. Catalog confirmation is pending.',
    },
    {
      slug: 'sistema-de-ultrasonido-versatil-ref-dus-6000-advanced',
      parametros_es: 'Catálogo y PDF: dispositivo portátil con teclado alfanumérico plegable.',
      parametros_en: 'Catalog and PDF: portable device with folding alphanumeric keyboard.',
      pantalla_es: 'PDF: TFT-LCD de 12,1 pulgadas; 2 puertos de transductor.',
      pantalla_en: 'PDF: 12.1-inch TFT-LCD; 2 transducer ports.',
      extra_es: 'PDF: 2 USB y DICOM 3.0. Batería recargable integrada.',
      extra_en: 'PDF: 2 USB and DICOM 3.0. Built-in rechargeable battery.',
    },
    {
      slug: 'ultrasonido-point-of-care-pocket',
      parametros_es: 'El nombre publicado dice point-of-care de bolsillo. Las especificaciones identifican el modelo DUS-6000.',
      parametros_en: 'The published name says pocket point-of-care. The specifications identify model DUS-6000.',
      pantalla_es: 'Las especificaciones repiten la pantalla de 12,1 pulgadas del DUS-6000.',
      pantalla_en: 'The specifications repeat the DUS-6000 12.1-inch screen.',
      extra_es: 'La descripción corta habla de sonda para smartphone y batería de 1 hora. Eso no está en las especificaciones.',
      extra_en: 'The short description mentions a smartphone probe and a 1-hour battery. That is not in the specifications.',
      nota_es: 'Hay conflicto entre el nombre, la descripción corta y las especificaciones. Queda pendiente de corregir.',
      nota_en: 'The name, the short description and the specifications conflict. Correction is pending.',
    },
  ],
  bloques: [
    {
      titulo_es: 'Qué queda fuera de esta lista',
      titulo_en: 'What stays off this list',
      parrafos_es: [
        'El DUS-3000 está activo y no tiene PDF cargado. Su descripción corta no dice portátil, así que no entra en esta tabla.',
        'El DUS-7000 publica pantalla LCD de 18,5 pulgadas en brazo articulado y 4 puertos activos. Sigue en la familia de ultrasonido.',
      ],
      parrafos_en: [
        'The DUS-3000 is active and has no PDF loaded. Its short description does not say portable, so it stays off this table.',
        'The DUS-7000 publishes an 18.5-inch LCD on an articulated arm and 4 active ports. It stays in the ultrasound family.',
      ],
    },
  ],
  enlaces: [
    {
      href_es: '/es/familias/ultrasonido/',
      href_en: '/en/families/ultrasonido/',
      label_es: 'Familia de ultrasonido',
      label_en: 'Ultrasound family',
    },
    {
      href_es: '/es/imagenologia/',
      href_en: '/en/imaging/',
      label_es: 'Imagenología',
      label_en: 'Imaging',
    },
    {
      href_es: '/es/productos/sistema-de-ultrasonido-ref-dus-7000-advanced/',
      href_en: '/en/products/sistema-de-ultrasonido-ref-dus-7000-advanced/',
      label_es: 'DUS-7000, no listado como portátil',
      label_en: 'DUS-7000, not listed as portable',
    },
  ],
  faq: [
    {
      q_es: '¿Cuánto cuesta un ecógrafo portátil?',
      a_es: 'Ninguna de estas referencias tiene precio en la base. Quedan bajo cotización. La documentación regulatoria INVIMA de cada referencia se confirma en la cotización.',
      q_en: 'How much does a portable ultrasound cost?',
      a_en: 'None of these references has a price in the database. They are on quotation. INVIMA regulatory documentation for each reference is confirmed in the quote.',
    },
    {
      q_es: '¿El DUS-5000 Plus está en el catálogo?',
      a_es: 'Sí. La ficha Sistema de Ultrasonido DUS-5000 Plus está activa. El PDF lo describe como sistema compacto y portátil, con DICOM 3.0 y WiFi.',
      q_en: 'Is the DUS-5000 Plus in the catalog?',
      a_en: 'Yes. The Ultrasound System DUS-5000 Plus sheet is active. The PDF describes it as a compact portable system, with DICOM 3.0 and WiFi.',
    },
  ],
  cta: 'whatsapp',
  pendientes_es: [
    'Ningún ecógrafo de esta lista tiene precio en la base.',
    'La documentación INVIMA de cada ecógrafo se confirma en la cotización.',
    'Ecógrafo portátil con WiFi y DICOM repite especificaciones del DUS-5000 Plus.',
    'Ecógrafo Color Doppler diagnóstico vascular repite especificaciones del DUS-5000.',
    'Ultrasonido point-of-care pocket: el nombre, la descripción y las especificaciones no coinciden.',
    'DUS-3000 no tiene PDF y no se clasificó como portátil.',
  ],
  pendientes_en: [
    'No scanner on this list has a price in the database.',
    'INVIMA documentation for each scanner is confirmed in the quote.',
    'The portable WiFi DICOM scanner repeats DUS-5000 Plus specifications.',
    'The color Doppler vascular scanner repeats DUS-5000 specifications.',
    'Pocket point-of-care ultrasound: name, description and specifications do not match.',
    'DUS-3000 has no PDF and was not classified as portable.',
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
