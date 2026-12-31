/**
 * Lista de dotación por servicio. Solo slugs activos del catálogo.
 * Biombo, atril suelto y oxímetro no están publicados: no se enlazan.
 */

export interface LineaDotacion {
  slug: string;
  uso_es: string;
  uso_en: string;
}

export interface GrupoDotacion {
  id: 'consultorio' | 'urgencias' | 'hospitalizacion';
  titulo_es: string;
  titulo_en: string;
  intro_es: string;
  intro_en: string;
  lineas: LineaDotacion[];
}

export const GRUPOS_DOTACION: GrupoDotacion[] = [
  {
    id: 'consultorio',
    titulo_es: 'Consultorio',
    titulo_en: 'Consulting room',
    intro_es:
      'Referencias de mobiliario y medición que el catálogo ya publica para un consultorio. La lista no sustituye el manual de habilitación del servicio.',
    intro_en:
      'Furniture and measurement references the catalog already publishes for a consulting room. The list does not replace the service habilitation manual.',
    lineas: [
      {
        slug: 'mesa-de-examen-clinica-ref-x09-saikang',
        uso_es: 'Mesa de examen para la consulta.',
        uso_en: 'Examination table for the consulting room.',
      },
      {
        slug: 'lampara-de-examen-ref-sk-lly400z-saikang',
        uso_es: 'Lámpara de examen.',
        uso_en: 'Examination lamp.',
      },
      {
        slug: 'tensiometro-digital-carditek-vital-ref-cdk-bpm-65r',
        uso_es: 'Tensiómetro digital de brazo.',
        uso_en: 'Upper-arm digital blood pressure monitor.',
      },
      {
        slug: 'bascula-corporal-ref-zt-120-perlong',
        uso_es: 'Báscula corporal.',
        uso_en: 'Body scale.',
      },
      {
        slug: 'cortina-medica-ref-sk-cl001-saikang',
        uso_es: 'Cortina médica para separar el área de examen.',
        uso_en: 'Medical curtain to separate the examination area.',
      },
    ],
  },
  {
    id: 'urgencias',
    titulo_es: 'Urgencias',
    titulo_en: 'Emergency',
    intro_es:
      'Referencias de traslado y reanimación publicadas en el catálogo. El desfibrilador y los monitores se cotizan en sus propias familias.',
    intro_en:
      'Transfer and resuscitation references published in the catalog. Defibrillators and monitors are quoted in their own families.',
    lineas: [
      {
        slug: 'carro-de-paro-para-reanimacion',
        uso_es: 'Carro de paro.',
        uso_en: 'Code cart.',
      },
      {
        slug: 'camilla-de-traslado-ref-skb037-saikang',
        uso_es: 'Camilla de traslado.',
        uso_en: 'Transfer stretcher.',
      },
      {
        slug: 'camilla-plegable-ref-skb1a01-saikang',
        uso_es: 'Camilla plegable.',
        uso_en: 'Folding stretcher.',
      },
      {
        slug: 'tensiometro-digital-carditek-smart-ref-cdk-bpm-66ep',
        uso_es: 'Tensiómetro digital de brazo.',
        uso_en: 'Upper-arm digital blood pressure monitor.',
      },
    ],
  },
  {
    id: 'hospitalizacion',
    titulo_es: 'Hospitalización',
    titulo_en: 'Inpatient ward',
    intro_es:
      'Referencias de mobiliario de habitación publicadas en el catálogo. Las camas hospitalarias tienen su propia página y no se mezclan en esta lista.',
    intro_en:
      'Room furniture references published in the catalog. Hospital beds have their own page and are not mixed into this list.',
    lineas: [
      {
        slug: 'mesa-de-noche-hospitalaria-ref-sks025-saikang',
        uso_es: 'Mesa de noche hospitalaria.',
        uso_en: 'Hospital bedside table.',
      },
      {
        slug: 'camilla-de-hospital-skb037-b-ref-skb037b-saikang',
        uso_es: 'Camilla de hospital.',
        uso_en: 'Hospital stretcher.',
      },
      {
        slug: 'camilla-manual-ref-st-100-advanced',
        uso_es: 'Camilla manual. La ficha indica atril de suero incluido en esa referencia.',
        uso_en: 'Manual stretcher. The sheet states an IV pole included on that reference.',
      },
      {
        slug: 'cortina-medica-ref-sk-cl514-saikang',
        uso_es: 'Cortina médica.',
        uso_en: 'Medical curtain.',
      },
    ],
  },
];

export function slugsDotacion(): string[] {
  return [...new Set(GRUPOS_DOTACION.flatMap(grupo => grupo.lineas.map(linea => linea.slug)))];
}
