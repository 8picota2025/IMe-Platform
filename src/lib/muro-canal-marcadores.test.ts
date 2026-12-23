import { describe, expect, it } from 'vitest';
import { contieneContenidoInterno } from './muro-canal';

describe('marcador gb-', () => {
  it.each([
    'gb-medical',
    'Revisar gb-medical hoy',
    '_gb-medical_',
    '*gb-medical*',
    'perfil_gb-medical',
    '(GB-Medical)',
  ])('bloquea «%s»', texto => {
    expect(contieneContenidoInterno(texto)).toBe(true);
  });

  it.each(['Cámara RGB-D Orbbec', 'sensor rgb-d', 'RGB-D', 'Equipo con 16GB-RAM', '64 GB - SSD'])(
    'permite «%s»',
    texto => {
      expect(contieneContenidoInterno(texto)).toBe(false);
    }
  );
});
