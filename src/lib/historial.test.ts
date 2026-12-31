import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  debeCrearEntradaDeBusqueda,
  empujarUrl,
  olvidarSiReabre,
  reemplazarUrl,
} from './historial';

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

describe('debeCrearEntradaDeBusqueda', () => {
  it('al confirmar crea entrada nueva aunque la URL ya tenga el mismo ?q=', () => {
    const urlTrasDebounce = '/es/catalogo/?q=monitor';
    const urlAlConfirmar = '/es/catalogo/?q=monitor';
    expect(urlTrasDebounce).toBe(urlAlConfirmar);
    expect(debeCrearEntradaDeBusqueda(true)).toBe(true);
    expect(debeCrearEntradaDeBusqueda(false)).toBe(false);
  });
});

describe('empujarUrl', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('crea una entrada nueva e incrementa el índice de Astro', () => {
    const h = {
      state: { index: 3, scrollX: 0, scrollY: 120 } as Record<string, unknown>,
      url: '',
      pushState(nuevo: unknown, _titulo: string, url: string) {
        h.state = nuevo as Record<string, unknown>;
        h.url = url;
      },
    };
    vi.stubGlobal('history', h);
    empujarUrl('/es/catalogo/?q=monitor', { imeFamilia: '' });
    expect(h.url).toBe('/es/catalogo/?q=monitor');
    expect(h.state).toMatchObject({ index: 4, imeFamilia: '', scrollY: 0 });
  });
});

describe('olvidarSiReabre', () => {
  afterEach(() => vi.unstubAllGlobals());
  const URL_CATALOGO = 'https://i-me.com.co/es/catalogo/';
  const estado = { index: 3, scrollX: 0, scrollY: 840, imeFamilia: 'monitores' };
  const evento = (navigationType: string, to = URL_CATALOGO) =>
    Object.assign(new Event('astro:before-preparation'), { navigationType, to: new URL(to) });

  it('un enlace a la misma URL empieza de cero: Astro reutiliza la entrada con su estado', () => {
    const h = historialFalso(estado);
    vi.stubGlobal('location', new URL(URL_CATALOGO));
    olvidarSiReabre(evento('push'), 'imeFamilia');
    expect(h.state).toEqual({ index: 3, scrollX: 0, scrollY: 840 });
    expect(h.url).toBe(URL_CATALOGO);
  });

  it('Atrás/Adelante y los enlaces a otra página conservan lo guardado', () => {
    const h = historialFalso(estado);
    vi.stubGlobal('location', new URL(URL_CATALOGO));
    olvidarSiReabre(evento('traverse'), 'imeFamilia');
    olvidarSiReabre(evento('push', 'https://i-me.com.co/es/nosotros/'), 'imeFamilia');
    expect(h.state).toBe(estado);
  });
});
