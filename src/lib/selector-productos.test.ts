import { describe, expect, it } from 'vitest';
import { buscarPorNombre, buscarProductos } from './selector-productos';

const CATALOGO = [
  { slug: 'mesa', nombre: 'Mesa auxiliar', texto_busqueda: 'mesa para camara de examen' },
  { slug: 'camara', nombre: 'Cámara hiperbárica HBOT-X', texto_busqueda: 'oxigeno' },
  { slug: 'dus', nombre: 'Ecógrafo DUS-5000', texto_busqueda: 'ultrasonido edan' },
];

describe('buscarProductos', () => {
  it('ignora tildes y guiones, acepta palabras a medias y prioriza el nombre', () => {
    expect(buscarProductos(CATALOGO, 'camar').map(p => p.slug)).toEqual(['camara', 'mesa']);
    expect(buscarProductos(CATALOGO, 'dus 5000').map(p => p.slug)).toEqual(['dus']);
    expect(buscarProductos(CATALOGO, 'ultrasonido EDAN').map(p => p.slug)).toEqual(['dus']);
  });

  it('no sugiere nada con texto mínimo, sin coincidencia o ajeno al catálogo', () => {
    for (const q of ['', 'c', '--', '100 live listings guaranteed'])
      expect(buscarProductos(CATALOGO, q)).toEqual([]);
  });

  it('respeta el máximo', () => {
    expect(buscarProductos(CATALOGO, 'camara', 1)).toHaveLength(1);
  });
});

describe('buscarPorNombre', () => {
  it('exige el nombre completo', () => {
    expect(buscarPorNombre(CATALOGO, 'camara hiperbarica hbot x')?.slug).toBe('camara');
    expect(buscarPorNombre(CATALOGO, 'cámara')).toBeNull();
    expect(buscarPorNombre(CATALOGO, ' ')).toBeNull();
  });
});
