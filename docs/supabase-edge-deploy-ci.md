# CI: Edge Functions y secretos Supabase

Workflow: `.github/workflows/deploy-supabase-functions.yml`

## Cuándo corre

- Push a `main` si cambian:
  - `supabase/functions/**`, `supabase/config.toml`
  - `src/lib/**` (excepto `*.test.ts`) — las funciones importan módulos compartidos (pagos, IVA, WhatsApp, etc.)
  - El propio workflow
- `workflow_dispatch` manual

`concurrency`: grupo `deploy-supabase-functions`, `cancel-in-progress: false` (evita mezclar versiones entre funciones).

## Pasos relevantes

1. `npm ci && npm run test && npm run test:edge`
2. Supabase CLI: push de secretos desde GitHub Secrets (solo claves con valor; secretos vacíos no se envían para no pisar producción — incidentes jul-2026)
3. `supabase functions deploy` del set configurado en el workflow

Proyecto ref fijo en CI: `nnfbucwiasuggyfoyydo`.

## Orden con migraciones

| Workflow | Trigger | Rol |
| -------- | ------- | --- |
| `deploy-supabase-migrations.yml` | `workflow_dispatch` | `supabase db push`, cron SQL, columnas nuevas |
| `deploy-supabase-functions.yml` | push `main` (paths) | Código Deno + secretos |

Regla operativa (ver también `docs/WHATSAPP_CLOUD_API.md`): aplicar migraciones **antes** de desplegar funciones que dependan de tablas/columnas nuevas. Un webhook en producción sin su migración deja clientes sin respuesta.

## Secretos típicos (nombres)

Lista completa en el workflow; incluye `SITE_URL`, pasarelas (`WOMPI_*`, `STRIPE_*`), `IMEIA_*`, `WHATSAPP_*`, LLM/embeddings, Turnstile, tokens MCP, etc. Valores solo en GitHub Secrets / Supabase dashboard — nunca en `dist/` ni en el repo.

## Troubleshooting

| Síntoma | Qué revisar |
| ------- | ----------- |
| Deploy verde pero función antigua | Path filter: ¿el cambio fue solo en `src/components` sin tocar `src/lib`? Forzar `workflow_dispatch`. |
| Función rompe tras merge | Logs en Supabase → Functions; comparar secretos faltantes vs `.secrets.env` del workflow. |
| Tests edge fallan en CI | Reproducir `npm run test:edge` local con Deno v2. |