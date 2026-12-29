import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CLAVE_ENLACE_COTIZACION,
  PARAMS_ENLACE_COTIZACION,
  PARAMS_PRIVADOS,
  RUTA_ENLACE_COTIZACION,
  enlaceCotizacionExpuesto,
  hrefConClaveEnlace,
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

describe('hrefConClaveEnlace', () => {
  const EN = '/en/quote/formalize/';
  it('el cambio de idioma lleva solo la clave de esta cotización', () => {
    expect(hrefConClaveEnlace(EN, '?utm_source=correo&e=abc123')).toBe(`${EN}?e=abc123`);
  });
  it('nunca copia el secreto ni inventa una clave', () => {
    expect(hrefConClaveEnlace(EN, `?id=${ID}&t=${SECRETO}`)).toBe(EN);
    expect(hrefConClaveEnlace(EN, '')).toBe(EN);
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
  const estado = { index: 3, scrollX: 0, scrollY: 40 };
  const history = {
    state: estado,
    replaceState: (nuevo: unknown, _t: string, url: string) => {
      expect(nuevo).toBe(estado); // Astro necesita su estado para Atrás
      location.href = new URL(url, location.href).href;
    },
  };
  const metas: { name?: string; content?: string }[] = [];
  const window: { __imeEnlaceExpuesto?: boolean } = {};
  const variables: Record<string, unknown> = {
    location,
    history,
    window,
    document: {
      referrer,
      title: 'Título',
      createElement: () => ({}),
      head: { append: (meta: object) => metas.push(meta) },
    },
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
  return { href: location.href, expuesto: window.__imeEnlaceExpuesto === true, metas };
}
const leerDe = (href: string, almacen: AlmacenFalso) =>
  leerEnlaceCotizacion(new URL(href).search, almacen);

describe('script inicial de AnalyticsHead', () => {
  it('quita el secreto de la barra antes de los tags y la página lo sigue leyendo', () => {
    const almacen = new AlmacenFalso();
    const { href, expuesto } = ejecutarGuionInicial(`${ENLACE}&utm_source=correo`, almacen);
    expect(href).toMatch(/\/es\/cotizacion\/formalizar\?utm_source=correo&e=[0-9a-f]{32}$/);
    expect(expuesto).toBe(false);
    expect(leerDe(href, almacen)).toEqual({ id: ID, token: SECRETO });
    expect(almacen.getItem('ime_analytics_landing')).not.toContain(SECRETO);
    expect(almacen.getItem('ime_analytics_landing')).toContain('utm_source=correo');
    expect(almacen.getItem('ime_analytics_landing')).not.toContain('&e=');
  });

  it('dos cotizaciones en la misma pestaña: cada entrada del historial conserva la suya', () => {
    const almacen = new AlmacenFalso();
    const a = ejecutarGuionInicial(ENLACE, almacen).href;
    const b = ejecutarGuionInicial(
      `${ORIGEN}${formalizarPath('en', 'otro', 'nuevo')}`,
      almacen
    ).href;
    expect(leerDe(b, almacen)).toEqual({ id: 'otro', token: 'nuevo' });
    // Atrás o recargar: el script vuelve a ejecutarse con la URL de A.
    expect(ejecutarGuionInicial(a, almacen).href).toBe(a);
    expect(leerDe(a, almacen)).toEqual({ id: ID, token: SECRETO });
  });

  it('sin clave o con una desconocida no recurre a la última cotización', () => {
    const almacen = new AlmacenFalso();
    ejecutarGuionInicial(ENLACE, almacen);
    const vacio = { id: '', token: '' };
    expect(leerEnlaceCotizacion('', almacen)).toEqual(vacio);
    expect(leerEnlaceCotizacion('?e=desconocida', almacen)).toEqual(vacio);
  });

  it('acepta el enlace con &amp; copiado del correo', () => {
    const almacen = new AlmacenFalso();
    const { href } = ejecutarGuionInicial(ENLACE.replace('&t=', '&amp;t='), almacen);
    expect(leerDe(href, almacen)).toEqual({ id: ID, token: SECRETO });
  });

  it('con el almacenamiento bloqueado deja la URL, la marca y corta el referrer', () => {
    const { href, expuesto, metas } = ejecutarGuionInicial(ENLACE, null);
    expect(href).toBe(ENLACE);
    expect(expuesto).toBe(true);
    expect(metas).toEqual([{ name: 'referrer', content: 'strict-origin' }]);
    expect(leerEnlaceCotizacion(new URL(href).search, null)).toEqual({ id: ID, token: SECRETO });
  });

  it('no toca otras rutas, pero limpia la landing y el referrer guardados', () => {
    const almacen = new AlmacenFalso();
    const url = `${ORIGEN}/es/contacto/?email=a@b.co&utm_source=x#asesor_resumen=hola`;
    expect(ejecutarGuionInicial(url, almacen, ENLACE).href).toBe(url);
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
    // En la ruta de pago los tags ni se cargan (prueba siguiente); en el resto se limpia.
    const url = new URL(`${ORIGEN}/es/contacto/?id=${ID}&t=${SECRETO}&utm_source=correo`);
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

  it('con el secreto aún en la URL no carga tags ni envía analítica propia', async () => {
    vi.stubEnv('PUBLIC_SUPABASE_URL', 'https://ejemplo.supabase.co');
    vi.stubEnv('PUBLIC_SUPABASE_ANON_KEY', 'clave-publica');
    const insertar = vi.fn();
    const fetch = vi.fn(() => Promise.resolve(new Response()));
    const consentimiento = new AlmacenFalso();
    const ventana = Object.assign(new EventTarget(), {
      location: new URL(ENLACE) as unknown,
      localStorage: consentimiento,
      innerWidth: 1200,
      fetch,
    });
    vi.stubGlobal('window', ventana);
    vi.stubGlobal(
      'document',
      Object.assign(new EventTarget(), {
        referrer: '',
        title: 'Pagar',
        documentElement: { lang: 'es' },
        head: { appendChild: insertar },
        createElement: () => ({}),
        getElementsByTagName: () => [{ parentNode: { insertBefore: insertar } }],
        querySelector: () => null,
      })
    );
    const analytics = await import('./analytics');
    const { loadAnalyticsScripts, writeStoredConsent } = await import('./consent');
    writeStoredConsent(true, 'accept_all');
    const ids = { gtmId: 'GTM-X', gaId: 'G-X', clarityId: 'c', analyticsDomain: 'auto' };
    analytics.installAnalytics({
      dataDomain: 'auto',
      gaEnabled: true,
      gtmEnabled: true,
      clarityEnabled: true,
    });
    expect(enlaceCotizacionExpuesto()).toBe(true);
    expect(loadAnalyticsScripts(ids)).toBe(false);
    analytics.trackPageView();
    expect(insertar).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();

    // Control: la misma página con la URL limpia sí mide.
    ventana.location = new URL(`${ORIGEN}/es/cotizacion/formalizar/?e=abc`);
    expect(loadAnalyticsScripts(ids)).toBe(true);
    analytics.trackPageView();
    expect(insertar).toHaveBeenCalled();
    expect(fetch).toHaveBeenCalled();
    vi.unstubAllEnvs();
  });
});
