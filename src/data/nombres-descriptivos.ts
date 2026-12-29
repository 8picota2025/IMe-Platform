/**
 * Nombre que dice qué es el equipo cuando el catálogo solo trae un genérico
 * («Equipo hospitalario Ref. GB8e Saikang»). Sirve para el título, el H1 y los listados.
 *
 * El tipo sale de la URL ya publicada o, si la URL también es genérica, de la traducción del
 * nombre en inglés de la misma ficha. No añade funciones, medidas ni usos. Cuando el nombre se
 * corrija en la base de datos deja de actuar solo.
 */
import type { Locale } from '../i18n/utils';

const GENERICO =
  /^(?:Equipo hospitalario|Equipo de esterilización|Cama hospitalaria|Mesa de examen ginecológico u obstétrico)\s+Ref\.?\s+/i;

/** Tipo según el comienzo de la URL (la parte anterior a «-ref-»). */
const TIPO_POR_URL: Record<string, string> = {
  'aspirador-medico': 'Aspirador médico',
  'cama-electrica-para-cuidado-domiciliario': 'Cama eléctrica domiciliaria',
  'cama-hospitalaria-electrica': 'Cama hospitalaria eléctrica',
  'cama-hospitalaria-manual': 'Cama hospitalaria manual',
  'cama-obstetrica-electrica': 'Cama obstétrica eléctrica',
  'cama-pediatrica': 'Cama pediátrica',
  'cama-uci': 'Cama UCI',
  'cama-uci-electrica': 'Cama UCI eléctrica',
  'colchon-hospitalario': 'Colchón hospitalario',
  'collar-cervical': 'Collar cervical',
  'cortina-medica': 'Cortina médica',
  'cuna-hospitalaria': 'Cuna hospitalaria',
  electrocardiografo: 'Electrocardiógrafo',
  'esterilizador-de-vapor': 'Esterilizador de vapor',
  'lampara-de-examen': 'Lámpara de examen',
  'mesa-de-examen-clinica': 'Mesa de examen clínica',
  'mesa-de-examen-ginecologico': 'Mesa de examen ginecológico',
  'mesa-de-noche-hospitalaria': 'Mesa de noche hospitalaria',
  'mesa-de-sobrecama': 'Mesa de sobrecama',
  'mesa-de-terapia-espinal': 'Mesa de terapia espinal',
  'soporte-para-infusion': 'Soporte para infusión',
  'tabla-espinal': 'Tabla espinal',
};

/** URL genérica o equivocada: traducción del nombre en inglés publicado en la misma ficha. */
const TIPO_POR_FICHA: Record<string, string> = {
  // SK-PB021 y SK-PB023 son «Electric chiro table»: la URL dice cama hospitalaria y no lo son.
  'cama-hospitalaria-electrica-ref-sk-pb021-saikang': 'Mesa de terapia espinal eléctrica',
  'cama-hospitalaria-electrica-ref-sk-pb023-saikang': 'Mesa de terapia espinal eléctrica',
  // «GB8e orthopedic traction electric bed».
  'cama-hospitalaria-electrica-ref-gb8e-saikang': 'Cama eléctrica de tracción ortopédica',
  'equipo-hospitalario-ref-a202-saikang': 'Mesa quirúrgica electrohidráulica',
  'equipo-hospitalario-ref-q5k-saikang': 'Cama de diálisis',
  'equipo-hospitalario-ref-sk-ex121-saikang': 'Aspirador médico',
  'equipo-hospitalario-ref-sk-tl011-saikang': 'Grúa de bipedestación',
  'equipo-hospitalario-ref-ske001-10-saikang': 'Sofá',
  'equipo-hospitalario-ref-ske001-16-saikang': 'Sofá plegable individual',
  'equipo-hospitalario-ref-skh034-5-saikang': 'Cubo de residuos móvil',
  'equipo-hospitalario-ref-skh034-saikang': 'Cubo de basura',
  'equipo-hospitalario-ref-skh036-saikang': 'Lavabo de acero inoxidable',
  'equipo-hospitalario-ref-skh041-3-saikang': 'Soporte para infusión',
  'equipo-hospitalario-ref-skh046-1-saikang': 'Tablero de comer telescópico',
  'equipo-hospitalario-ref-skh049-7p-saikang': 'Biombo de resina fenólica',
  'equipo-hospitalario-ref-skh049-saikang': 'Biombo de acero inoxidable',
  'equipo-hospitalario-ref-skh070-saikang': 'Mesa de trabajo',
  'equipo-hospitalario-ref-skh091-saikang': 'Gabinete',
  'equipo-hospitalario-ref-skh098-4-saikang': 'Casillero',
  'equipo-hospitalario-ref-skh201-4-saikang': 'Mesa de sobrecama',
  'equipo-hospitalario-ref-skn001-saikang': 'Recipiente de acero inoxidable',
  'equipo-hospitalario-ref-skn002-gauze-saikang': 'Recipiente para gasas',
  'equipo-hospitalario-ref-skn031-stainless-steel-kidney-dish-saikang':
    'Riñonera de acero inoxidable',
  'equipo-hospitalario-ref-skno31-saikang': 'Riñonera de acero inoxidable',
  'equipo-hospitalario-ref-x20-saikang': 'Mesa de examen pediátrica',
};

export function nombreDescriptivo(
  producto: { slug: string; nombre: string },
  locale: Locale
): string {
  const { slug, nombre } = producto;
  if (locale !== 'es' || !GENERICO.test(nombre)) return nombre;
  const tipo = TIPO_POR_FICHA[slug] ?? TIPO_POR_URL[slug.split('-ref-')[0] ?? ''];
  if (!tipo) return nombre;
  const resto = nombre.replace(GENERICO, '').replace(/_Stainless-Steel-Kidney-Dish/i, '');
  return `${tipo} ${resto}`;
}

/** Aplica el nombre descriptivo a la ficha y a la descripción corta que repite el genérico. */
export function conNombreDescriptivo<
  T extends { slug: string; nombre: string; descripcion_corta: string },
>(producto: T, locale: Locale): T {
  const nombre = nombreDescriptivo(producto, locale);
  if (nombre === producto.nombre) return producto;
  return {
    ...producto,
    nombre,
    descripcion_corta: producto.descripcion_corta.replaceAll(producto.nombre, nombre),
  };
}
