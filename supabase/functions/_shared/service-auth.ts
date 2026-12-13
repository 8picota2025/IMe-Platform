/**
 * Verificación de la clave de servicio en Edge Functions.
 *
 * El `role` de un JWT sin verificar NO prueba nada: con verify_jwt = false
 * cualquiera puede fabricarlo. Aquí solo se usa como filtro para saber si
 * merece la pena preguntar al servidor de Auth, que es quien decide.
 */

import { timingSafeEqualString } from '../../../src/lib/whatsapp-cloud.ts';

const AUTH_TIMEOUT_MS = 5000;

export function bearerToken(authHeader: string | null): string {
  return (authHeader ?? '').replace(/^Bearer\s+/i, '').trim();
}

/** ¿Dice ser una clave de servicio? No implica que lo sea. */
function pareceClaveDeServicio(token: string): boolean {
  if (token.startsWith('sb_secret_')) return true;
  const partes = token.split('.');
  if (partes.length !== 3 || !partes[1]) return false;
  try {
    const payload = JSON.parse(atob(partes[1].replace(/-/g, '+').replace(/_/g, '/'))) as {
      role?: unknown;
    } | null;
    return payload?.role === 'service_role';
  } catch {
    return false;
  }
}

/**
 * true solo si el token es la clave de servicio de este proyecto:
 * 1. coincide con SUPABASE_SERVICE_ROLE_KEY, o
 * 2. es otra clave de servicio vigente (JWT legacy o sb_secret_ distinta de la
 *    inyectada) y Auth la acepta en un endpoint que exige service_role.
 * Cualquier error, timeout o respuesta distinta de 200 deniega.
 */
export async function isServiceRoleToken(
  token: string,
  fetchImpl: typeof fetch = fetch
): Promise<boolean> {
  if (!token) return false;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim() ?? '';
  if (serviceKey && timingSafeEqualString(token, serviceKey)) return true;
  if (!pareceClaveDeServicio(token)) return false;

  const url = Deno.env.get('SUPABASE_URL')?.trim().replace(/\/+$/, '') ?? '';
  if (!url) return false;
  try {
    const res = await fetchImpl(`${url}/auth/v1/admin/users?page=1&per_page=1`, {
      headers: { apikey: token, Authorization: `Bearer ${token}` },
      redirect: 'error',
      signal: AbortSignal.timeout(AUTH_TIMEOUT_MS),
    });
    await res.body?.cancel();
    return res.status === 200;
  } catch {
    return false;
  }
}
