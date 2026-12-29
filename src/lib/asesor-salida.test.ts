import { describe, expect, it } from 'vitest';
import { buildAsesorStaticFallback } from './asesor-knowledge';
import { INVIMA_GUARDRAIL_TEXT, detectarAccionHandoff } from './asesor-guardrails';
import { contieneContenidoInterno } from './muro-canal';
import { RESPUESTA_SUSTITUTA_WEB, prepararTextoWeb } from './asesor-salida';

describe('prepararTextoWeb', () => {
  it.each([
    'Nota interna: falta la ficha',
    'Listo. _HECHO: archivado',
    'PENDIENTE DE ARCHIVO CANÓNICO',
    'Ver ENC-IMEia-42',
    'Turno t_1a2b3c4d en el tablón',
    'Avisar a gb-medical',
  ])('sustituye «%s»', texto => {
    for (const locale of ['es', 'en'] as const) {
      const r = prepararTextoWeb(texto, locale);
      expect(r).toEqual({ texto: RESPUESTA_SUSTITUTA_WEB[locale], bloqueado: true });
      expect(detectarAccionHandoff({ mensaje: 'hola', texto: r.texto })?.tipo).toBe('whatsapp');
      expect(contieneContenidoInterno(r.texto)).toBe(false);
    }
  });

  it.each([
    'Tenemos el monitor multiparámetro B40. ¿Le enviamos cotización?',
    'La cámara RGB-D Orbbec 336 y el LiDAR guían la navegación.',
    'Equipo con 16GB-RAM y pantalla táctil.',
    'La siguiente acción es confirmar disponibilidad por WhatsApp.',
    'Hay pedidos pendientes de entrega y una tabla comparativa en la ficha.',
    'Colchón para mesa de cirugía, con tabla de reanimación.',
    'Our sales team will confirm price and availability.',
  ])('deja intacta la respuesta comercial «%s»', texto => {
    expect(prepararTextoWeb(`  ${texto} `, 'es')).toEqual({ texto, bloqueado: false });
  });

  it('mantiene el guardrail INVIMA', () => {
    const r = prepararTextoWeb('El equipo tiene registro sanitario vigente.', 'es');
    expect(r.texto).toContain(INVIMA_GUARDRAIL_TEXT);
  });

  it.each([null, undefined, 3, '  '])('entrada no útil %j → vacío', valor => {
    expect(prepararTextoWeb(valor, 'es')).toEqual({ texto: '', bloqueado: false });
  });

  it('los textos fijos del chat no activan el filtro', () => {
    for (const locale of ['es', 'en'] as const) {
      for (const consulta of ['contacto', 'política de privacidad', 'dónde están', 'garantía']) {
        const fijo = buildAsesorStaticFallback(locale, consulta);
        if (fijo) expect(contieneContenidoInterno(fijo)).toBe(false);
      }
    }
  });
});
