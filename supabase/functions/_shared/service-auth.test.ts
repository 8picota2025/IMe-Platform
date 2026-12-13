import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { bearerToken, isServiceRoleToken } from './service-auth.ts';
import { requireAdmin } from './admin-auth.ts';

const CLAVE = 'clave-de-servicio-de-prueba';
Deno.env.set('SUPABASE_URL', 'https://proyecto.supabase.test');
Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', CLAVE);

const b64 = (v: unknown) =>
  btoa(JSON.stringify(v)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const jwt = (payload: unknown) => `${b64({ alg: 'HS256' })}.${b64(payload)}.firma`;

/** Auth simulado: responde `status` y registra las llamadas. */
function auth(status: number | Error) {
  const llamadas: Array<{ url: string; headers: Headers }> = [];
  const impl = ((url: string, init?: RequestInit) => {
    llamadas.push({ url, headers: new Headers(init?.headers) });
    return status instanceof Error
      ? Promise.reject(status)
      : Promise.resolve(new Response(status === 204 ? null : '{}', { status }));
  }) as unknown as typeof fetch;
  return { impl, llamadas };
}

Deno.test('clave exacta: se acepta sin consultar a Auth', async () => {
  const a = auth(500);
  assertEquals(await isServiceRoleToken(CLAVE, a.impl), true);
  assertEquals(a.llamadas.length, 0);
});

Deno.test('JWT que dice service_role pero Auth no reconoce: se rechaza', async () => {
  for (const status of [401, 403, 404, 500, 204]) {
    assertEquals(await isServiceRoleToken(jwt({ role: 'service_role' }), auth(status).impl), false);
  }
});

Deno.test('sb_secret_ inventada: se rechaza', async () => {
  assertEquals(await isServiceRoleToken('sb_secret_inventada', auth(401).impl), false);
});

Deno.test('JWT legacy vigente: lo decide Auth con ese mismo token', async () => {
  const a = auth(200);
  const token = jwt({ role: 'service_role' });
  assertEquals(await isServiceRoleToken(token, a.impl), true);
  assertEquals(
    a.llamadas[0]?.url.startsWith('https://proyecto.supabase.test/auth/v1/admin/'),
    true
  );
  assertEquals(a.llamadas[0]?.headers.get('apikey'), token);
  assertEquals(a.llamadas[0]?.headers.get('authorization'), `Bearer ${token}`);
});

Deno.test('fallo de red: deniega', async () => {
  assertEquals(
    await isServiceRoleToken(jwt({ role: 'service_role' }), auth(new Error('timeout')).impl),
    false
  );
});

Deno.test('tokens que no son de servicio: se rechazan sin consultar', async () => {
  const a = auth(200);
  for (const t of ['', 'opaco', 'a.b.c', jwt({ role: 'authenticated' }), jwt(null), `${CLAVE}x`]) {
    assertEquals(await isServiceRoleToken(t, a.impl), false);
  }
  assertEquals(a.llamadas.length, 0);
});

Deno.test('sin clave configurada: un token vacío no pasa', async () => {
  Deno.env.delete('SUPABASE_SERVICE_ROLE_KEY');
  try {
    assertEquals(await isServiceRoleToken('', auth(200).impl), false);
  } finally {
    Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', CLAVE);
  }
});

Deno.test('bearerToken quita el prefijo y los espacios', () => {
  assertEquals(bearerToken('bearer  abc '), 'abc');
  assertEquals(bearerToken(null), '');
});

function supabaseFalso(user: unknown, perfil: unknown) {
  return {
    auth: { getUser: () => Promise.resolve({ data: { user }, error: null }) },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: perfil }) }) }),
    }),
  } as unknown as Parameters<typeof requireAdmin>[0];
}

Deno.test('requireAdmin: rechaza el JWT de servicio que Auth no reconoce', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = auth(401).impl;
  try {
    const r = await requireAdmin(
      supabaseFalso(null, null),
      `Bearer ${jwt({ role: 'service_role' })}`
    );
    assertEquals(r.ok, false);
  } finally {
    globalThis.fetch = original;
  }
});

Deno.test('requireAdmin: clave real y staff activo pasan; inactivo o sin rol no', async () => {
  const servicio = await requireAdmin(supabaseFalso(null, null), `Bearer ${CLAVE}`);
  assertEquals(servicio.ok && servicio.role, 'service_role');
  const sesion = `Bearer ${jwt({ role: 'authenticated' })}`;
  const user = { id: 'u1', email: null };
  const con = async (perfil: unknown) =>
    (await requireAdmin(supabaseFalso(user, perfil), sesion)).ok;
  assertEquals(await con({ rol: 'ventas', activo: true }), true);
  assertEquals(await con({ rol: 'ventas', activo: false }), false);
  assertEquals(await con({ rol: 'cliente', activo: true }), false);
  assertEquals(await con(null), false);
});
