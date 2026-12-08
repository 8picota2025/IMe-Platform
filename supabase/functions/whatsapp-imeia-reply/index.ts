import { getServerSupabase } from '../_shared/supabase-server.ts';
import { replyToWhatsAppBatch } from '../_shared/whatsapp-reply.ts';
import { aplicarGuardrailInvima } from '../../../src/lib/asesor-guardrails.ts';
import { aplicarMuroCanal } from '../../../src/lib/muro-canal.ts';
import { esTokenWorkerHermes } from '../_shared/imeia-route.ts';
import {
  resolveWhatsAppGraphConfig,
  timingSafeEqualString,
} from '../../../src/lib/whatsapp-cloud.ts';

Deno.serve(async req => {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  const bearer = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  const secrets = [
    Deno.env.get('IMEIA_AGENT_WEBHOOK_KEY'),
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
  ];
  const conSecreto =
    !!bearer && secrets.some(secret => secret && timingSafeEqualString(bearer, secret));
  // Worker Hermes (failover): token propio verificado por hash en BD.
  if (!conSecreto && !(await esTokenWorkerHermes(getServerSupabase(), bearer)))
    return new Response(null, { status: 401 });
  const input = await req.json().catch(() => null);
  if (
    typeof input?.claim_token !== 'string' ||
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(input.claim_token) ||
    typeof input?.body !== 'string' ||
    !input.body.trim() ||
    input.body.length > 4096
  )
    return new Response(null, { status: 400 });
  const graph = resolveWhatsAppGraphConfig({
    WHATSAPP_TOKEN: Deno.env.get('WHATSAPP_TOKEN'),
    WHATSAPP_PHONE_NUMBER_ID: Deno.env.get('WHATSAPP_PHONE_NUMBER_ID'),
    WHATSAPP_API_VERSION: Deno.env.get('WHATSAPP_API_VERSION'),
  });
  if (!graph) return new Response(null, { status: 503 });
  try {
    // MURO DE CANAL (orden Shoky 08-12-2026): nada interno sale a clientes.
    const muro = aplicarMuroCanal(input.body.trim());
    if (muro.bloqueado) {
      // Registro interno para revisión; al cliente va la respuesta sustituta.
      console.warn('[muro-canal] contenido interno interceptado en claim', input.claim_token);
    }
    const result = await replyToWhatsAppBatch(
      getServerSupabase(),
      graph,
      input.claim_token,
      aplicarGuardrailInvima(muro.body)
    );
    const payload = result.error ? { ok: false as const, error: result.error } : { ok: result.ok };
    return Response.json(payload, { status: result.status });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
});
