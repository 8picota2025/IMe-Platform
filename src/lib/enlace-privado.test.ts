import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CLAVE_ENLACE_COTIZACION,
  PARAMS_ENLACE_COTIZACION,
  PARAMS_PRIVADOS,
  RUTA_ENLACE_COTIZACION,
  leerEnlaceCotizacion,
  limpiarEventoSentry,
  limpiarSearchAnalitica,
  limpiarUrlAnalitica,
} from './enlace-privado';
import { formalizarPath } from './cotizacion-oferta';

const ORIGEN = 'https://i-me.com.co';
const SECRETO = 'secreto-abc123';
const ID = '11111111-2222-4333-8444-555555555555';
const ENLACE = `${ORIGEN}${formalizarPath('es', ID, SECRETO)}`;

class AlmacenFalso {
  datos = new Map<string, string>();
  getItem(clave: string) {
    return this.datos.get(clave) ?? null;
  }
  setItem(clave: string, valor: string) {
    this.datos.set(clave, valor);
  }
}

describe('limpiarUrlAnalitica', () => {
  it('quita id y t y conserva la atribución de campaña', () => {
    expect(limpiarUrlAnalitica(`${ENLACE}&utm_source=correo&gclid=g1&fbclid=f1`)).toBe(
      `${ORIGEN}/es/cotizacion/formalizar?utm_source=correo&gclid=g1&fbclid=f1`
    );
    expect(limpiarUrlAnalitica(ENLACE.replace('&t=', '&amp;t='))).not.toContain(SECRETO);
  });

  it('quita el fragmento: sesión de Supabase y resumen del asesor', () => {
    expect(limpiarUrlAnalitica(`${ORIGEN}/es/cuenta/#access_token=abc&refresh_token=def`)).toBe(
      `${ORIGEN}/es/cuenta/`
    );
  });

  it('no reescribe una URL sin datos privados', () => {
    const url = `${ORIGEN}/es/catalogo/?q=cama%20uci&familia=camas`;
    expect(limpiarUrlAnalitica(url)).toBe(url);
    expect(limpiarSearchAnalitica('')).toBe('');
  });
});

describe('limpiarEventoSentry', () => {
  it('limpia la URL, el referrer y las migas', () => {
    const evento = limpiarEventoSentry({
      request: { url: ENLACE, query_string: `t=${SECRETO}`, headers: { Referer: ENLACE } },
      breadcrumbs: [{ data: { from: ENLACE, to: '/es/' } }, {}],
    });
    expect(JSON.stringify(evento)).not.toContain(SECRETO);
    expect(JSON.stringify(evento)).not.toContain(ID);
  });
});

/** Ejecuta el script en línea real de AnalyticsHead con un navegador mínimo. */
function ejecutarGuionInicial(href: string, almacen: AlmacenFalso | null, referrer = '') {
  const fuente = readFileSync('src/components/AnalyticsHead.astro', 'utf8');
  const guion = fuente.match(/<script\s+is:inline[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? '';
  const location = { href };
  const history = {
    state: null,
    replaceState: (_s: unknown, _t: string, url: string) => {
      location.href = new URL(url, location.href).href;
    },
  };
  const variables: Record<string, unknown> = {
    location,
    history,
    document: { referrer, title: 'Título' },
    params: PARAMS_PRIVADOS,
    ruta: RUTA_ENLACE_COTIZACION,
    paramsEnlace: PARAMS_ENLACE_COTIZACION,
    claveEnlace: CLAVE_ENLACE_COTIZACION,
    sessionStorage: almacen ?? {
      getItem() {
        throw new Error('bloqueado');
      },
      setItem() {
        throw new Error('bloqueado');
      },
    },
  };
  new Function(...Object.keys(variables), guion)(...Object.values(variables));
  return location.href;
}

describe('script inicial de AnalyticsHead', () => {
  it('quita el secreto de la barra antes de los tags y la página lo sigue leyendo', () => {
    const almacen = new AlmacenFalso();
    const href = ejecutarGuionInicial(`${ENLACE}&utm_source=correo`, almacen);
    expect(href).toBe(`${ORIGEN}/es/cotizacion/formalizar?utm_source=correo`);
    expect(leerEnlaceCotizacion(new URL(href).search, almacen)).toEqual({ id: ID, token: SECRETO });
    expect(almacen.getItem('ime_analytics_landing')).not.toContain(SECRETO);
    expect(almacen.getItem('ime_analytics_landing')).toContain('utm_source=correo');
  });

  it('recargar sin parámetros conserva el enlace; uno nuevo lo reemplaza', () => {
    const almacen = new AlmacenFalso();
    ejecutarGuionInicial(ENLACE, almacen);
    ejecutarGuionInicial(`${ORIGEN}/es/cotizacion/formalizar/`, almacen);
    expect(leerEnlaceCotizacion('', almacen).token).toBe(SECRETO);
    ejecutarGuionInicial(`${ORIGEN}${formalizarPath('en', 'otro', 'nuevo')}`, almacen);
    expect(leerEnlaceCotizacion('', almacen)).toEqual({ id: 'otro', token: 'nuevo' });
  });

  it('acepta el enlace con &amp; copiado del correo', () => {
    const almacen = new AlmacenFalso();
    ejecutarGuionInicial(ENLACE.replace('&t=', '&amp;t='), almacen);
    expect(leerEnlaceCotizacion('', almacen)).toEqual({ id: ID, token: SECRETO });
  });

  it('con el almacenamiento bloqueado deja la URL: la página debe seguir funcionando', () => {
    expect(ejecutarGuionInicial(ENLACE, null)).toBe(ENLACE);
  });

  it('no toca otras rutas, pero limpia la landing y el referrer guardados', () => {
    const almacen = new AlmacenFalso();
    const url = `${ORIGEN}/es/contacto/?email=a@b.co&utm_source=x#asesor_resumen=hola`;
    expect(ejecutarGuionInicial(url, almacen, ENLACE)).toBe(url);
    const landing = JSON.parse(almacen.getItem('ime_analytics_landing') ?? '{}');
    expect(landing.page_location).toBe(`${ORIGEN}/es/contacto/?utm_source=x`);
    expect(landing.page_referrer).toBe(`${ORIGEN}/es/cotizacion/formalizar`);
  });
});

describe('eventos enviados a los tags', () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllGlobals());

  it('ningún dato de dataLayer, gtag ni config contiene el secreto', async () => {
    const almacen = new AlmacenFalso();
    const url = new URL(`${ENLACE}&utm_source=correo`);
    // Landing guardada por la versión anterior del sitio en esta misma sesión.
    almacen.setItem(
      'ime_analytics_landing',
      JSON.stringify({ page_location: ENLACE, page_referrer: ENLACE, page_title: '' })
    );
    const gtag = vi.fn();
    const ventana = Object.assign(new EventTarget(), {
      location: url,
      sessionStorage: almacen,
      localStorage: new AlmacenFalso(),
      innerWidth: 1200,
      dataLayer: [] as unknown[],
      gtag,
    });
    const nodo = { parentNode: { insertBefore: vi.fn() } };
    vi.stubGlobal('window', ventana);
    vi.stubGlobal(
      'document',
      Object.assign(new EventTarget(), {
        referrer: ENLACE,
        title: 'Pagar',
        documentElement: { lang: 'es' },
        head: { appendChild: vi.fn() },
        createElement: () => ({}),
        getElementsByTagName: () => [nodo],
        querySelector: () => null,
      })
    );
    const analytics = await import('./analytics');
    const { loadAnalyticsScripts } = await import('./consent');
    analytics.installAnalytics({
      dataDomain: 'auto',
      gaEnabled: true,
      gtmEnabled: true,
      clarityEnabled: false,
    });
    loadAnalyticsScripts({ gtmId: 'GTM-X', gaId: 'G-X', clarityId: '', analyticsDomain: 'auto' });
    analytics.trackPageView();
    analytics.emitAnalyticsEvent('pdf_download', { href: `${ORIGEN}/a.pdf?token=${SECRETO}` });
    analytics.replayPageViewToGtag();

    const enviado = JSON.stringify([ventana.dataLayer, gtag.mock.calls]);
    expect(gtag.mock.calls.map(c => c[0])).toContain('config');
    expect(enviado).toContain('page_view');
    expect(enviado).toContain('utm_source=correo');
    expect(enviado).not.toContain(SECRETO);
    expect(enviado).not.toContain(ID);
  });
});
