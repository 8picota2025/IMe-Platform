/**
 * Auth admin para Edge Functions invocadas desde /admin (JWT) o service_role.
 */

import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { bearerToken, isServiceRoleToken } from './service-auth.ts';

const DEFAULT_ROLES = new Set(['owner', 'admin', 'ventas', 'operaciones']);

export async function requireAdmin(
  supabase: SupabaseClient,
  authHeader: string | null,
  roles: Set<string> = DEFAULT_ROLES
): Promise<
  { ok: true; userId: string | null; email: string | null; role: string | null } | { ok: false }
> {
  const token = bearerToken(authHeader);
  if (!token) return { ok: false };

  if (await isServiceRoleToken(token)) {
    return { ok: true, userId: null, email: null, role: 'service_role' };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser(token);
  if (userError || !user) return { ok: false };

  const { data: profile } = await supabase
    .from('admin_profiles')
    .select('rol, activo')
    .eq('user_id', user.id)
    .maybeSingle();
  const p = profile as { rol?: string; activo?: boolean } | null;
  if (!p?.activo || !roles.has(p.rol ?? '')) return { ok: false };
  return { ok: true, userId: user.id, email: user.email ?? null, role: p.rol ?? null };
}
