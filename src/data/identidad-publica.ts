/**
 * Hechos públicos de I-ME para la home, Nosotros y los archivos llms.
 * Solo audiencias y líneas que ya tienen página. Sin política de devolución,
 * reembolso o cancelación: el propietario no la entregó.
 */
import type { Locale } from '../i18n/utils';

export interface OfertaPublica {
  label: string;
  href: string;
}

const ROBOTS_ES = '/es/distribuidores-de-robots-e-ingenieria-robotica-en-colombia-y-latinoamerica/';
const ROBOTS_EN = '/en/robot-distributors-and-robotics-engineering-in-colombia-and-latin-america/';
const REPUESTOS = '/es/repuestos-equipos-biomedicos/';

export const OFERTA_PUBLICA: Record<Locale, readonly OfertaPublica[]> = {
  es: [
    { label: 'Imagenología', href: '/es/imagenologia/' },
    { label: 'Esterilización', href: '/es/esterilizacion/' },
    { label: 'Equipos de quirófano', href: '/es/familias/sala-cirugia/' },
    { label: 'Equipos biomédicos', href: '/es/catalogo/' },
    { label: 'Repuestos', href: REPUESTOS },
    { label: 'Robots de servicio y recepción', href: ROBOTS_ES },
    {
      label: 'Registro sanitario INVIMA para fabricantes',
      href: '/es/registro-sanitario-invima-fabricantes/',
    },
  ],
  en: [
    { label: 'Imaging', href: '/en/imaging/' },
    { label: 'Sterilization', href: '/en/sterilization/' },
    { label: 'Operating-room equipment', href: '/en/families/sala-cirugia/' },
    { label: 'Biomedical equipment', href: '/en/catalog/' },
    { label: 'Spare parts', href: REPUESTOS },
    { label: 'Service and reception robots', href: ROBOTS_EN },
    {
      label: 'INVIMA sanitary registration for manufacturers',
      href: '/en/medical-device-registration-colombia/',
    },
  ],
};

export const QUE_ES_IME: Record<Locale, string> = {
  es: 'I-ME (International Medical Enterprise IME S.A.S.) es un distribuidor e importador de equipos biomédicos en Colombia, con sede operativa en Medellín (CR 43 A 1 50).',
  en: 'I-ME (International Medical Enterprise IME S.A.S.) is a distributor and importer of biomedical equipment in Colombia, with its operating office in Medellín (CR 43 A 1 50).',
};

export const PARA_QUIEN_IME: Record<Locale, string> = {
  es: 'Atiende hospitales, clínicas, IPS, laboratorios y consultorios.',
  en: 'It serves hospitals, clinics, IPS, laboratories and practices.',
};

export const QUE_OFRECE_IME: Record<Locale, string> = {
  es: 'El portafolio publicado incluye estas líneas, cada una en su página.',
  en: 'The published range includes these lines, each on its own page.',
};

/** Misma prosa que el bloque visible, más la salvedad regulatoria ya publicada. */
export const DESCRIPCION_ORGANIZACION =
  'International Medical Enterprise IME S.A.S. (I-ME) es un distribuidor e importador de equipos biomédicos en Medellín, Colombia. Atiende hospitales, clínicas, IPS, laboratorios y consultorios. Ofrece imagenología, esterilización, equipos de quirófano y biomédicos, repuestos, robots de servicio y recepción, y el servicio de registro sanitario INVIMA para fabricantes. La documentación regulatoria aplicable se confirma por referencia.';

export const KNOWS_ABOUT_OFERTA = [
  'Imagenología',
  'Esterilización hospitalaria',
  'Equipos de quirófano',
  'Repuestos de equipos biomédicos',
  'Robots de recepción y servicio',
  'Registro sanitario INVIMA para fabricantes',
] as const;

export const DEMO_PROPIETARIO: Record<Locale, string> = {
  es: 'La demostración se ofrece en eventos puntuales o cuando un cliente la solicita con una justificación.',
  en: 'A demonstration is offered at specific events, or when a client requests one with a justification.',
};

export const GARANTIA_PROPIETARIO: Record<Locale, string> = {
  es: 'La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.',
  en: 'The factory warranty covers repair or replacement during the first year after purchase. We also offer repair service for a minimum of five years after the warranty ends.',
};

/** La ficha que ya publica otro plazo no se reescribe. Los repuestos tampoco. */
export const GARANTIA_ALCANCE: Record<Locale, string> = {
  es: 'Si la página del producto publica otra garantía, se mantiene ese texto. El texto de la página de repuestos no cambia.',
  en: 'If the product page publishes a different warranty, that text stands. The spare-parts page keeps its own text.',
};

/**
 * Respaldo de anticipo, entrega y contrato para equipos de alto valor.
 * Complementa la garantía de fábrica. No nombra aseguradora, porcentaje ni plazo.
 * La frase de la entidad aseguradora es la aclaración de Shoky; el resto es su texto.
 */
export const GARANTIA_ANTICIPO_TITULO: Record<Locale, string> = {
  es: 'GARANTÍA Y RESPALDO EN LA COMPRA DE NUESTROS EQUIPOS',
  en: 'WARRANTY AND BACKING IN THE PURCHASE OF OUR EQUIPMENT',
};

export const GARANTIA_ANTICIPO_PARRAFOS: Record<Locale, readonly string[]> = {
  es: [
    'Para compras de equipos cuyo valor sea superior a $10.000.000 COP, nuestra empresa brindará un respaldo adicional para garantizar la tranquilidad y seguridad de nuestros clientes.',
    'Como parte de nuestro compromiso, entregaremos un certificado de garantía de anticipo y cumplimiento, que respalda los recursos entregados por el cliente y nuestro compromiso con la entrega del equipo adquirido, de acuerdo con las condiciones y los plazos establecidos en el contrato.',
    'Ese certificado de garantía de anticipo y cumplimiento está respaldado por una entidad aseguradora.',
    'Adicionalmente, el contrato de compraventa contemplará las condiciones de mantenimiento, servicio técnico y acompañamiento, garantizando el respaldo necesario para el correcto funcionamiento del equipo y la atención posventa.',
    'Nuestro compromiso es ofrecer mucho más que un equipo: brindamos seguridad en su inversión, cumplimiento en la entrega y respaldo durante el proceso de servicio y mantenimiento.',
  ],
  en: [
    'For purchases of equipment valued above COP $10,000,000, our company will provide additional backing to ensure the peace of mind and security of our customers.',
    'As part of our commitment, we will deliver a certificate of advance-payment and performance guarantee, which backs the resources provided by the customer and our commitment to deliver the equipment purchased, in accordance with the conditions and timeframes established in the contract.',
    'That certificate of advance-payment and performance guarantee is backed by an insurance company.',
    'In addition, the sales contract will set out the conditions for maintenance, technical service and support, ensuring the backing needed for the equipment to work properly and for after-sales care.',
    'Our commitment is to offer much more than a piece of equipment: we provide security for your investment, fulfillment in delivery, and backing throughout the service and maintenance process.',
  ],
};

export function markdownGarantiaAnticipo(locale: Locale): string {
  return `## ${GARANTIA_ANTICIPO_TITULO[locale]}\n\n${GARANTIA_ANTICIPO_PARRAFOS[locale].join('\n\n')}`;
}

export function contactoPolitica(locale: Locale): string {
  return locale === 'en' ? '/en/contact/' : '/es/contacto/';
}

export function faqDemo(locale: Locale): { q: string; a: string } {
  const contacto =
    locale === 'en' ? 'https://i-me.com.co/en/contact/' : 'https://i-me.com.co/es/contacto/';
  if (locale === 'en') {
    return {
      q: 'Does I-ME offer a demonstration?',
      a: `${DEMO_PROPIETARIO.en} Ask on the contact page (${contacto}) or by WhatsApp +57 313 724 7353.`,
    };
  }
  return {
    q: '¿I-ME ofrece demostración?',
    a: `${DEMO_PROPIETARIO.es} Puede pedirla en la página de contacto (${contacto}) o por WhatsApp +57 313 724 7353.`,
  };
}

export function faqGarantia(locale: Locale): { q: string; a: string } {
  if (locale === 'en') {
    return {
      q: 'What factory warranty does I-ME publish?',
      a: `${GARANTIA_PROPIETARIO.en} ${GARANTIA_ALCANCE.en}`,
    };
  }
  return {
    q: '¿Cuál es la garantía de fábrica?',
    a: `${GARANTIA_PROPIETARIO.es} ${GARANTIA_ALCANCE.es}`,
  };
}

export function faqPoliticas(locale: Locale): Array<{ q: string; a: string }> {
  return [faqDemo(locale), faqGarantia(locale)];
}
