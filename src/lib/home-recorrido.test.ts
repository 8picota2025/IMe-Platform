import { describe, expect, it } from 'vitest';
import { contenidoPortada, EQUIPOS_PORTADA } from '../data/home-recorrido';
import { posicionCarta } from './home-recorrido';

describe('portada Recorrido', () => {
  it('coloca las cartas: al frente, asomando, oculta y ya vista', () => {
    expect([0, 1, 2, 3].map(i => posicionCarta(i, 0))).toEqual([0, 1, 2, 3]);
    expect([0, 1, 2, 3].map(i => posicionCarta(i, 2))).toEqual([-1, -1, 0, 1]);
    expect(posicionCarta(9, 0)).toBe(3);
  });

  it('ES y EN tienen las mismas piezas y enlaces de su idioma', () => {
    const es = contenidoPortada('es');
    const en = contenidoPortada('en');
    expect(en.areas).toHaveLength(es.areas.length);
    expect(en.servicios).toHaveLength(es.servicios.length);
    for (const [locale, c] of [
      ['es', es],
      ['en', en],
    ] as const) {
      const rutas = [
        ...c.areas.map(a => a.href),
        ...c.servicios.map(s => s.enlace.href),
        ...c.guias.map(g => g.href),
        c.t.catalogo.href,
        c.t.roboticaCta.href,
      ];
      for (const ruta of rutas) expect(ruta).toMatch(new RegExp(`^/${locale}/.*/$`));
    }
  });

  it('muestra al menos 8 equipos y no repite ninguno', () => {
    expect(EQUIPOS_PORTADA.length).toBeGreaterThanOrEqual(8);
    expect(new Set(EQUIPOS_PORTADA).size).toBe(EQUIPOS_PORTADA.length);
  });
});
