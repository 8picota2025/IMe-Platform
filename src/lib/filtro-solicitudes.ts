/**
 * Admisión de solicitudes públicas (formulario de contacto, lista de cotización,
 * carrito y MCP de clientes). No se usa en `/comercial` ni en el admin: el equipo
 * sí cotiza conceptos fuera de catálogo (tasas INVIMA, fletes, instalación).
 *
 * Dos reglas: los productos tienen que existir y estar activos en el catálogo, y el
 * texto no puede ser una oferta no solicitada. Cada patrón describe a alguien que
 * NOS vende algo; un comprador no lo escribe. No añadir palabras ambiguas en este
 * sector: «proveedor», «fabricante», «marketplace», «posicionamiento» o un enlace en
 * la firma aparecen en solicitudes legítimas.
 */

export type MotivoSpam =
  | 'posicionamiento_web'
  | 'alta_en_directorios'
  | 'falsa_invitacion_proveedor'
  | 'enlace_afiliado'
  | 'servicios_no_solicitados'
  | 'apuestas_o_cripto';

const PATRONES: ReadonlyArray<readonly [MotivoSpam, RegExp]> = [
  [
    'posicionamiento_web',
    /\bback-?links?\b|\bguest posts?\b|\blink building\b|\bseo (services?|agency|expert|packages?)\b|\b(servicios?|agencia|experto|paquetes?)( de| en)? seo\b|\bposicionamiento (web|seo|en google)\b|\brank(ing)? (higher |#?1 )?(on|in) google\b/,
  ],
  [
    'alta_en_directorios',
    /\bsubmit\b[^.]{0,60}\bdirector(y|ies)\b|\b\d+ (live )?listings?\b|\blistings? guaranteed\b/,
  ],
  [
    'falsa_invitacion_proveedor',
    /\bregister as a potential vendor\b|\bvendor questionnaire\b|\bpotential vendor and partner\b/,
  ],
  ['enlace_afiliado', /https?:\/\/\S*(\/aff\b|[?&]aff(iliate)?(_id)?=)/],
  [
    'servicios_no_solicitados',
    /\b(disen\w+|produc\w+|fabric\w+) (y \w+ )?stands\b|\bnecesitas un stand\b|\b(web|website|mobile app) (design|development|redesign) (services?|company|agency|team)\b|\b(diseno|desarrollo) de (paginas|sitios) web\b|\blead generation (services?|agency|company)\b|\bcold (email|calling|outreach)\b/,
  ],
  [
    'apuestas_o_cripto',
    /\b(online casino|casino online|sports betting|apuestas deportivas)\b|\b(crypto|bitcoin|forex) (investment|trading|inversion)\b|\binvertir en (cripto\w*|bitcoin|forex)\b/,
  ],
];

const plano = (texto: string) =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ');

/** Motivo por el que el texto es una oferta no solicitada, o null si se admite. */
export function detectarSpam(...textos: Array<string | null | undefined>): MotivoSpam | null {
  const texto = plano(textos.filter(Boolean).join('\n'));
  return PATRONES.find(([, patron]) => patron.test(texto))?.[0] ?? null;
}

export const SLUG_CATALOGO_RE = /^[a-z0-9-]{1,200}$/;

/** Productos pedidos que no están en el catálogo activo (o llegan sin identificar). */
export function productosNoListados<T extends { slug: string }>(
  pedidos: readonly T[],
  activos: ReadonlyMap<string, unknown>
): T[] {
  return pedidos.filter(p => !activos.has(p.slug));
}

export function mensajeRechazo(
  motivo: 'spam' | 'no_listado',
  locale: 'es' | 'en',
  nombres: readonly string[] = []
): string {
  if (motivo === 'spam') {
    return locale === 'en'
      ? 'This message looks like a sales offer, so it was not sent. If you need I-ME equipment, please contact us on WhatsApp.'
      : 'El mensaje parece una oferta comercial y no se ha enviado. Si necesitas equipos de I-ME, escríbenos por WhatsApp.';
  }
  const lista = nombres
    .map(n => n.trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, 3)
    .join(', ');
  const detalle = lista ? `: ${lista}` : '';
  return locale === 'en'
    ? `The request was not sent because it includes products that are not in our catalog${detalle}. Choose products from the catalog or remove them.`
    : `La solicitud no se ha enviado porque incluye productos que no están en nuestro catálogo${detalle}. Elige productos del catálogo o quítalos.`;
}
