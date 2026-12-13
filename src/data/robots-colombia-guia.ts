/** Fichas de robots de servicio enlazadas desde la guía. Todas bajo cotización. */
export const SLUGS_ROBOTS_GUIA = [
  'padbot-x3-robot-recepcion-ref-padbot-x3-padbot',
  'padbot-x2-robot-servicio-interactivo-ref-padbot-x2-padbot',
  'cruzr-robot-comercial-inteligente-ref-cruzr-ahuman-future-ahuman-future',
  'padbot-p2-robot-comunicacion-ref-padbot-p2-padbot',
  'padbot-w3s-robot-delivery-alimentos-ref-padbot-w3s-padbot',
  'padbot-w2-robot-delivery-institucional-ref-padbot-w2-padbot',
  'c3-robot-limpieza-autonoma-ref-c3-cleaning-robot',
  'padbot-t2-robot-educativo-social-ref-padbot-t2-padbot',
  'unix-wanda-2-0-pro-robot-humanoide-ref-wanda-2-0-pro-unix',
  'unix-panther-pro-robot-humanoide-ref-panther-pro-unix',
  'unix-pioneer-h-robot-cuadrupedo-ref-pioneer-h-unix',
] as const;

export const SLUG_GUIA_ROBOTS = 'robots-en-colombia';
export const SLUG_GUIA_ROBOTS_EN = 'robots-in-colombia';

export function esFichaRobotGuia(slug: string): boolean {
  return (SLUGS_ROBOTS_GUIA as readonly string[]).includes(slug);
}

export function esGuiaRobots(slug: string): boolean {
  return slug === SLUG_GUIA_ROBOTS || slug === SLUG_GUIA_ROBOTS_EN;
}

const NOMBRES_ROBOTS_GUIA = [
  'PadBot X3',
  'PadBot X2',
  'Cruzr',
  'PadBot P2',
  'PadBot W3s',
  'PadBot W2',
  'C3',
  'PadBot T2',
  'UniX Wanda 2.0 Pro',
  'UniX Panther Pro',
  'UniX Pioneer H',
] as const;

export function itemsRobotsGuia(locale: 'es' | 'en'): Array<{ name: string; url: string }> {
  const segmento = locale === 'en' ? '/en/products/' : '/es/productos/';
  return SLUGS_ROBOTS_GUIA.map((slug, index) => ({
    name: NOMBRES_ROBOTS_GUIA[index] ?? slug,
    url: `https://i-me.com.co${segmento}${slug}/`,
  }));
}
