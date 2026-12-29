/**
 * MURO DE CANAL — IMEia (orden de Shoky 08-12-2026)
 * Ningún contenido técnico/interno puede salir al chat de un cliente por
 * WhatsApp ni web. Si el cuerpo trae marcadores internos, se sustituye por
 * una respuesta comercial neutra y el evento queda registrado para revisión
 * interna. Este filtro es la última barrera: la regla dura también vive en
 * el SOUL del perfil imeia (MURO DE CANAL).
 */

// Marcadores que delatan contenido interno en un mensaje destinedo a cliente.
const INTERNAL_MARKERS: RegExp[] = [
  /nota\s+interna/i,
  /_HECHO\s*:/i,
  /_PENDIENTE/i,
  /PENDIENTE\s+DE\s+ARCHIVO\s+CANÓNICO/i,
  /PENDIENTE\s+DE\s+ARCHIVO\s+CANONICO/i,
  /\bENC-IMEia/i,
  /\bt_[0-9a-f]{8}\b/i,
  /bloqueo\s+real/i,
  /siguiente\s+acción:/i,
  /machineId/i,
  /imeia_hermes_queue/i,
  /kanban/i,
  /tabl[oó]n/i,
  /coordinador\s+habitual/i,
  // Sin letra ni dígito delante: «RGB-D» o «16GB-RAM» son texto de catálogo. No sirve \b,
  // que cuenta «_» como parte de la palabra y dejaría pasar «_gb-medical_».
  /(?<![a-z0-9])gb-[a-z]/i,
];

export function contieneContenidoInterno(texto: string): boolean {
  if (!texto) return false;
  return INTERNAL_MARKERS.some(re => re.test(texto));
}

export const RESPUESTA_SUSTITUTA =
  'Gracias por la información. La dejo registrada y un asesor de I-ME le contacta en breve con la propuesta. ¿Le parece bien?';

/**
 * Aplica el muro de canal a un cuerpo destinedo a un cliente.
 * - Si está limpio: lo devuelve tal cual.
 * - Si trae contenido interno: devuelve la respuesta sustituta y señala
 *   `bloqueado=true` para que el llamador registre el caso internamente.
 */
export function aplicarMuroCanal(texto: string): { body: string; bloqueado: boolean } {
  const limpio = (texto ?? '').trim();
  if (!limpio) return { body: limpio, bloqueado: false };
  if (contieneContenidoInterno(limpio)) {
    return { body: RESPUESTA_SUSTITUTA, bloqueado: true };
  }
  return { body: limpio, bloqueado: false };
}
