import { describe, expect, it } from 'vitest';
import { conNombreDescriptivo, nombreDescriptivo } from './nombres-descriptivos';
import { enlaceCategoriaFicha } from './enlaces-categoria';

describe('nombre descriptivo', () => {
  it('cambia el genérico por el tipo que publica la ficha', () => {
    expect(
      nombreDescriptivo(
        {
          slug: 'cama-hospitalaria-electrica-ref-v6v-saikang',
          nombre: 'Equipo hospitalario Ref. V6v Saikang',
        },
        'es'
      )
    ).toBe('Cama hospitalaria eléctrica V6v Saikang');
    expect(
      nombreDescriptivo(
        {
          slug: 'cama-hospitalaria-electrica-ref-sk-pb021-saikang',
          nombre: 'Equipo hospitalario Ref. SK-PB021 Saikang',
        },
        'es'
      )
    ).toBe('Mesa de terapia espinal eléctrica SK-PB021 Saikang');
    expect(
      nombreDescriptivo(
        {
          slug: 'esterilizador-de-vapor-ref-sdl-d0313-saikang',
          nombre: 'Equipo de esterilización Ref. SDL-D0313 Saikang',
        },
        'es'
      )
    ).toBe('Esterilizador de vapor SDL-D0313 Saikang');
  });

  it('respeta los nombres propios, el inglés y las fichas sin tipo conocido', () => {
    const v6k = {
      slug: 'cama-hospitalaria-electrica-ref-v6k-saikang',
      nombre: 'Cama Eléctrica Hospitalaria V6k',
      descripcion_corta: 'Cama',
    };
    expect(conNombreDescriptivo(v6k, 'es')).toBe(v6k);
    const otra = {
      slug: 'equipo-hospitalario-ref-nuevo',
      nombre: 'Equipo hospitalario Ref. Nuevo',
    };
    expect(nombreDescriptivo(otra, 'es')).toBe(otra.nombre);
    expect(
      nombreDescriptivo({ slug: 'cama-pediatrica-ref-cr0q-saikang', nombre: 'CR0q BED' }, 'en')
    ).toBe('CR0q BED');
  });
});

describe('enlace de la ficha a su categoría', () => {
  it('enlaza el equipo en los dos idiomas y deja fuera los repuestos', () => {
    expect(enlaceCategoriaFicha('silla-de-ruedas-ref-kbe-9110hc', 'es')[0]?.href).toBe(
      '/es/sillas-de-ruedas/'
    );
    expect(enlaceCategoriaFicha('muleta-convencional-en-aluminio', 'en')[0]?.href).toBe(
      '/en/canes/'
    );
    expect(enlaceCategoriaFicha('asiento-para-silla-de-ruedas-pediatrica', 'es')).toEqual([]);
    expect(enlaceCategoriaFicha('tapon-para-caminador-kp1-816l', 'es')).toEqual([]);
    expect(enlaceCategoriaFicha('cama-hospitalaria-electrica-ref-sk-pb021-saikang', 'es')).toEqual(
      []
    );
  });
});
