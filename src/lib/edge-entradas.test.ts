/**
 * Comportamiento de los manejadores `registrar-lead-comercial`, `admin-import` y `asesor`
 * con red simulada: falla si dejan de aplicar las reglas de `src/lib`. Vive aquí porque
 * la lista de pruebas Deno del CI es fija y Vitest sí recoge este directorio.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createClient } from '@supabase/supabase-js';
import { RESPUESTA_SUSTITUTA_WEB } from './asesor-salida';

const BASE = 'https://proyecto.supabase.test';
const CLIENTE = 'cliente@hospital.test';
const TURNO = '11111111-1111-4111-8111-111111111111';

// El original importa supabase-js con `npm:`, que Node no resuelve.
vi.mock('../../supabase/functions/_shared/supabase-server.ts', () => ({
  getServerSupabase: () =>
    createClient(BASE, 'clave', { auth: { persistSession: false, autoRefreshToken: false } }),
}));

type Manejador = (req: Request) => Promise<Response>;
let rol = '';
let respuestaAgente = '';
let correos: Array<{ to: string; html: string }> = [];
let productosEscritos: string[] = [];
let leads: Array<Record<string, unknown>> = [];

const json = (cuerpo: unknown, status = 200) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

async function redSimulada(entrada: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const req = new Request(entrada, init);
  const url = new URL(req.url);
  if (url.hostname === 'api.resend.com') {
    const { to, html } = (await req.json()) as { to: string | string[]; html: string };
    correos.push({ to: [to].flat().join(), html });
    return json({ id: 'correo' });
  }
  if (url.hostname === 'challenges.cloudflare.com') {
    return json({ success: (await req.text()).includes('token-valido') });
  }
  if (url.origin !== BASE) throw new Error(`Petición externa inesperada: ${url.hostname}`);
  if (url.pathname.startsWith('/auth/')) return json({ id: 'u1', aud: 'authenticated' });

  const tabla = url.pathname.replace('/rest/v1/', '');
  if (tabla === 'admin_profiles') return json([{ rol, activo: true }]);
  if (tabla === 'productos') {
    if (req.method === 'GET') return json([{ id: 'p1', slug: 'monitor-a', sku: 'SKU-A' }]);
    productosEscritos.push(await req.text());
    return json([], 201);
  }
  if (tabla === 'asesor_agent_turns') {
    return json([
      {
        id: TURNO,
        status: 'replied',
        reply_texto: respuestaAgente,
        error: null,
        session_id: 's1',
        mensaje: 'hola',
      },
    ]);
  }
  if (tabla === 'leads_comerciales' && req.method === 'POST') {
    const fila = { id: 'lead-1', ...((await req.json()) as Record<string, unknown>) };
    leads.push(fila);
    return json([fila], 201);
  }
  return json([]);
}

async function cargar(funcion: string): Promise<Manejador> {
  let manejador: Manejador | undefined;
  vi.stubGlobal('Deno', {
    env: {
      get: (clave: string) =>
        /^(TURNSTILE_|MAILER_API_)/.test(clave)
          ? 'valor-de-prueba'
          : clave === 'MAILER_INTERNAL'
            ? 'equipo@ime.test'
            : undefined,
    },
    serve: (h: Manejador) => {
      manejador = h;
    },
  });
  const ruta = new URL(`../../supabase/functions/${funcion}/index.ts`, import.meta.url).pathname;
  await import(/* @vite-ignore */ ruta);
  if (!manejador) throw new Error(`${funcion} no registró su manejador`);
  return manejador;
}

async function llamar(manejador: Manejador, cuerpo: Record<string, unknown>) {
  const res = await manejador(
    new Request(`${BASE}/functions/v1/x`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer token' },
      body: JSON.stringify(cuerpo),
    })
  );
  return { status: res.status, cuerpo: (await res.json()) as Record<string, unknown> };
}

beforeAll(() => {
  vi.stubGlobal('fetch', redSimulada);
  for (const nivel of ['log', 'info', 'warn', 'error'] as const) {
    vi.spyOn(console, nivel).mockImplementation(() => undefined);
  }
});
afterAll(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
beforeEach(() => {
  correos = [];
  productosEscritos = [];
  leads = [];
});

describe('registrar-lead-comercial', () => {
  let manejador: Manejador;
  beforeAll(async () => {
    manejador = await cargar('registrar-lead-comercial');
  });

  const enviar = (cambios: Record<string, unknown>) =>
    llamar(manejador, {
      idempotencyKey: crypto.randomUUID(),
      campaign: 'proyectos',
      locale: 'es',
      nombre: 'Ana ajeno.test',
      institucion: 'Clínica',
      ciudad: 'Cali',
      telefono: '3001234567',
      telefono_pais: 'CO',
      email: CLIENTE,
      familia_slug: 'monitores',
      tipo_proyecto: 'compra',
      horizonte: '0-3',
      necesidad: 'TEXTO-LIBRE del visitante',
      consentimiento: true,
      ...cambios,
    });
  const alCliente = () => correos.filter(c => c.to === CLIENTE);
  const alEquipo = () => correos.filter(c => c.to === 'equipo@ime.test');

  it.each(['es', 'en'])('con captcha verificado (%s): acuse sin texto libre', async locale => {
    expect((await enviar({ locale, turnstileToken: 'token-valido' })).status).toBe(201);
    expect(alCliente()).toHaveLength(1);
    expect(alCliente()[0]?.html).not.toMatch(/TEXTO-LIBRE|ajeno\.test/);
    expect(alCliente()[0]?.html).toContain('lead-1');
    expect(alEquipo()[0]?.html).toContain('TEXTO-LIBRE del visitante');
  });

  it.each([
    ['José María de la Cruz y Gómez', 'Hola José María</h2>'],
    ['Dra.María Ñúñez (Compras)', 'Hola Dra. María Ñúñez</h2>'],
  ])('saludo corto al cliente y nombre completo al equipo: %s', async (nombre, saludo) => {
    await enviar({ nombre, turnstileToken: 'token-valido' });
    expect(alCliente()[0]?.html).toContain(saludo);
    expect(alEquipo()[0]?.html).toContain(nombre);
  });

  it.each(['proyectos', 'pdf_descarga', 'herramienta'])(
    'sin captcha (%s): guarda el lead y avisa al equipo, sin acuse',
    async campaign => {
      const r = await enviar({ campaign });
      expect(r.status).toBe(201);
      expect(r.cuerpo.emails).toEqual({ interno: true, cliente: false });
      expect(leads).toHaveLength(1);
      expect(alEquipo()).toHaveLength(1);
      expect(alCliente()).toHaveLength(0);
    }
  );

  it('evento sin captcha: confirma sin repetir el nombre', async () => {
    await enviar({ campaign: 'evento', nombres: 'Zutana', apellidos: 'Prueba' });
    expect(alCliente()).toHaveLength(1);
    expect(alCliente()[0]?.html).not.toContain('Zutana');
  });
});

describe('admin-import', () => {
  let manejador: Manejador;
  beforeAll(async () => {
    manejador = await cargar('admin-import');
  });

  const importar = (comoRol: string, fila: Record<string, unknown>) => {
    rol = comoRol;
    return llamar(manejador, { entity: 'productos', rows: [fila] });
  };

  it.each([
    { slug: 'monitor-a', precio: 1 },
    { slug: 'otro', sku: 'SKU-A', precio: 1 },
    { id: 'p1', slug: 'otro', precio: 1 },
  ])('ventas no modifica un producto existente: %j', async fila => {
    expect((await importar('ventas', fila)).status).toBe(403);
    expect(productosEscritos).toEqual([]);
  });

  it('ventas crea un borrador', async () => {
    expect((await importar('ventas', { slug: 'nuevo', activo: true })).status).toBe(200);
    expect(JSON.parse(productosEscritos[0] ?? '')).toEqual([{ slug: 'nuevo', activo: false }]);
  });

  it.each([
    { slug: 'nuevo' },
    { slug: 'nuevo', activo: null },
    { slug: 'nuevo', activo: 'quizás' },
  ])('un producto nuevo sin publicación explícita nace en borrador: %j', async fila => {
    expect((await importar('admin', fila)).status).toBe(200);
    expect(JSON.parse(productosEscritos[0] ?? '')).toEqual([{ slug: 'nuevo', activo: false }]);
  });

  it.each([true, false])('un producto nuevo respeta activo=%j', async activo => {
    await importar('admin', { slug: 'nuevo', activo });
    expect(JSON.parse(productosEscritos[0] ?? '')).toEqual([{ slug: 'nuevo', activo }]);
  });

  it('catalogo actualiza sin tocar la publicación', async () => {
    const fila = { slug: 'monitor-a', precio: 1, activo: null };
    expect((await importar('catalogo', fila)).status).toBe(200);
    expect(JSON.parse(productosEscritos[0] ?? '')).toEqual([
      { slug: 'monitor-a', precio: 1, id: 'p1' },
    ]);
  });
});

describe('asesor', () => {
  let manejador: Manejador;
  beforeAll(async () => {
    manejador = await cargar('asesor');
  });

  it.each([
    ['consulta del turno', { turnId: TURNO }],
    ['reanudación', { resume: true }],
  ])('%s: filtra las notas internas', async (_caso, peticion) => {
    respuestaAgente = 'Nota interna: falta la ficha';
    for (const locale of ['es', 'en'] as const) {
      const r = await llamar(manejador, { ...peticion, sessionId: 's1', locale });
      expect(r.cuerpo.texto).toBe(RESPUESTA_SUSTITUTA_WEB[locale]);
    }
    respuestaAgente = 'La cámara RGB-D guía la navegación.';
    const r = await llamar(manejador, { ...peticion, sessionId: 's1', locale: 'es' });
    expect(r.cuerpo.texto).toBe(respuestaAgente);
  });
});
