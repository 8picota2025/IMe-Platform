/**
 * crear-pago de extremo a extremo con red simulada: la lista de precios B2B solo
 * se aplica si la sesión verificada por Auth es la del email del pedido.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';

const URL_BASE = 'https://proyecto.supabase.test';
const CLIENTE_B2B = 'compras@hospital.test';
const PRECIO_PUBLICO = 100_000;

for (const [clave, valor] of Object.entries({
  SUPABASE_URL: URL_BASE,
  SUPABASE_SERVICE_ROLE_KEY: 'clave-de-servicio-de-prueba',
  SITE_URL: 'https://sitio.test',
  WOMPI_PUBLIC_KEY: 'pub_test_prueba',
  WOMPI_INTEGRITY_SECRET: 'integridad-de-prueba',
})) {
  Deno.env.set(clave, valor);
}

/** Usuarios que Auth reconoce, por token. Cualquier otro token recibe 401. */
const SESIONES: Record<string, Record<string, unknown>> = {
  'sesion-b2b': { email: CLIENTE_B2B, email_confirmed_at: '2026-01-01T00:00:00Z' },
  'sesion-ajena': { email: 'otra@persona.test', email_confirmed_at: '2026-01-01T00:00:00Z' },
  'sesion-sin-confirmar': { email: CLIENTE_B2B, email_confirmed_at: null },
};

let lista: { descuento_pct: number; activo: boolean };
let preciosLista: Array<{ producto_id: string; precio: number }>;
let authCaido: boolean;
let consultasAuth: number;
let pedido: Record<string, unknown> | null;

const json = (cuerpo: unknown, status = 200) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

globalThis.fetch = (async (entrada: RequestInfo | URL, init?: RequestInit) => {
  const req = new Request(entrada, init);
  const url = new URL(req.url);
  if (url.origin !== URL_BASE) return json({});
  if (url.pathname === '/auth/v1/user') {
    consultasAuth += 1;
    if (authCaido) throw new TypeError('red caida');
    const token = (req.headers.get('authorization') ?? '').replace(/^Bearer /, '');
    const usuario = SESIONES[token];
    return usuario
      ? json({ id: 'u1', aud: 'authenticated', ...usuario })
      : json({ code: 'bad_jwt', message: 'invalid JWT' }, 401);
  }
  const tabla = url.pathname.replace('/rest/v1/', '');
  if (tabla === 'rpc/reservar_stock') return json({ ok: true, reserva_id: 'r1' });
  if (tabla === 'pedidos' && req.method === 'POST') {
    const cuerpo = await req.json();
    pedido = Array.isArray(cuerpo) ? cuerpo[0] : cuerpo;
    return json(null, 201);
  }
  if (tabla === 'clientes') {
    if (req.method === 'POST') return json({ id: 'c1' }, 201);
    const esB2b = url.searchParams.get('email') === `eq.${CLIENTE_B2B}`;
    return json(esB2b ? [{ lista_precio_id: 'l1' }] : []);
  }
  if (tabla === 'listas_precio') return json([lista]);
  if (tabla === 'lista_precio_items') return json(preciosLista);
  if (tabla === 'productos') {
    return json([
      {
        id: 'p1',
        slug: 'guantes',
        familia_id: null,
        nombre_es: 'Guantes',
        nombre_en: null,
        precio_regular: PRECIO_PUBLICO,
        precio_oferta: null,
        moneda: 'COP',
        stock: 50,
        gestionar_stock: false,
        stock_estado: 'instock',
        activo: true,
        disponible: true,
        fulfillment_mode: 'individualizado',
        tarifa_iva_pct: 19,
        retencion_fuente_pct: null,
        retencion_iva_pct: null,
        retencion_ica_pct: null,
      },
    ]);
  }
  return json([]);
}) as typeof fetch;

let handler!: (req: Request) => Promise<Response>;
Deno.serve = ((h: typeof handler) => {
  handler = h;
}) as unknown as typeof Deno.serve;
await import('./index.ts');

/** Precio unitario con el que queda registrado el pedido. */
async function comprar(opciones: { token?: string; email?: string } = {}) {
  consultasAuth = 0;
  pedido = null;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (opciones.token) headers.Authorization = `Bearer ${opciones.token}`;
  const res = await handler(
    new Request(`${URL_BASE}/functions/v1/crear-pago`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        items: [{ slug: 'guantes', cantidad: 1 }],
        cliente: {
          nombre: 'Ana',
          apellido: 'Prueba',
          email: opciones.email ?? CLIENTE_B2B,
          telefono: '+573001112233',
        },
        mercado: 'CO',
        consentimiento_datos: true,
      }),
    })
  );
  const cuerpo = await res.text();
  assertEquals(res.status, 200, cuerpo);
  const registrado = pedido as { items: Array<{ precio_unitario: number }> } | null;
  return registrado?.items[0]?.precio_unitario;
}

function caso(nombre: string, prueba: () => Promise<void>) {
  Deno.test({
    name: `precio B2B: ${nombre}`,
    // La telemetría de la función es fire-and-forget.
    sanitizeOps: false,
    sanitizeResources: false,
    fn: async () => {
      lista = { descuento_pct: 20, activo: true };
      preciosLista = [];
      authCaido = false;
      await prueba();
    },
  });
}

caso('sin cabecera Authorization cobra el precio público', async () => {
  assertEquals(await comprar(), PRECIO_PUBLICO);
});

caso('la clave pública de la web no acredita el email', async () => {
  assertEquals(await comprar({ token: 'clave-publica' }), PRECIO_PUBLICO);
});

caso('la sesión de otra persona no da acceso a la lista', async () => {
  assertEquals(await comprar({ token: 'sesion-ajena' }), PRECIO_PUBLICO);
});

caso('un email sin confirmar no da acceso a la lista', async () => {
  assertEquals(await comprar({ token: 'sesion-sin-confirmar' }), PRECIO_PUBLICO);
});

caso('si Auth no responde, la compra sigue a precio público', async () => {
  authCaido = true;
  assertEquals(await comprar({ token: 'sesion-b2b' }), PRECIO_PUBLICO);
});

caso('la sesión del propio cliente aplica el descuento', async () => {
  assertEquals(await comprar({ token: 'sesion-b2b' }), 80_000);
});

caso('el email se compara sin distinguir mayúsculas ni espacios', async () => {
  assertEquals(await comprar({ token: 'sesion-b2b', email: ' Compras@Hospital.TEST ' }), 80_000);
});

caso('el precio pactado por producto manda sobre el descuento', async () => {
  preciosLista = [{ producto_id: 'p1', precio: 65_000 }];
  assertEquals(await comprar({ token: 'sesion-b2b' }), 65_000);
});

caso('una lista inactiva no se aplica', async () => {
  lista = { descuento_pct: 20, activo: false };
  assertEquals(await comprar({ token: 'sesion-b2b' }), PRECIO_PUBLICO);
});

caso('un comprador sin lista no genera consultas a Auth', async () => {
  assertEquals(
    await comprar({ token: 'sesion-ajena', email: 'otra@persona.test' }),
    PRECIO_PUBLICO
  );
  assertEquals(consultasAuth, 0);
});
