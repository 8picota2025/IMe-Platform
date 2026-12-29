/**
 * Contenido de la portada «Recorrido» (ES/EN).
 * Los datos de producto llegan de la base; aquí solo van textos de página y rutas.
 */
import type { Locale } from '../i18n/utils';
import { familyCatalogHref } from '../lib/seo-urls';

interface Enlace {
  href: string;
  label: string;
}

interface Area {
  nombre: string;
  desc: string;
  href: string;
  img: string;
  posicion?: string;
}

interface Servicio {
  nombre: string;
  desc: string;
  img: string;
  /** Encuadre de las fotos verticales: que no se corten caras ni manos. */
  posicion?: string;
  enlace: Enlace;
}

/** Equipos de la baraja, en orden de aparición: uno por familia. */
export const EQUIPOS_PORTADA = [
  'arco-en-c-alc-280-series-ref-alc-280-angell',
  'incubadora-neonatal-ref-a3186-advanced',
  'desfibrilador-bifasico-con-monitor',
  'ventilador-mecanico-uci-adulto-pediatrico',
  'sistema-de-ultrasonido-ref-dus-7000-advanced',
  'maquina-de-anestesia-ref-am-6000-plus-advanced',
  'monitor-de-paciente-ref-m12-biolight',
  'autoclave-ref-t-max-6-tuttnauer',
  'electrocardiografo-ref-ecg-12c-advanced',
  'bomba-de-infusion-ref-ip-200-advanced',
];

const IMG = '/assets/img';
const ROBOTS_ES = '/es/distribuidores-de-robots-e-ingenieria-robotica-en-colombia-y-latinoamerica/';
const ROBOTS_EN = '/en/robot-distributors-and-robotics-engineering-in-colombia-and-latin-america/';

const areas: Record<Locale, Area[]> = {
  es: [
    {
      nombre: 'Cuidados intensivos',
      desc: 'Monitores multiparámetro, centrales de monitoreo y ventilación.',
      href: familyCatalogHref('es', 'monitores'),
      img: `${IMG}/central-monitoreo-multicama.webp`,
    },
    {
      nombre: 'Quirófano',
      desc: 'Mesas, lámparas, electrocirugía y torres de laparoscopia.',
      href: familyCatalogHref('es', 'sala-cirugia'),
      img: `${IMG}/torre-laparoscopia-quirofano-colombia.webp`,
    },
    {
      nombre: 'Imagenología',
      desc: 'Rayos X digital, arcos en C, mamografía y ecografía.',
      href: '/es/imagenologia/',
      img: `${IMG}/imagenologia-radiologia-diagnostica-colombia.webp`,
    },
    {
      nombre: 'Neonatología',
      desc: 'Incubadoras, servocunas y soporte neonatal.',
      href: familyCatalogHref('es', 'neonatologia'),
      img: `${IMG}/monitores-uci-adulto-pediatrica-neonatal.webp`,
      posicion: '100% 50%',
    },
    {
      nombre: 'Esterilización',
      desc: 'Autoclaves y equipos para la central de esterilización.',
      href: '/es/esterilizacion/',
      img: `${IMG}/esterilizacion-central-hospitalaria-colombia.webp`,
    },
  ],
  en: [
    {
      nombre: 'Intensive care',
      desc: 'Multiparameter monitors, central monitoring and ventilation.',
      href: familyCatalogHref('en', 'monitores'),
      img: `${IMG}/central-monitoreo-multicama.webp`,
    },
    {
      nombre: 'Operating room',
      desc: 'Tables, lights, electrosurgery and laparoscopy towers.',
      href: familyCatalogHref('en', 'sala-cirugia'),
      img: `${IMG}/torre-laparoscopia-quirofano-colombia.webp`,
    },
    {
      nombre: 'Imaging',
      desc: 'Digital X-ray, C-arms, mammography and ultrasound.',
      href: '/en/imaging/',
      img: `${IMG}/imagenologia-radiologia-diagnostica-colombia.webp`,
    },
    {
      nombre: 'Neonatology',
      desc: 'Incubators, infant warmers and neonatal support.',
      href: familyCatalogHref('en', 'neonatologia'),
      img: `${IMG}/monitores-uci-adulto-pediatrica-neonatal.webp`,
      posicion: '100% 50%',
    },
    {
      nombre: 'Sterilization',
      desc: 'Autoclaves and equipment for the sterilization unit.',
      href: '/en/sterilization/',
      img: `${IMG}/esterilizacion-central-hospitalaria-colombia.webp`,
    },
  ],
};

const servicios: Record<Locale, Servicio[]> = {
  es: [
    {
      nombre: 'Venta y distribución',
      desc: 'Asesoría técnica antes de comprar, instalación y puesta en marcha.',
      img: `${IMG}/venta-distribucion-equipos-biomedicos-opt.webp`,
      posicion: '50% 42%',
      enlace: { href: '/es/servicios/', label: 'Ver servicios' },
    },
    {
      nombre: 'Soporte técnico',
      desc: 'Mantenimiento preventivo, correctivo y calibración, con repuestos y consumibles originales.',
      img: `${IMG}/soporte-tecnico-especializado-recorte.webp`,
      enlace: { href: '/es/servicios/', label: 'Ver servicios' },
    },
    {
      nombre: 'Financiamiento médico',
      desc: 'Cuotas flexibles y plazos adaptados a cada institución, sujetos a evaluación.',
      img: `${IMG}/asesoramiento-tecnico-especializado-opt.webp`,
      posicion: '50% 60%',
      enlace: { href: '/es/financiacion/', label: 'Ver financiación' },
    },
    {
      nombre: 'Asesoría biomédica',
      desc: 'Diagnóstico del parque tecnológico, plan de renovación y capacitación del personal.',
      img: `${IMG}/asesoramiento-integral-biomedico-recorte.webp`,
      enlace: { href: '/es/servicios/', label: 'Ver servicios' },
    },
  ],
  en: [
    {
      nombre: 'Sales and distribution',
      desc: 'Technical advice before you buy, installation and commissioning.',
      img: `${IMG}/venta-distribucion-equipos-biomedicos-opt.webp`,
      posicion: '50% 42%',
      enlace: { href: '/en/services/', label: 'View services' },
    },
    {
      nombre: 'Technical support',
      desc: 'Preventive and corrective maintenance and calibration, with original parts and consumables.',
      img: `${IMG}/soporte-tecnico-especializado-recorte.webp`,
      enlace: { href: '/en/services/', label: 'View services' },
    },
    {
      nombre: 'Medical financing',
      desc: 'Flexible installments and terms adapted to each institution, subject to evaluation.',
      img: `${IMG}/asesoramiento-tecnico-especializado-opt.webp`,
      posicion: '50% 60%',
      enlace: { href: '/en/financing/', label: 'View financing' },
    },
    {
      nombre: 'Biomedical advisory',
      desc: 'Technology assessment, renewal plan and staff training.',
      img: `${IMG}/asesoramiento-integral-biomedico-recorte.webp`,
      enlace: { href: '/en/services/', label: 'View services' },
    },
  ],
};

const guias: Record<Locale, Enlace[]> = {
  es: [
    { href: '/es/familias/mobiliario/', label: 'Cama hospitalaria eléctrica' },
    { href: '/es/lampara-cialitica/', label: 'Lámpara cielítica' },
    { href: '/es/camillas-medicas/', label: 'Camillas médicas' },
    { href: '/es/esterilizacion/autoclaves-hospitalarios/', label: 'Autoclaves hospitalarios' },
    { href: '/es/familias/ultrasonido/', label: 'Equipos de ultrasonido' },
    { href: '/es/caminadores-para-adultos/', label: 'Caminadores para adultos' },
    { href: '/es/sillas-de-ruedas/', label: 'Sillas de ruedas Konfort Plus' },
    { href: ROBOTS_ES, label: 'Distribuidores de robots en Colombia' },
    { href: '/es/familias/robots/', label: 'Robots humanoides y cuadrúpedos UniX en Colombia' },
    { href: '/es/proyectos/', label: 'Todos los proyectos' },
  ],
  en: [
    { href: '/en/adult-walkers/', label: 'Adult walkers' },
    { href: '/en/wheelchairs/', label: 'Konfort Plus wheelchairs' },
    { href: ROBOTS_EN, label: 'Robot distributors in Colombia' },
    { href: '/en/families/robots/', label: 'UniX humanoid and quadruped robots in Colombia' },
    { href: '/en/projects/', label: 'All projects' },
  ],
};

const textos = {
  es: {
    h1: 'Equipamos cada área de su hospital',
    sub: 'Venta, instalación y soporte técnico de equipos biomédicos para instituciones de salud en Colombia.',
    cotizar: 'Solicitar cotización',
    catalogo: { href: '/es/catalogo/', label: 'Ver catálogo' },
    areas: 'Elija un área y vea sus equipos',
    verEquipos: 'Ver equipos',
    equipos: 'Equipos destacados',
    equiposDesc:
      'Radiología, neonatología, anestesia, monitoreo y esterilización, entre otras áreas. Cada referencia, con su ficha y su documentación por confirmar antes de cotizar.',
    verFicha: 'Ver ficha',
    anterior: 'Equipo anterior',
    siguiente: 'Equipo siguiente',
    productos: '/es/productos/',
    servicios: 'Un solo equipo, de la compra al mantenimiento',
    robotica: 'Robótica para rehabilitar y atender',
    roboticaDesc:
      'Exoesqueletos de marcha y robots de servicio para hospitales y centros de salud.',
    roboticaAlt: 'Paciente en rehabilitación de la marcha con un exoesqueleto',
    roboticaCta: { href: ROBOTS_ES, label: 'Conocer los robots' },
    guias: 'Guías de compra',
    faq: 'Preguntas frecuentes',
    cierre: 'Cuéntenos qué necesita su institución',
    cierreDesc:
      'La documentación CE, FDA o INVIMA de cada referencia se confirma antes de cotizar.',
  },
  en: {
    h1: 'We equip every area of your hospital',
    sub: 'Sales, installation and technical support of biomedical equipment for health institutions in Colombia.',
    cotizar: 'Request a quote',
    catalogo: { href: '/en/catalog/', label: 'View catalog' },
    areas: 'Choose an area and see its equipment',
    verEquipos: 'View equipment',
    equipos: 'Featured equipment',
    equiposDesc:
      'Radiology, neonatology, anesthesia, monitoring and sterilization, among other areas. Each item has its own page, and its documentation is confirmed before we quote.',
    verFicha: 'View details',
    anterior: 'Previous item',
    siguiente: 'Next item',
    productos: '/en/products/',
    servicios: 'One team, from purchase to maintenance',
    robotica: 'Robotics for rehabilitation and care',
    roboticaDesc: 'Gait exoskeletons and service robots for hospitals and health centers.',
    roboticaAlt: 'Patient in gait rehabilitation with an exoskeleton',
    roboticaCta: { href: ROBOTS_EN, label: 'Meet the robots' },
    guias: 'Buying guides',
    faq: 'Frequently asked questions',
    cierre: 'Tell us what your institution needs',
    cierreDesc: 'CE, FDA or INVIMA documentation for each item is confirmed before we quote.',
  },
} satisfies Record<Locale, unknown>;

export function contenidoPortada(locale: Locale) {
  return {
    t: textos[locale],
    areas: areas[locale],
    servicios: servicios[locale],
    guias: guias[locale],
  };
}
