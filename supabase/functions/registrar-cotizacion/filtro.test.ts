/**
 * registrar-cotizacion de extremo a extremo con red simulada: lo rechazado no deja
 * solicitud, ni CRM, ni correos; lo legítimo sigue entrando.
 */
import { assertEquals, assertStringIncludes } from 'https://deno.land/std@0.224.0/assert/mod.ts';

const URL_BASE = 'https://proyecto.supabase.test';
Deno.env.set('SUPABASE_URL', URL_BASE);
Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'clave-de-servicio-de-prueba');
Deno.env.set('RESEND_API_KEY', 'clave-de-correo-de-prueba');
Deno.env.delete('SENTRY_DSN');

const CATALOGO = [
  {
    slug: 'cama-x1',
    nombre_es: 'Cama X1',
    nombre_en: 'X1 Bed',
    sku: 'SKU-X1',
    especificaciones: [{ clave: 'Modelo', valor: 'MOD-X1' }],
    activo: true,
  },
  { slug: 'retirado', nombre_es: 'Equipo retirado', nombre_en: null, activo: false },
];

let solicitud: Record<string, unknown> | null;
let externas: string[];
let correos: Array<{ to: string; html: string }>;
let escrituras: string[];
let catalogoCaido: boolean;

const json = (cuerpo: unknown, status = 200) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

globalThis.fetch = (async (entrada: RequestInfo | URL, init?: RequestInit) => {
  const req = new Request(entrada, init);
  const url = new URL(req.url);
  if (url.origin !== URL_BASE) {
    externas.push(url.hostname);
    if (url.hostname === 'api.resend.com') {
      const { to, html } = (await req.json()) as { to: string | string[]; html: string };
      correos.push({ to: [to].flat().join(), html });
    }
    return json({ id: 'correo' });
  }
  const tabla = url.pathname.replace('/rest/v1/', '');
  // El límite por IP y la telemetría sí escriben siempre.
  if (req.method !== 'GET' && tabla !== 'asesor_rate_limit' && tabla !== 'eventos_sistema') {
    escrituras.push(tabla);
  }
  if (tabla === 'productos') {
    if (catalogoCaido) return json({ message: 'caido' }, 500);
    const pedidos = url.searchParams.get('slug') ?? '';
    assertEquals(url.searchParams.get('activo'), 'eq.true');
    return json(CATALOGO.filter(p => p.activo && pedidos.includes(p.slug)));
  }
  if (tabla === 'solicitudes_cotizacion' && req.method === 'POST') {
    solicitud = await req.json();
    return json([{ id: 's1' }], 201);
  }
  return json([]);
}) as typeof fetch;

let handler!: (req: Request) => Promise<Response>;
Deno.serve = ((h: typeof handler) => {
  handler = h;
}) as unknown as typeof Deno.serve;
await import('./index.ts');

async function enviar(cambios: Record<string, unknown>, cabeceras: Record<string, string> = {}) {
  solicitud = null;
  externas = [];
  correos = [];
  escrituras = [];
  const res = await handler(
    new Request(`${URL_BASE}/functions/v1/registrar-cotizacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...cabeceras },
      body: JSON.stringify({
        origen: 'formulario_contacto',
        locale: 'es',
        nombre: 'Ana Prueba',
        email: 'ana@hospital.test',
        mensaje: 'Necesito cotización y plazo de entrega.',
        consentimiento_datos: true,
        productos: [],
        ...cambios,
      }),
    })
  );
  const cuerpo = (await res.json()) as { ok?: boolean; error?: { code: string; message: string } };
  return { status: res.status, cuerpo };
}

function caso(nombre: string, prueba: () => Promise<void>) {
  Deno.test({
    name: `registrar-cotizacion: ${nombre}`,
    // La telemetría de la función es fire-and-forget.
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async () => {
      catalogoCaido = false;
      await prueba();
    },
  });
}

async function rechaza(cambios: Record<string, unknown>, status: number, code: string) {
  const r = await enviar(cambios);
  assertEquals([r.status, r.cuerpo.error?.code], [status, code]);
  assertEquals(
    { solicitud, externas, escrituras },
    { solicitud: null, externas: [], escrituras: [] }
  );
  return r.cuerpo.error?.message ?? '';
}

const OFERTA =
  'Just saw I-ME on Mcp Registry. We do it for you: 100 live listings guaranteed for $99, each with a backlink to i-me.com.co.';

caso('rechaza una oferta no solicitada', async () => {
  await rechaza({ mensaje: OFERTA }, 422, 'SOLICITUD_RECHAZADA');
});

caso('rechaza la oferta troceada como productos (formulario antiguo en caché)', async () => {
  const productos = OFERTA.split(',').map(nombre => ({ slug: '', nombre, cantidad: 1 }));
  await rechaza({ mensaje: 'Hi', productos }, 422, 'SOLICITUD_RECHAZADA');
});

caso('rechaza texto libre como producto y dice cuál', async () => {
  const productos = [{ slug: '', nombre: 'Películas térmicas', cantidad: 1 }];
  assertStringIncludes(
    await rechaza({ productos }, 422, 'PRODUCTO_NO_LISTADO'),
    'Películas térmicas'
  );
});

caso('rechaza slugs inventados y productos retirados, aunque otro sí exista', async () => {
  for (const slug of ['no-existe', 'retirado', 'cama-x1,retirado']) {
    const productos = [
      { slug: 'cama-x1', nombre: 'Cama X1', cantidad: 1 },
      { slug, nombre: 'Otro', cantidad: 1 },
    ];
    await rechaza({ productos }, 422, 'PRODUCTO_NO_LISTADO');
  }
});

caso('rechaza si se rellena el campo trampa', async () => {
  await rechaza({ website: 'https://spam.test' }, 400, 'BAD_REQUEST');
});

caso('si el catálogo no responde, no registra nada sin comprobar', async () => {
  catalogoCaido = true;
  await rechaza({ productos: [{ slug: 'cama-x1', nombre: 'Cama X1' }] }, 500, 'INTERNAL_ERROR');
});

caso('registra un producto del catálogo con el nombre de la base', async () => {
  const productos = [{ slug: 'cama-x1', nombre: 'Nombre manipulado', cantidad: 2 }];
  assertEquals((await enviar({ productos })).status, 200);
  const [linea] = solicitud?.productos as Array<Record<string, unknown>>;
  assertEquals([linea?.slug, linea?.nombre, linea?.cantidad], ['cama-x1', 'Cama X1', 2]);
  await enviar({ productos, locale: 'en' });
  assertEquals((solicitud?.productos as Array<{ nombre: string }>)[0]?.nombre, 'X1 Bed');
});

caso('registra una consulta legítima sin productos', async () => {
  assertEquals((await enviar({})).status, 200);
  assertEquals(solicitud?.productos, []);
});

const LIBRE = 'TEXTO-LIBRE https://ajeno.test';

async function correosDe(cambios: Record<string, unknown>) {
  assertEquals((await enviar(cambios)).status, 200);
  const cliente = correos.filter(c => c.to === 'ana@hospital.test');
  const interno = correos.find(c => c.to !== 'ana@hospital.test');
  assertEquals(cliente.length, 1);
  return { cliente: cliente[0]?.html ?? '', interno: interno?.html ?? '' };
}

for (const locale of ['es', 'en']) {
  for (const tipo_solicitud of ['cotizacion', 'compra_a_valorar']) {
    caso(`acuse ${tipo_solicitud} ${locale}: datos del catálogo, sin texto libre`, async () => {
      const { cliente, interno } = await correosDe({
        locale,
        tipo_solicitud,
        nombre: 'Ana ajeno.test',
        empresa: LIBRE,
        mensaje: LIBRE,
        productos: [
          {
            slug: 'cama-x1',
            nombre: LIBRE,
            cantidad: 2,
            modelo: LIBRE,
            url: 'https://i-me.com.co/?q=TEXTO-LIBRE',
          },
        ],
      });
      for (const ajeno of ['TEXTO-LIBRE', 'ajeno.test']) {
        assertEquals(cliente.includes(ajeno), false, `el acuse contiene ${ajeno}`);
      }
      assertStringIncludes(cliente, locale === 'en' ? '2 x X1 Bed' : '2 x Cama X1');
      assertStringIncludes(
        cliente,
        `https://i-me.com.co/${locale === 'en' ? 'en/products' : 'es/productos'}/cama-x1/`
      );
      assertEquals(/[0-9a-f]{8}-[0-9a-f]{4}-4/.test(cliente), true, 'falta la referencia');
      assertEquals(cliente.includes('<pre></pre>'), false);
      assertStringIncludes(interno, 'TEXTO-LIBRE https://ajeno.test');
      assertStringIncludes(interno, 'Ana ajeno.test');
    });
  }
}

caso('acuse: conserva el nombre corriente y la referencia que figura en el catálogo', async () => {
  for (const modelo of ['mod-x1', 'SKU-X1']) {
    const { cliente } = await correosDe({
      productos: [{ slug: 'cama-x1', nombre: 'Cama X1', cantidad: 1, modelo }],
    });
    assertStringIncludes(cliente, 'Hola Ana Prueba');
    assertStringIncludes(cliente, `(Ref. ${modelo.toUpperCase()})`);
  }
});

caso('acuse: también se envía sin productos', async () => {
  const { cliente } = await correosDe({
    mensaje: LIBRE,
    moneda: 'a.test',
    tipo_solicitud: 'compra_a_valorar',
  });
  assertStringIncludes(cliente, '(sin productos especificos)');
  assertEquals(/TEXTO-LIBRE|a\.test/.test(cliente), false);
});

caso('el canary autenticado sigue sin guardar ni enviar nada', async () => {
  Deno.env.set('CANARY_SMOKE_SECRET', 'secreto-de-prueba');
  const r = await enviar({ origen: 'canary_ci' }, { 'x-ime-canary-secret': 'secreto-de-prueba' });
  Deno.env.delete('CANARY_SMOKE_SECRET');
  assertEquals(r.status, 200);
  assertEquals(
    { solicitud, externas, escrituras },
    { solicitud: null, externas: [], escrituras: [] }
  );
});

caso('acuse: saludo corto al cliente y nombre completo al equipo', async () => {
  for (const [nombre, saludo] of [
    ['José María de la Cruz y Gómez', 'Hola José María</h2>'],
    ['Dra.María Ñúñez (Compras)', 'Hola Dra. María Ñúñez</h2>'],
    ['Su cuenta vence hoy llame ya', 'Hola Su cuenta</h2>'],
    ['Ana Pérez ajeno.test', 'Hola </h2>'],
  ] as const) {
    const { cliente, interno } = await correosDe({ nombre });
    assertStringIncludes(cliente, saludo);
    assertStringIncludes(interno, nombre);
  }
});
