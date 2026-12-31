/**
 * Subpáginas INVIMA del clúster de fabricantes: clasificación y plazos.
 * Intención distinta del pilar de servicio y del checklist de compra.
 * Cada afirmación regulatoria cita una fuente oficial. No promete aprobación ni calendario.
 */
import type { Locale } from '../i18n/utils';
import type { CampaignOption } from './comercial-landings';

export const INVIMA_CLUSTER_FORM_ANCHOR = 'invima-regulatory-assessment';

export const INVIMA_PILLAR_PATHS = {
  es: '/es/registro-sanitario-invima-fabricantes/',
  en: '/en/medical-device-registration-colombia/',
} as const;

export const INVIMA_CLUSTER_PATHS = {
  classification: {
    es: '/es/conocimiento/clasificacion-riesgo-dispositivos-medicos/',
    en: '/en/medical-device-classification-colombia/',
  },
  timelines: {
    es: '/es/conocimiento/renovacion-modificacion-registro-invima/',
    en: '/en/knowledge/invima-registration-renewal-modification/',
  },
} as const;

export const INVIMA_CLUSTER_UPDATED = '2026-12-29';
export const INVIMA_CLUSTER_AUTHOR = 'I-ME International Medical Enterprise S.A.S.';

export type InvimaClusterKey = keyof typeof INVIMA_CLUSTER_PATHS;

export interface InvimaClusterLink {
  label: string;
  href: string;
}

export interface InvimaClusterSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  note?: string;
}

export interface InvimaClusterFaq {
  q: string;
  a: string;
}

export interface InvimaClusterCopy {
  key: InvimaClusterKey;
  tag: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
  pillarCta: string;
  sections: InvimaClusterSection[];
  faqs: InvimaClusterFaq[];
  sources: InvimaClusterLink[];
  related: InvimaClusterLink[];
  disclaimer: string;
  formTitle: string;
  formIntro: string;
  primaryCta: string;
  whatsappCta: string;
  projectOptions: CampaignOption[];
}

const SOURCES = {
  decreto4725: {
    es: {
      label: 'Decreto 4725 de 2005 (compilación INVIMA)',
      href: 'https://normograma.invima.gov.co/compilacion/docs/decreto_4725_2005.htm',
    },
    en: {
      label: 'Decree 4725 of 2005 (INVIMA compilation)',
      href: 'https://normograma.invima.gov.co/compilacion/docs/decreto_4725_2005.htm',
    },
  },
  decreto582: {
    es: {
      label: 'Decreto 582 de 2017 (compilación INVIMA)',
      href: 'https://normograma.invima.gov.co/normograma/compilacion/docs/decreto_0582_2017.htm',
    },
    en: {
      label: 'Decree 582 of 2017 (INVIMA compilation)',
      href: 'https://normograma.invima.gov.co/normograma/compilacion/docs/decreto_0582_2017.htm',
    },
  },
  decreto019: {
    es: {
      label: 'Decreto 019 de 2012, artículo 35 (Función Pública)',
      href: 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=45322',
    },
    en: {
      label: 'Decree 019 of 2012, article 35 (Función Pública)',
      href: 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=45322',
    },
  },
  invimaDevices: {
    es: {
      label: 'INVIMA — Dispositivos médicos y equipos biomédicos',
      href: 'https://www.invima.gov.co/productos-vigilados/dispositivos-medicos/dispositivos-medicos-equipos-biomedicos',
    },
    en: {
      label: 'INVIMA — Medical devices and biomedical equipment',
      href: 'https://www.invima.gov.co/productos-vigilados/dispositivos-medicos/dispositivos-medicos-equipos-biomedicos',
    },
  },
  invimaFaq: {
    es: {
      label: 'INVIMA — Preguntas frecuentes de dispositivos',
      href: 'https://www.invima.gov.co/node/184',
    },
    en: {
      label: 'INVIMA — Device FAQs',
      href: 'https://www.invima.gov.co/node/184',
    },
  },
  invimaAbc: {
    es: {
      label: 'INVIMA — ABC de dispositivos médicos',
      href: 'https://www.invima.gov.co/biblioteca/download/86991',
    },
    en: {
      label: 'INVIMA — ABC of medical devices',
      href: 'https://www.invima.gov.co/biblioteca/download/86991',
    },
  },
  resolucion4816: {
    es: {
      label: 'Resolución 4816 de 2008 (MinSalud)',
      href: 'https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/DIJ/Resoluci%C3%B3n_4816_de_2008.pdf',
    },
    en: {
      label: 'Resolution 4816 of 2008 (MinSalud)',
      href: 'https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/DE/DIJ/Resoluci%C3%B3n_4816_de_2008.pdf',
    },
  },
  invimaCartilla: {
    es: {
      label: 'INVIMA — Cartilla de diligenciamiento de formularios',
      href: 'https://www.invima.gov.co/biblioteca/download/103705',
    },
    en: {
      label: 'INVIMA — Form completion booklet',
      href: 'https://www.invima.gov.co/biblioteca/download/103705',
    },
  },
} as const;

function relatedFor(locale: Locale, current: InvimaClusterKey): InvimaClusterLink[] {
  const isEn = locale === 'en';
  const items: Array<{
    key: InvimaClusterKey | 'pillar' | 'hub' | 'checklist';
    label: string;
    href: string;
  }> = [
    {
      key: 'pillar',
      label: isEn
        ? 'INVIMA registration service for manufacturers'
        : 'servicio de registro INVIMA para fabricantes',
      href: INVIMA_PILLAR_PATHS[locale],
    },
    {
      key: 'classification',
      label: isEn
        ? 'Medical device classification in Colombia'
        : 'Clasificación de riesgo de dispositivos médicos',
      href: INVIMA_CLUSTER_PATHS.classification[locale],
    },
    {
      key: 'timelines',
      label: isEn
        ? 'INVIMA registration timelines, validity and renewals'
        : 'Renovación y modificación del registro INVIMA',
      href: INVIMA_CLUSTER_PATHS.timelines[locale],
    },
    {
      key: 'checklist',
      label: isEn
        ? 'INVIMA checklist for buying equipment'
        : 'Checklist INVIMA para comprar equipos médicos',
      href: isEn
        ? '/en/knowledge/invima-checklist-buying-medical-equipment/'
        : '/es/conocimiento/checklist-invima-compra-equipos-medicos/',
    },
    {
      key: 'hub',
      label: isEn ? 'INVIMA knowledge hub' : 'Tema INVIMA en el Centro de Conocimiento',
      href: isEn
        ? '/en/knowledge/topic/invima-regulation/'
        : '/es/conocimiento/tema/invima-regulacion/',
    },
  ];
  return items.filter(item => item.key !== current).map(({ label, href }) => ({ label, href }));
}

const PROJECT_OPTIONS: Record<Locale, CampaignOption[]> = {
  es: [
    { value: 'evaluacion_producto', label: 'Evaluación regulatoria de mi producto' },
    { value: 'clasificacion', label: 'Clasificación de riesgo y ruta' },
    { value: 'plazos_renovacion', label: 'Vigencia, renovación o modificación' },
  ],
  en: [
    { value: 'evaluacion_producto', label: 'Regulatory assessment of my product' },
    { value: 'clasificacion', label: 'Risk class and pathway' },
    { value: 'plazos_renovacion', label: 'Validity, renewal or modification' },
  ],
};

const DISCLAIMER: Record<Locale, string> = {
  es: 'Contenido informativo y comercial. No es asesoría legal vinculante ni sustituye el Decreto 4725 de 2005, el Decreto 582 de 2017 ni las instrucciones vigentes de INVIMA o del Ministerio de Salud. I-ME no es INVIMA y no garantiza aprobación, plazos de resolución ni resultados. Consulte siempre las fuentes oficiales antes de radicar.',
  en: 'Informational and commercial content. It is not binding legal advice and does not replace Decree 4725 of 2005, Decree 582 of 2017, or current INVIMA or Ministry of Health instructions. I-ME is not INVIMA and does not guarantee approval, decision timelines or outcomes. Always check the official sources before filing.',
};

function classificationCopy(locale: Locale): InvimaClusterCopy {
  const isEn = locale === 'en';
  return {
    key: 'classification',
    tag: isEn ? 'Manufacturers · Classification' : 'Fabricantes · Clasificación',
    title: isEn
      ? 'Medical device risk classes in Colombia | I-ME'
      : 'Clases de riesgo de dispositivos médicos | I-ME',
    description: isEn
      ? 'How Decree 4725 of 2005 classifies medical devices as I, IIa, IIb or III. This is not the manufacturer filing service or the buyer checklist.'
      : 'Cómo el Decreto 4725 de 2005 clasifica dispositivos médicos en I, IIa, IIb o III. No es el servicio de radicación ni el checklist de compra.',
    h1: isEn
      ? 'How medical devices are classified by risk in Colombia'
      : 'Cómo se clasifican por riesgo los dispositivos médicos en Colombia',
    lead: isEn
      ? 'This guide explains risk classification only: who assigns the class, the four classes, the article 7 rules and published examples. It is not the manufacturer registration service and it is not the buyer checklist for an already marketed model.'
      : 'Esta guía explica solo la clasificación por riesgo: quién asigna la clase, las cuatro clases, las reglas del artículo 7 y ejemplos publicados. No es el servicio de registro para fabricantes ni el checklist del comprador de un modelo ya comercializado.',
    pillarCta: isEn
      ? 'INVIMA registration service for manufacturers'
      : 'servicio de registro INVIMA para fabricantes',
    sections: [
      {
        id: 'who-classifies',
        title: isEn ? 'Who classifies the device?' : '¿Quién clasifica el dispositivo?',
        paragraphs: [
          isEn
            ? 'Article 5 of Decree 4725 of 2005 states that classification is performed by the manufacturer. It is based on potential risks related to use and possible device failure, combining criteria such as duration of contact with the body, degree of invasiveness, and local versus systemic effect.'
            : 'El artículo 5 del Decreto 4725 de 2005 indica que la clasificación la realiza el fabricante. Se fundamenta en los riesgos potenciales relacionados con el uso y el posible fracaso del dispositivo, combinando criterios como la duración del contacto con el cuerpo, el grado de invasión y el efecto local frente al efecto sistémico.',
          isEn
            ? 'Article 6 requires the rules to be applied according to the intended purpose. If several rules apply, the rule that leads to the higher class is used. Software that operates a device or influences its use is placed in the same category as that device.'
            : 'El artículo 6 exige aplicar las reglas según la finalidad prevista. Si aplican varias reglas, se usa la que conduzca a la clasificación más elevada. Los soportes informáticos que manejan un producto o influyen en su uso quedan en la misma categoría de ese producto.',
        ],
      },
      {
        id: 'four-classes',
        title: isEn ? 'The four risk classes' : 'Las cuatro clases de riesgo',
        paragraphs: [
          isEn
            ? 'The same article 5 lists four classes. Class I is low risk and subject to general controls. Class IIa is moderate risk and subject to special manufacturing controls. Class IIb is high risk and subject to special design and manufacturing controls. Class III is very high risk, subject to special controls, and covers devices intended to protect or sustain life, or whose use presents a potential risk of illness or injury.'
            : 'El mismo artículo 5 enumera cuatro clases. La clase I es de bajo riesgo y está sujeta a controles generales. La clase IIa es de riesgo moderado y está sujeta a controles especiales en la fabricación. La clase IIb es de riesgo alto y está sujeta a controles especiales en el diseño y la fabricación. La clase III es de muy alto riesgo, sujeta a controles especiales, y comprende dispositivos destinados a proteger o mantener la vida, o cuyo uso presenta un riesgo potencial de enfermedad o lesión.',
        ],
        bullets: isEn
          ? [
              'Class I — low risk; general controls.',
              'Class IIa — moderate risk; special manufacturing controls.',
              'Class IIb — high risk; special design and manufacturing controls.',
              'Class III — very high risk; special controls; life-support or substantial prevention of health deterioration.',
            ]
          : [
              'Clase I — bajo riesgo; controles generales.',
              'Clase IIa — riesgo moderado; controles especiales en la fabricación.',
              'Clase IIb — riesgo alto; controles especiales en el diseño y la fabricación.',
              'Clase III — muy alto riesgo; controles especiales; soporte vital o prevención sustancial del deterioro de la salud.',
            ],
      },
      {
        id: 'invima-examples',
        title: isEn
          ? 'INVIMA examples of product families'
          : 'Ejemplos de familias de producto publicados por INVIMA',
        paragraphs: [
          isEn
            ? 'INVIMA’s ABC of medical devices publishes illustrative examples by class: surgical instruments and gauze for class I; hypodermic needles and suction equipment for class IIa; a pulmonary ventilator and orthopaedic implants for class IIb; heart valves and pacemakers for class III. INVIMA’s form booklet also uses a stethoscope (class I), a syringe (class IIa), a condom (class IIb) and a pacemaker (class III).'
            : 'El ABC de dispositivos médicos de INVIMA publica ejemplos ilustrativos por clase: instrumental quirúrgico y gasa para clase I; agujas hipodérmicas y equipo de succión para clase IIa; ventilador pulmonar e implantes ortopédicos para clase IIb; válvulas cardiacas y marcapasos para clase III. La cartilla de formularios de INVIMA usa además estetoscopio (clase I), jeringa (clase IIa), preservativo (clase IIb) y marcapasos (clase III).',
          isEn
            ? 'These examples are teaching aids. The class of a specific model still depends on intended purpose and the rules in article 7. A family name used in a hospital catalogue is not, by itself, a classification.'
            : 'Estos ejemplos son ayudas didácticas. La clase de un modelo concreto sigue dependiendo de la finalidad prevista y de las reglas del artículo 7. El nombre de una familia en un catálogo hospitalario no es, por sí solo, una clasificación.',
        ],
        note: isEn
          ? 'Sources: INVIMA ABC of medical devices; INVIMA form booklet; Decree 4725 of 2005, articles 5 to 7.'
          : 'Fuentes: ABC de dispositivos médicos de INVIMA; cartilla de formularios de INVIMA; Decreto 4725 de 2005, artículos 5 a 7.',
      },
      {
        id: 'practice-examples',
        title: isEn ? 'Common classification examples' : 'Ejemplos comunes de clasificación',
        paragraphs: [
          isEn
            ? 'These examples illustrate how a rule and the type of INVIMA act can line up. They do not classify a specific brand or model.'
            : 'Estos ejemplos ilustran cómo pueden alinearse una regla y el tipo de acto INVIMA. No clasifican una marca o un modelo concreto.',
        ],
        bullets: isEn
          ? [
              'AED: class IIb under rule 9, with an EBC marketing permit.',
              'Oxygen concentrator: usually class IIa (rule 11), with a DM sanitary registration. There are exceptions registered as class IIb, some with an EBC marketing permit. The manufacturer declares the class.',
              'Pulse oximeter: usually class IIb with an EBC permit, although rule 10 could place it in class IIa. The manufacturer declares the class.',
            ]
          : [
              'DEA: clase IIb (regla 9), con permiso de comercialización EBC.',
              'Concentrador de oxígeno: por lo general clase IIa (regla 11), con registro sanitario DM. Hay excepciones registradas como clase IIb, algunas con permiso de comercialización EBC. La clase la declara el fabricante.',
              'Oxímetro de pulso: normalmente clase IIb con EBC, aunque por la regla 10 podría ser IIa. La clase la declara el fabricante.',
            ],
        note: isEn
          ? 'The final class is declared by the manufacturer and confirmed by INVIMA. Source: Decree 4725 of 2005, articles 5, 7, 16, 17 and 23.'
          : 'La clase final la declara el fabricante y la confirma el INVIMA. Fuente: Decreto 4725 de 2005, artículos 5, 7, 16, 17 y 23.',
      },
      {
        id: 'rules',
        title: isEn
          ? 'How article 7 rules change the class'
          : 'Cómo las reglas del artículo 7 cambian la clase',
        paragraphs: [
          isEn
            ? 'Article 7 groups rules for non-invasive, invasive, active and special devices. Non-invasive devices start in class I unless a later rule applies. Active diagnostic devices are generally class IIa, and move to class IIb when they monitor vital physiological parameters whose variation could pose an immediate danger to the patient. Active devices that administer or exchange energy in a potentially hazardous way are class IIb. Devices in direct contact with the heart, central circulatory system or central nervous system can reach class III under the invasive and implant rules.'
            : 'El artículo 7 agrupa reglas para dispositivos no invasivos, invasivos, activos y especiales. Los no invasivos parten de la clase I salvo que aplique una regla posterior. Los activos de diagnóstico son, en general, clase IIa, y pasan a clase IIb cuando vigilan parámetros fisiológicos vitales cuya variación pueda representar un peligro inmediato para el paciente. Los activos que administran o intercambian energía de forma potencialmente peligrosa son clase IIb. Los dispositivos en contacto directo con el corazón, el sistema circulatorio central o el sistema nervioso central pueden llegar a clase III según las reglas de invasivos e implantes.',
        ],
      },
      {
        id: 'pathway',
        title: isEn
          ? 'What the class changes in the INVIMA pathway'
          : 'Qué cambia la clase en la ruta INVIMA',
        paragraphs: [
          isEn
            ? 'Articles 16 and 17 of Decree 4725 of 2005 distinguish the act by class for devices that are not controlled-technology equipment: classes IIb and III require a sanitary registration issued after technical and legal review; classes I and IIa require automatic sanitary registration. Controlled-technology biomedical equipment requires a marketing permit under article 23, regardless of a simplified reading of class alone.'
            : 'Los artículos 16 y 17 del Decreto 4725 de 2005 distinguen el acto según la clase para dispositivos que no sean de tecnología controlada: las clases IIb y III requieren registro sanitario expedido tras evaluación técnica y legal; las clases I y IIa requieren registro sanitario automático. El equipo biomédico de tecnología controlada requiere permiso de comercialización según el artículo 23, con independencia de una lectura simplificada solo por clase.',
          isEn
            ? 'INVIMA’s form booklet summarises the same split: classes I and IIa follow automatic sanitary registration; classes IIb and III follow non-automatic sanitary registration or a marketing permit. The booklet is guidance; the decree remains the binding text.'
            : 'La cartilla de formularios de INVIMA resume la misma distinción: las clases I y IIa siguen registro sanitario automático; las clases IIb y III siguen registro sanitario no automático o permiso de comercialización. La cartilla es una guía; el decreto sigue siendo el texto vinculante.',
        ],
      },
      {
        id: 'ime-role',
        title: isEn ? 'How I-ME can help' : 'Cómo puede acompañar I-ME',
        paragraphs: [
          isEn
            ? 'I-ME can review the intended purpose, available documents and a working class hypothesis against the decree and INVIMA guidance. That review is preparatory. INVIMA remains the authority that evaluates the filing. I-ME does not assign a binding class and does not guarantee that a filing will be accepted.'
            : 'I-ME puede revisar la finalidad prevista, los documentos disponibles y una hipótesis de trabajo de clase frente al decreto y a las guías de INVIMA. Esa revisión es preparatoria. INVIMA sigue siendo la autoridad que evalúa la radicación. I-ME no asigna una clase vinculante y no garantiza que una solicitud sea aceptada.',
        ],
      },
    ],
    faqs: [
      {
        q: isEn
          ? 'Does every patient monitor have the same class?'
          : '¿Todo monitor de paciente tiene la misma clase?',
        a: isEn
          ? 'No. Classification follows intended purpose and article 7. INVIMA’s booklet uses a vital-signs monitor as an example of an active device, but the class still depends on the monitoring function and the applicable rule. Confirm the model against the decree.'
          : 'No. La clasificación sigue la finalidad prevista y el artículo 7. La cartilla de INVIMA usa el monitor de signos vitales como ejemplo de dispositivo activo, pero la clase sigue dependiendo de la función de vigilancia y de la regla aplicable. Confirme el modelo frente al decreto.',
      },
      {
        q: isEn
          ? 'Is class I free of INVIMA registration?'
          : '¿La clase I queda exenta de registro INVIMA?',
        a: isEn
          ? 'No. Article 17 requires automatic sanitary registration for classes I and IIa that are not controlled technology. INVIMA’s ABC states that, as a rule, a medical device is not exempt from sanitary registration, with the specific exceptions named in that booklet.'
          : 'No. El artículo 17 exige registro sanitario automático para las clases I y IIa que no sean de tecnología controlada. El ABC de INVIMA indica que, como regla, un dispositivo médico no está exento de registro sanitario, con las excepciones que ese mismo documento nombra.',
      },
      {
        q: isEn
          ? 'Can I-ME guarantee the class INVIMA will accept?'
          : '¿I-ME puede garantizar la clase que aceptará INVIMA?',
        a: isEn
          ? 'No. The manufacturer proposes the classification. INVIMA evaluates the filing. I-ME can help organise the analysis and the dossier.'
          : 'No. El fabricante propone la clasificación. INVIMA evalúa la radicación. I-ME puede ayudar a ordenar el análisis y el expediente.',
      },
    ],
    sources: [
      SOURCES.decreto4725[locale],
      SOURCES.invimaDevices[locale],
      SOURCES.invimaAbc[locale],
      SOURCES.invimaCartilla[locale],
      SOURCES.invimaFaq[locale],
    ],
    related: relatedFor(locale, 'classification'),
    disclaimer: DISCLAIMER[locale],
    formTitle: isEn ? 'Request a regulatory assessment' : 'Solicitar evaluación regulatoria',
    formIntro: isEn
      ? 'Share the device name, intended use, country of manufacture and available documents. An advisor replies with scope and next step. This is not an INVIMA decision.'
      : 'Indique nombre del dispositivo, uso previsto, país de fabricación y documentos disponibles. Un asesor responde con alcance y siguiente paso. Esto no es una decisión de INVIMA.',
    primaryCta: isEn ? 'Request a regulatory assessment' : 'Solicitar evaluación regulatoria',
    whatsappCta: isEn ? 'WhatsApp +57 313 724 7353' : 'WhatsApp +57 313 724 7353',
    projectOptions: PROJECT_OPTIONS[locale],
  };
}

function timelinesCopy(locale: Locale): InvimaClusterCopy {
  const isEn = locale === 'en';
  return {
    key: 'timelines',
    tag: isEn ? 'Manufacturers · Validity' : 'Fabricantes · Vigencia',
    title: isEn
      ? 'INVIMA validity, renewal and modification rules | I-ME'
      : 'Vigencia, renovación y modificación INVIMA | I-ME',
    description: isEn
      ? 'Ten-year validity, the three-month renewal window and automatic modifications under Decrees 4725 and 582. Not the filing service or the buyer checklist.'
      : 'Vigencia, renovación y modificación del registro INVIMA. No es el servicio de radicación ni el checklist.',
    h1: isEn
      ? 'INVIMA registration validity, renewal and modification rules'
      : 'Reglas de vigencia, renovación y modificación del registro INVIMA',
    lead: isEn
      ? 'This guide covers what happens after an INVIMA act exists: statutory validity, renewal, modification and later review. It is not the manufacturer registration service and it is not the checklist for buying equipment. Any figures below are legal references. I-ME does not promise a decision date, a fee or an approval.'
      : 'Esta guía cubre lo que ocurre cuando ya existe un acto INVIMA: vigencia legal, renovación, modificación y revisión posterior. No es el servicio de registro para fabricantes ni el checklist para comprar equipos. Cualquier cifra siguiente es una referencia legal. I-ME no promete una fecha de decisión, una tarifa ni una aprobación.',
    pillarCta: isEn
      ? 'INVIMA registration service for manufacturers'
      : 'servicio de registro INVIMA para fabricantes',
    sections: [
      {
        id: 'statutory-terms',
        title: isEn
          ? 'Statutory terms published for a complete filing'
          : 'Términos legales publicados para una radicación completa',
        paragraphs: [
          isEn
            ? 'INVIMA’s medical-device page publishes these terms: classes I and IIa, 2 business days following filing; classes IIb and III, 90 business days following filing. Decree 4725 of 2005 specifies the starting point: for automatic registration, article 22 provides that, when all requirements are met, INVIMA issues the act within two (2) days following evaluation of the documents; for classes IIb and III, article 21, paragraph 2, amended by Decree 582 of 2017, sets ninety (90) business days once all technical and legal requirements are in place. These are legal terms for INVIMA, not an I-ME delivery timeline.'
            : 'La página de dispositivos médicos de INVIMA publica estos términos: clases I y IIa, 2 días hábiles siguientes a la radicación; clases IIb y III, 90 días hábiles siguientes a la radicación. El Decreto 4725 de 2005 precisa el punto de partida: para el registro automático, el artículo 22 dispone que, cuando se cumpla con todos los requisitos, INVIMA expide el acto dentro de los dos (2) días siguientes a la evaluación de los documentos; para las clases IIb y III, el artículo 21, parágrafo 2, modificado por el Decreto 582 de 2017, fija noventa (90) días hábiles una vez se cuente con la totalidad de los requisitos técnicos y legales. Son términos legales para INVIMA, no un plazo de entrega de I-ME.',
          isEn
            ? 'Those texts describe legal terms. They assume a complete filing. Preparation, translations, apostille, information requests and later review sit outside that published term. I-ME does not convert those terms into a delivery date.'
            : 'Esos textos describen términos legales. Presuponen una radicación completa. La preparación, las traducciones, la apostilla, los requerimientos y la revisión posterior quedan fuera de ese término publicado. I-ME no convierte esos términos en una fecha de entrega.',
        ],
      },
      {
        id: 'validity',
        title: isEn ? 'Validity of the act' : 'Vigencia del acto',
        paragraphs: [
          isEn
            ? 'Article 31 of Decree 4725 of 2005 states that sanitary registrations and marketing permits are valid for ten (10) years from the date of the administrative act. INVIMA’s FAQ table repeats that ten-year validity for medical devices and biomedical equipment under the same article. The holder may request cancellation at any time.'
            : 'El artículo 31 del Decreto 4725 de 2005 indica que los registros sanitarios y permisos de comercialización tienen una vigencia de diez (10) años contados a partir de la expedición del acto administrativo. La tabla de preguntas frecuentes de INVIMA reitera esa vigencia de diez años para dispositivos médicos y equipos biomédicos según el mismo artículo. El titular puede solicitar la cancelación en cualquier momento.',
          isEn
            ? 'Article 46 adds a commercialisation duty: holders of sanitary registrations and marketing permits granted after the decree entered into force have thirty-six (36) months, counted from the act that granted them, to market the product. If the product is not marketed in that term, the registration or permit is cancelled automatically. If for fully justified reasons the holder cannot comply, the holder must state this to INVIMA within the month following expiry of the term, and INVIMA may, only once, set a new term by reasoned resolution.'
            : 'El artículo 46 añade un deber de comercialización: los titulares de registros sanitarios y permisos de comercialización otorgados a partir de la vigencia del decreto disponen de treinta y seis (36) meses, contados desde el acto que los concedió, para comercializar el producto. Si no se comercializa en ese término, el registro o permiso se cancela automáticamente. Si por motivos plenamente justificados el titular no puede cumplir, debe manifestarlo ante INVIMA dentro del mes siguiente al vencimiento del plazo, y INVIMA puede, por una sola vez, fijar un nuevo término mediante resolución motivada.',
        ],
      },
      {
        id: 'renewal',
        title: isEn ? 'Renewal' : 'Renovación',
        paragraphs: [
          isEn
            ? 'Article 32 requires the renewal request to be filed with INVIMA three (3) months before expiry. A request filed outside that term is processed as a new application. Renewed acts keep the original number followed by R and a sequence number. If the registration expires without a renewal request, the product may not be imported or manufactured, as applicable. INVIMA may grant a period of no more than six (6) months to dispose of remaining stock.'
            : 'El artículo 32 exige radicar la renovación ante INVIMA con tres (3) meses de anterioridad al vencimiento. Una solicitud fuera de ese término se tramita como nueva solicitud. Los actos renovados conservan el número inicial seguido de la letra R y un consecutivo. Si el registro vence sin solicitud de renovación, el producto no puede importarse ni fabricarse, según el caso. INVIMA puede dar un plazo no superior a seis (6) meses para disponer de existencias.',
          isEn
            ? 'Decree 582 of 2017 states that renewal of class I and IIa registrations follows the automatic procedure, while class IIb and III renewals follow the general procedure in article 21. Decree 019 of 2012, article 35, states that if a renewal is requested within the legal term and with all required documents, the permit is understood as extended until the authority issues a decision.'
            : 'El Decreto 582 de 2017 indica que la renovación de registros de clases I y IIa sigue el procedimiento automático, mientras que las renovaciones de clases IIb y III siguen el procedimiento general del artículo 21. El Decreto 019 de 2012, artículo 35, indica que si la renovación se solicita dentro del plazo legal y con todos los requisitos, el permiso se entiende prorrogado hasta que la entidad decida de fondo.',
        ],
      },
      {
        id: 'modifications',
        title: isEn ? 'Modifications' : 'Modificaciones',
        paragraphs: [
          isEn
            ? 'Decree 582 of 2017 replaced article 30. Modification requests for sanitary registrations and marketing permits are processed automatically, using the term in article 22(b), with later review of the supporting documents. INVIMA may approve a modification when the applicant shows that the change does not affect safety and effectiveness.'
            : 'El Decreto 582 de 2017 sustituyó el artículo 30. Las solicitudes de modificación de registros sanitarios y permisos de comercialización se surten de manera automática, con el plazo del literal b) del artículo 22 y revisión posterior de los documentos. INVIMA puede aprobar una modificación cuando el solicitante demuestre que el cambio no afecta la seguridad y la efectividad.',
          isEn
            ? 'The same article prohibits modification when there is a significant change that may affect safety and effectiveness, or when the change involves design, chemical composition of the material, energy source or manufacturing processes. In those cases a new filing may be required. INVIMA’s FAQ states that assignment of a sanitary registration is processed as an automatic holder-change modification and that the registration must be in force. Article 30, replaced by Decree 582 of 2017, provides that modification requests are processed automatically.'
            : 'El mismo artículo prohíbe modificar cuando hay un cambio significativo que pueda afectar la seguridad y la efectividad, o cuando el cambio implica diseño, composición química del material, fuente de energía o procesos de manufactura. En esos casos puede exigirse una nueva solicitud. Las preguntas frecuentes de INVIMA indican que la cesión de un registro sanitario se realiza mediante la modificación automática de cambio de titular y que el estado del registro debe ser vigente. El artículo 30, sustituido por el Decreto 582 de 2017, dispone que las modificaciones se surten de manera automática.',
        ],
      },
      {
        id: 'after-grant',
        title: isEn ? 'After the act is granted' : 'Después de otorgado el acto',
        paragraphs: [
          isEn
            ? 'Automatic registration remains subject to later inspection. Article 22 allows INVIMA to request additional information once. The applicant then has ninety (90) business days to respond. If the information is not filed, the registration is suspended and, after three months without correction, cancelled.'
            : 'El registro automático sigue sujeto a inspección posterior. El artículo 22 permite a INVIMA pedir información adicional por una sola vez. El interesado tiene entonces noventa (90) días hábiles para responder. Si no se allega, el registro queda suspendido y, transcurridos tres meses sin corrección, se cancela.',
          isEn
            ? 'According to INVIMA’s FAQ, an IPS may continue using biomedical equipment whose registration or permit has expired if it was sold before expiry, provided it ensures calibration verification, maintenance, supplies and spare parts, and uses the equipment according to the manufacturer’s manual. The IPS must be able to provide the purchase invoice showing that it acquired the equipment while the registration or permit was in force.'
            : 'Según las preguntas frecuentes de INVIMA, una IPS puede seguir usando un equipo biomédico cuyo registro o permiso esté vencido si fue vendido antes del vencimiento, siempre que garantice la verificación de calibración, el mantenimiento, los insumos y repuestos, y lo use según el manual del fabricante. La IPS debe poder aportar la factura de compra que muestre que lo adquirió con el registro o permiso vigente.',
        ],
      },
      {
        id: 'ime-role',
        title: isEn ? 'How I-ME can help' : 'Cómo puede acompañar I-ME',
        paragraphs: [
          isEn
            ? 'I-ME can help map the current act, the renewal window and whether a planned change looks like a modification or a new filing. The authority decides the application. I-ME does not promise a decision date.'
            : 'I-ME puede ayudar a ubicar el acto vigente, la ventana de renovación y si un cambio previsto se parece a una modificación o a una nueva solicitud. La autoridad decide el trámite. I-ME no promete una fecha de decisión.',
        ],
      },
    ],
    faqs: [
      {
        q: isEn
          ? 'Does a 10-year validity mean the product can be sold without further duties?'
          : '¿La vigencia de 10 años permite vender sin más deberes?',
        a: isEn
          ? 'No. Validity is one rule. Holders also have commercialisation and labelling duties, technovigilance (article 61 of Decree 4725 of 2005 and Resolution 4816 of 2008) and information reports (article 88 of Decree 4725 of 2005). Confirm the current act in INVIMA’s public consultation.'
          : 'No. La vigencia es una regla. Los titulares también tienen deberes de comercialización y etiquetado, tecnovigilancia (artículo 61 del Decreto 4725 de 2005 y Resolución 4816 de 2008) y reportes de información (artículo 88 del Decreto 4725 de 2005). Confirme el acto vigente en la consulta pública de INVIMA.',
      },
      {
        q: isEn
          ? 'What happens if renewal is filed late?'
          : '¿Qué ocurre si la renovación se radica tarde?',
        a: isEn
          ? 'Article 32 states that a renewal filed outside the three-month term is processed as a new application. If the act has already expired without a timely request, import or manufacture, as applicable, cannot continue, and remaining stock is subject to INVIMA’s disposal period of up to six months.'
          : 'El artículo 32 indica que una renovación fuera del término de tres meses se tramita como nueva solicitud. Si el acto ya venció sin solicitud oportuna, no puede continuar la importación o fabricación, según el caso, y las existencias quedan sujetas al plazo de disposición de hasta seis meses que fije INVIMA.',
      },
      {
        q: isEn
          ? 'Does I-ME guarantee INVIMA will decide within the statutory term?'
          : '¿I-ME garantiza que INVIMA decidirá dentro del término legal?',
        a: isEn
          ? 'No. The published terms are legal references for a complete filing. I-ME does not control INVIMA’s calendar and does not promise a decision date.'
          : 'No. Los términos publicados son referencias legales para una radicación completa. I-ME no controla el calendario de INVIMA y no promete una fecha de decisión.',
      },
    ],
    sources: [
      SOURCES.decreto4725[locale],
      SOURCES.decreto582[locale],
      SOURCES.decreto019[locale],
      SOURCES.invimaDevices[locale],
      SOURCES.invimaFaq[locale],
      SOURCES.resolucion4816[locale],
    ],
    related: relatedFor(locale, 'timelines'),
    disclaimer: DISCLAIMER[locale],
    formTitle: isEn ? 'Request a regulatory assessment' : 'Solicitar evaluación regulatoria',
    formIntro: isEn
      ? 'Share the registration number if you have one, the expiry date, and the change you need to make. An advisor replies with scope. This is not an INVIMA decision.'
      : 'Indique el número de registro si lo tiene, la fecha de vencimiento y el cambio que necesita. Un asesor responde con alcance. Esto no es una decisión de INVIMA.',
    primaryCta: isEn ? 'Request a regulatory assessment' : 'Solicitar evaluación regulatoria',
    whatsappCta: 'WhatsApp +57 313 724 7353',
    projectOptions: PROJECT_OPTIONS[locale],
  };
}

export function getInvimaClusterCopy(key: InvimaClusterKey, locale: Locale): InvimaClusterCopy {
  if (key === 'classification') return classificationCopy(locale);
  return timelinesCopy(locale);
}

export function invimaClusterIndexLinks(locale: Locale): InvimaClusterLink[] {
  const isEn = locale === 'en';
  return [
    {
      label: isEn
        ? 'How medical devices are classified by risk'
        : 'Cómo se clasifican por riesgo los dispositivos médicos',
      href: INVIMA_CLUSTER_PATHS.classification[locale],
    },
    {
      label: isEn
        ? 'INVIMA validity, renewal and modification rules'
        : 'Reglas de vigencia, renovación y modificación INVIMA',
      href: INVIMA_CLUSTER_PATHS.timelines[locale],
    },
  ];
}
