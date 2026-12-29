import { describe, expect, it } from 'vitest';
import {
  esNotaInterna,
  quitarNotasInternas,
  quitarNotasInternasEn,
  quitarPreguntasInternas,
} from './notas-internas';
import { getProductos } from './datos';

describe('notas internas del catálogo', () => {
  it('quita la frase interna y conserva las demás', () => {
    expect(
      quitarNotasInternas(
        'Balanza de 200 kg.\n\nFuente: catálogo IME / metadata Desktop (RGT_A.B-200). Modelo: RGT.'
      )
    ).toBe('Balanza de 200 kg.\n\nModelo: RGT.');
  });

  it('no deja restos cuando el nombre lleva «Ref.»', () => {
    expect(
      quitarNotasInternas(
        'Cama Ref. SKD-A Saikang (Saikang) — SEO content from official page, no PDF in IME mock.'
      )
    ).toBe('');
  });

  it('no toca un texto normal', () => {
    const texto = 'Mesa Ref. A100.  Sistema todo en uno.\n\n\nMétodo cinético.';
    expect(quitarNotasInternas(texto)).toBe(texto);
  });

  it('descarta la pregunta que se queda sin respuesta', () => {
    expect(
      quitarPreguntasInternas([
        {
          q: '¿Hay ficha PDF?',
          a: 'Este landing se enriquece con la página gmd.com.co; IME confirma.',
        },
        { q: '¿Peso?', a: '12 kg.' },
      ])
    ).toEqual([{ q: '¿Peso?', a: '12 kg.' }]);
  });

  it('limpia el contenido anidado de una landing', () => {
    expect(
      quitarNotasInternasEn({ a: ['Sillones clínicos. Contenido SEO de sala, sin fotos.'], n: 1 })
    ).toEqual({ a: ['Sillones clínicos.'], n: 1 });
  });

  it.each(['es', 'en'] as const)('ningún producto en %s publica notas internas', async locale => {
    const productos = await getProductos({}, locale);
    expect(productos.length).toBeGreaterThan(0);
    const conNotas = productos.filter(p =>
      [p.descripcion_corta, p.descripcion_larga, p.valor ?? '', ...p.beneficios]
        .concat(p.preguntas_frecuentes.map(item => item.a))
        .some(esNotaInterna)
    );
    expect(conNotas.map(p => p.slug)).toEqual([]);
  });
});
