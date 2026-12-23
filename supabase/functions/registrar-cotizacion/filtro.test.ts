/**
 * registrar-cotizacion de extremo a extremo con red simulada: lo rechazado no deja
 * solicitud, ni CRM, ni correos; lo legítimo sigue entrando.
 */
import { assertEquals, assertStringIncludes } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { totalPagarCotizacion } from '../../../src/lib/cotizacion-iva.ts';
import { parseLineasOferta } from '../../../src/lib/cotizacion-oferta.ts';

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
    id: 'p1',
    moneda: 'COP',
    precio_regular: 200_000,
    precio_oferta: 100_000,
    oferta_inicio: null,
    oferta_fin: null,
  },
  {
    slug: 'excluido',
    nombre_es: 'Equipo excluido',
    nombre_en: 'Excluded equipment',
    activo: true,
    id: 'p3',
    moneda: 'COP',
    precio_regular: 100_000,
    precio_oferta: null,
    excluido_iva: true,
  },
  {
    slug: 'al-cinco',
    nombre_es: 'Equipo al 5',
    nombre_en: '5% equipment',
    activo: true,
    id: 'p4',
    moneda: 'COP',
    precio_regular: 100_000,
    precio_oferta: null,
    tarifa_iva_pct: 5,
  },
  {
    slug: 'sin-precio',
    nombre_es: 'Equipo a consultar',
    nombre_en: 'Equipment on request',
    activo: true,
    id: 'p2',
    moneda: 'COP',
    precio_regular: null,
    precio_oferta: null,
  },
  { slug: 'retirado', nombre_es: 'Equipo retirado', nombre_en: null, activo: false },
];

let solicitud: Record<string, unknown> | null;
let externas: string[];
let correos: Array<{ to: string; html: string }>;
let escrituras: string[];
let catalogoCaido: boolean;
/** Tablas de precios que fallan en el caso en curso. */
let preciosCaidos: string[];
let preciosColgados: boolean;
/** Usuarios de Auth con acuerdo B2B; `confirmado` es su correo verificado. */
let b2b: { email: string; confirmado: boolean } | null;
let sesiones: Record<string, string>;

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
  if (url.pathname === '/auth/v1/user') {
    const email = sesiones[(req.headers.get('authorization') ?? '').replace(/^Bearer /, '')];
    return email
      ? json({ id: 'u1', aud: 'authenticated', email, email_confirmed_at: '2026-01-01T00:00:00Z' })
      : json({ code: 'bad_jwt', message: 'invalid JWT' }, 401);
  }
  if (url.pathname === '/auth/v1/admin/users') {
    if (preciosCaidos.includes('auth')) return json({ message: 'caido' }, 500);
    return json({
      users: b2b
        ? [
            {
              id: 'u1',
              email: b2b.email,
              email_confirmed_at: b2b.confirmado ? '2026-01-01T00:00:00Z' : null,
            },
          ]
        : [],
    });
  }
  const tabla = url.pathname.replace('/rest/v1/', '');
  const pidePrecio = tabla !== 'productos' || url.searchParams.get('select')?.includes('precio');
  if (tabla === 'productos' && pidePrecio && preciosColgados) return new Promise(() => {});
  if (pidePrecio && preciosCaidos.includes(tabla)) return json({ message: 'caido' }, 500);
  if (tabla === 'clientes' && req.method === 'GET') {
    const propio = b2b && url.searchParams.get('email') === `eq.${b2b.email}`;
    return json(propio ? [{ lista_precio_id: 'l1' }] : []);
  }
  if (tabla === 'listas_precio') return json([{ descuento_pct: 20, activo: true }]);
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
      preciosCaidos = [];
      preciosColgados = false;
      b2b = null;
      sesiones = {};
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

async function correosDe(cambios: Record<string, unknown>, cabeceras: Record<string, string> = {}) {
  const { status, cuerpo } = await enviar(cambios, cabeceras);
  assertEquals(status, 200);
  assertEquals(
    Object.keys(cuerpo).sort(),
    ['emails', 'ok', 'twenty'],
    'sin precios en la respuesta'
  );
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

const CAMA = { slug: 'cama-x1', nombre: 'Cama X1', cantidad: 2 };
const FALSA = { ...CAMA, precio_unitario: 7, subtotal: 14, moneda: 'USD' };
/** Intl separa el símbolo con un espacio duro. */
const plano = (html: string) => html.replace(/\u00a0/g, ' ');

for (const tipo_solicitud of ['cotizacion', 'compra_a_valorar']) {
  for (const locale of ['es', 'en']) {
    caso(`precios ${tipo_solicitud} ${locale}: del catálogo, no del navegador`, async () => {
      const { cliente, interno } = await correosDe({
        tipo_solicitud,
        locale,
        moneda: 'EUR',
        total_estimado: 14,
        productos: [FALSA],
      });
      const [unidad, total] =
        locale === 'en' ? ['COP 119,000', 'COP 238,000'] : ['$ 119.000', '$ 238.000'];
      for (const html of [cliente, interno]) {
        assertStringIncludes(plano(html), unidad);
        assertStringIncludes(plano(html), total);
      }
      assertEquals(/USD|EUR/.test(cliente), false);
      assertStringIncludes(interno, 'Precio mostrado en la web');
      assertEquals(cliente.includes('Precio mostrado en la web'), false);
      const [linea] = solicitud?.productos as Array<Record<string, unknown>>;
      assertEquals(
        [linea?.precio_unitario, linea?.subtotal, linea?.moneda],
        [100_000, 200_000, 'COP']
      );
      assertEquals([solicitud?.total_estimado, solicitud?.moneda], [238_000, 'COP']);
    });
  }
}

caso('precios: sin precio dice por validar y queda fuera del total', async () => {
  const productos = [CAMA, { slug: 'sin-precio', nombre: 'x', cantidad: 1, precio_unitario: 5 }];
  for (const [locale, pendiente, nota] of [
    ['es', 'Unitario: por validar', 'Total orientativo sin los productos por validar: $ 238.000'],
    ['en', 'Unit: to be validated', 'excluding products to be validated: COP 238,000'],
  ] as const) {
    const { cliente } = await correosDe({ locale, productos, tipo_solicitud: 'compra_a_valorar' });
    assertStringIncludes(cliente, pendiente);
    assertStringIncludes(plano(cliente), nota);
    assertEquals(/(\$|COP) 0\b/.test(plano(cliente)), false);
    assertEquals(solicitud?.total_estimado, 238_000);
  }
});

caso('precios: moneda no válida no rompe el envío', async () => {
  for (const moneda of ['a.test', 'XX', 5]) {
    const { cliente } = await correosDe({ moneda, productos: [{ ...CAMA, moneda }] });
    assertStringIncludes(plano(cliente), '$ 119.000');
    assertEquals(solicitud?.moneda, 'COP');
  }
});

caso('precios: si falla la consulta, guarda y envía por validar', async () => {
  b2b = { email: 'ana@hospital.test', confirmado: true };
  for (const tabla of ['productos', 'clientes', 'listas_precio', 'lista_precio_items']) {
    preciosCaidos = [tabla];
    const { cliente, interno } = await correosDe({ productos: [FALSA] });
    assertStringIncludes(cliente, 'por validar', tabla);
    assertStringIncludes(interno, 'No se pudieron consultar los precios', tabla);
    assertEquals(solicitud?.total_estimado, null);
  }
});

const PUBLICO = '$ 119.000';
const PRECIO_B2B = '$ 95.200';

caso('B2B: sesión verificada del mismo correo', async () => {
  // Aunque no se pueda consultar el directorio de usuarios, la sesión basta.
  preciosCaidos = ['auth'];
  b2b = { email: 'ana@hospital.test', confirmado: true };
  sesiones = { 'sesion-ana': 'ana@hospital.test' };
  const { cliente, interno } = await correosDe(
    { productos: [CAMA] },
    { Authorization: 'Bearer sesion-ana' }
  );
  assertStringIncludes(plano(cliente), PRECIO_B2B);
  assertStringIncludes(interno, 'Precios del acuerdo B2B');
  assertEquals(solicitud?.total_estimado, 190_400);
});

caso('B2B: sin sesión, solo si el destinatario es el correo confirmado', async () => {
  b2b = { email: 'ana@hospital.test', confirmado: true };
  assertStringIncludes(plano((await correosDe({ productos: [CAMA] })).cliente), PRECIO_B2B);

  b2b = { email: 'ana@hospital.test', confirmado: false };
  const { cliente, interno } = await correosDe({ productos: [CAMA] });
  assertStringIncludes(plano(cliente), PUBLICO);
  assertEquals(cliente.includes('B2B'), false);
  assertStringIncludes(interno, 'acuerdo B2B sin aplicar');
});

caso('B2B: la sesión de otra persona no traslada su precio', async () => {
  b2b = { email: 'compras@hospital.test', confirmado: true };
  sesiones = { 'sesion-b2b': 'compras@hospital.test' };
  const { cliente } = await correosDe(
    { productos: [CAMA] },
    { Authorization: 'Bearer sesion-b2b' }
  );
  assertStringIncludes(plano(cliente), PUBLICO);
});

/** Total al abrir la solicitud en /comercial, sin tocar nada. */
const totalComercial = () =>
  totalPagarCotizacion(parseLineasOferta(solicitud?.productos), {
    impuestosIncluidos: false,
    moneda: String(solicitud?.moneda),
  });

const IVA_VARIADO = ['cama-x1', 'excluido', 'al-cinco'].map(slug => ({
  slug,
  nombre: slug,
  cantidad: 2,
}));
const REFERENCIA =
  'Precio de referencia para Colombia; los impuestos dependen del producto y del destino.';

for (const [nombre, cambios, total, nota] of [
  ['mercado CO', { mercado: 'CO' }, 648_000, null],
  ['sin mercado', { telefono_pais: '57' }, 648_000, REFERENCIA],
  ['mercado INTL', { mercado: 'INTL' }, 600_000, 'Precios sin impuestos'],
  ['otro país', { telefono_pais: '52' }, 600_000, 'Precios sin impuestos'],
  ['moneda USD', { moneda: 'USD' }, 600_000, 'Precios sin impuestos'],
  ['CO con teléfono extranjero', { mercado: 'CO', telefono_pais: '1' }, 648_000, null],
] as const) {
  caso(`IVA ${nombre}: por producto y destino, igual en /comercial`, async () => {
    const { cliente, interno } = await correosDe({ ...cambios, productos: IVA_VARIADO });
    const lineas = solicitud?.productos as Array<{ precio_unitario: number }>;
    assertEquals(
      lineas.map(l => l.precio_unitario),
      [100_000, 100_000, 100_000]
    );
    assertEquals([solicitud?.total_estimado, totalComercial()], [total, total]);
    for (const html of [cliente, interno]) {
      assertStringIncludes(plano(html), `Total orientativo: $ ${total.toLocaleString('es-CO')}`);
      if (nota) assertStringIncludes(html, nota);
      else assertEquals(/Precio de referencia|sin impuestos/.test(html), false);
    }
  });
}

caso('IVA omitido por el prefijo: aviso sólo al equipo', async () => {
  const aviso =
    'Sin IVA por el prefijo del teléfono (+52); confirma el destino antes de enviar la oferta.';
  const productos = [CAMA];
  const { cliente, interno } = await correosDe({ telefono_pais: '52', productos });
  assertStringIncludes(interno, aviso);
  assertEquals(cliente.includes('prefijo'), false);
  for (const cambios of [
    { telefono_pais: '52', mercado: 'INTL', productos },
    { telefono_pais: '52', moneda: 'USD', productos },
    { telefono_pais: '57', productos },
    { telefono_pais: '52' },
  ]) {
    assertEquals((await correosDe(cambios)).interno.includes('prefijo'), false);
  }
});

caso('IVA en inglés: referencia para Colombia y precios sin impuestos', async () => {
  const productos = [CAMA];
  assertStringIncludes(
    (await correosDe({ locale: 'en', productos })).cliente,
    'Reference price for Colombia; taxes depend on the product and destination.'
  );
  const { cliente } = await correosDe({ locale: 'en', productos, mercado: 'INTL' });
  assertStringIncludes(cliente, 'Prices exclude taxes');
  assertStringIncludes(plano(cliente), 'COP 100,000');
});

caso('B2B: /comercial abre con el mismo total que el correo', async () => {
  b2b = { email: 'ana@hospital.test', confirmado: true };
  await correosDe({ productos: [CAMA, { ...CAMA, slug: 'excluido' }] });
  assertEquals([solicitud?.total_estimado, totalComercial()], [350_400, 350_400]);
});

caso('precios: si la consulta no responde en 3 s, guarda y envía por validar', async () => {
  preciosColgados = true;
  const inicio = Date.now();
  const espera = new Promise<null>(r => setTimeout(() => r(null), 6000));
  const r = await Promise.race([correosDe({ productos: [CAMA] }), espera]);
  assertEquals(r === null, false, 'sin límite de tiempo');
  assertEquals(Date.now() - inicio < 4500, true);
  assertStringIncludes(r?.cliente ?? '', 'por validar');
  assertEquals(solicitud?.total_estimado, null);
});

caso('cantidades enteras, mínimo una', async () => {
  for (const [cantidad, esperada] of [
    [2.9, 2],
    [0.5, 1],
    [-3, 1],
    ['x', 1],
  ]) {
    await correosDe({ productos: [{ ...CAMA, cantidad }] });
    const [linea] = solicitud?.productos as Array<{ cantidad: number }>;
    assertEquals(linea?.cantidad, esperada);
  }
});
