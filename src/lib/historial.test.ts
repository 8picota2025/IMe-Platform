import { afterEach, describe, expect, it, vi } from 'vitest';
import { reemplazarUrl } from './historial';

function historialFalso(estado: unknown) {
  const h = {
    state: estado,
    url: '',
    replaceState(nuevo: unknown, _titulo: string, url: string) {
      h.state = nuevo;
      h.url = url;
    },
  };
  vi.stubGlobal('history', h);
  return h;
}

describe('reemplazarUrl', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('conserva el índice y el scroll de Astro, necesarios para Atrás', () => {
    const h = historialFalso({ index: 3, scrollX: 0, scrollY: 840 });
    reemplazarUrl('/es/catalogo/?q=monitor', { imeFamilia: 'monitores' });
    expect(h.url).toBe('/es/catalogo/?q=monitor');
    expect(h.state).toEqual({ index: 3, scrollX: 0, scrollY: 840, imeFamilia: 'monitores' });
  });

  it('sin estado previo no inventa uno a medias: Astro leería un índice indefinido', () => {
    const h = historialFalso(null);
    reemplazarUrl('/es/catalogo/', { imeFamilia: 'monitores' });
    expect(h.state).toBeNull();
  });
});
