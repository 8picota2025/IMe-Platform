# Deploy de Edge Functions (CI)

Workflow: `.github/workflows/deploy-supabase-functions.yml`  
Proyecto: `nnfbucwiasuggyfoyydo`

## Cuándo se dispara

- **Push a `main`** si cambian:
  - `supabase/functions/**`, `supabase/config.toml`
  - Módulos compartidos con MCP/comercio: `src/lib/mcp-comercio-*.ts`, `mcp-cliente-*.ts`, `comercio-operacion.ts`, `commerce-policy.ts`, `cotizacion-*.ts`, etc. (lista completa en el `paths` del workflow)
- **`workflow_dispatch`** manual desde GitHub Actions.

Concurrencia: un solo deploy a la vez (`cancel-in-progress: true`).

## Pasos del job

1. Checkout + `supabase/setup-cli`.
2. **Secrets en Supabase**: genera `.secrets.env` desde GitHub Secrets, filtra líneas vacías (`grep -vE '^[A-Z_]+=$'`) y ejecuta `supabase secrets set`. Las claves vacías **no** se envían (evita pisar secretos de producción con cadena vacía — incidentes 2026-07).
3. **Deploy**: `supabase functions deploy --project-ref … --yes` con hasta 3 reintentos (pausa 20 s) por fallos transitorios de `esm.sh` al bundlear.

## Secretos GitHub relevantes

No documentar valores. Nombres usados en el workflow incluyen: `SUPABASE_ACCESS_TOKEN`, `SUPABASE_SERVICE_ROLE_KEY`, pasarelas Wompi/Stripe, `MAILER_*`, LLM/OCR, WhatsApp, Twenty, Siigo/DIAN, tokens MCP (`IME_MCP_COMERCIO_*`), `CMS_GITHUB_TOKEN`, `CI_DEPLOY_HOOK`, etc. (ver el bloque `cat > .secrets.env` en el YAML).

## Deploy local (emergencia)

Mismos prerequisitos que en `docs/commercial-quote-dev.md`:

```bash
npx supabase functions deploy <nombre> --project-ref nnfbucwiasuggyfoyydo
```

Preferir el workflow en `main` para que secretos y todas las funciones queden alineados.

## Migraciones SQL

Cambios de esquema van por `.github/workflows/deploy-supabase-migrations.yml`, no por este workflow.

## Verificación post-deploy

- `docs/qa-ime/13_INFRASTRUCTURE.md` (smoke / canary según release).
- Tras cambios en cotización o pagos: pruebas en `docs/commercial-quote-dev.md` y `docs/pagos-lista-precios-b2b.md`.