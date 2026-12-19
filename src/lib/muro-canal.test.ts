import { describe, expect, it } from 'vitest';
import {
  RESPUESTA_SUSTITUTA,
  aplicarMuroCanal,
  contieneContenidoInterno,
} from './muro-canal';

describe('contieneContenidoInterno', () => {
  it.each([
    ['nota interna del turno', 'Nota interna: falló el archivo canónico'],
    ['_HECHO marker', '_HECHO: archivado en kanban'],
    ['PENDIENTE DE ARCHIVO CANÓNICO', 'PENDIENTE DE ARCHIVO CANÓNICO ENC-IMEia-42'],
    ['turn id', 'Continuar con t_1a2b3c4d en el tablón'],
    ['standalone gb- token', 'Revisar gb-medical en el coordinador habitual'],
  ])('bloquea %s', (_caso, texto) => {
    expect(contieneContenidoInterno(texto)).toBe(true);
  });

  it.each([
    ['RGB-D camera copy', 'Wanda 2.0 Pro usa cámara RGB-D Orbbec 336 para navegación'],
    ['16GB RAM', 'NVIDIA Jetson Orin NX 16GB-RAM (100 TOPS)'],
    ['commercial reply', 'Tenemos disponibilidad del Panther Pro. ¿Le enviamos cotización?'],
  ])('permite %s', (_caso, texto) => {
    expect(contieneContenidoInterno(texto)).toBe(false);
  });
});

describe('aplicarMuroCanal', () => {
  it('devuelve el cuerpo limpio sin bloqueo', () => {
    const texto = 'El Panther Pro incluye visión RGB-D y LiDAR.';
    expect(aplicarMuroCanal(texto)).toEqual({ body: texto, bloqueado: false });
  });

  it('sustituye contenido interno por la respuesta comercial neutra', () => {
    expect(aplicarMuroCanal('Nota interna: no archivar _HECHO: x')).toEqual({
      body: RESPUESTA_SUSTITUTA,
      bloqueado: true,
    });
  });
});
