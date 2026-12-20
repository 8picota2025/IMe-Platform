# CI: despliegue de Edge Functions (Supabase)

Workflow: `.github/workflows/deploy-supabase-functions.yml`.

## Cuándo se ejecuta

- **Push a `main`** si cambian rutas bajo `paths` (funciones, `config.toml`, libs MCP/comercio compartidas, el propio workflow).
- **`workflow_dispatch`** manual.

`concurrency`: un solo deploy a la vez (`cancel-in-progress: true`).

## Qué hace cada job

1. **Checkout** + `supabase/setup-cli`.
2. **`secrets set`** — empuja variables de Edge desde GitHub Secrets al proyecto `nnfbucwiasuggyfoyydo`.
   - Solo entradas **con valor**: líneas vacías se filtran (`grep -vE '^[A-Z_]+=$'`) para no **pisar** secretos reales con cadenas vacías (incidentes documentados jul-2026).
3. **`supabase functions deploy --yes`** — todas las funciones del repo.
   - Hasta **3 reintentos** con pausa de 20 s (fallos esm.sh 522 al bundlear).

No aplica migraciones SQL. El orden seguro en cambios que tocan BD + funciones:

1. Migración (`deploy-supabase-migrations.yml` o SQL manual).
2. Merge que dispare este workflow (o `workflow_dispatch`).

Ejemplo: `mcp-cliente` depende de tablas/token creados en migración `20261128120000_mcp_cliente_superficie.sql`.

## Paths que redeployan funciones

Además de `supabase/functions/**` y `supabase/config.toml`, un push en `main` redeploya si cambian:

- `src/lib/mcp-comercio-*.ts`, `src/lib/mcp-cliente-*.ts`
- `src/lib/comercio-operacion.ts`, `commerce-policy.ts`, módulos `cotizacion-*` usados en Edge

Las funciones importan código desde `src/lib/`; un fix solo en `src/lib/mcp-cliente-http.ts` **sí** debe disparar deploy aunque no se edite `supabase/functions/mcp-cliente/index.ts`.

## Secretos relevantes (lista parcial)

El workflow puede sincronizar, entre otros: `SUPABASE_SERVICE_ROLE_KEY`, pasarelas Wompi/Stripe, LLM/OCR, Turnstile asesor, tokens `IME_MCP_COMERCIO_*`, WhatsApp Cloud, Siigo/DIAN, hooks CMS (`GITHUB_TOKEN`, `CI_DEPLOY_HOOK`).

Los nombres exactos están en el bloque `cat > .secrets.env` del workflow. Añadir un secret nuevo requiere:

1. Crearlo en GitHub → Settings → Secrets.
2. Añadir la línea `NOMBRE=${{ secrets.NOMBRE }}` al workflow si la función lo lee con `Deno.env.get`.

## Verificación local (sin deploy)

```bash
supabase functions serve mcp-cliente --env-file .env
npm run test   # incluye tests HTTP de mcp-cliente en src/lib/
```

Documentación por superficie:

- Operador comercio (HTTP): `docs/mcp-ime-comercio-http.md`
- Cliente externo (HTTP): `docs/MCP_CLIENT_GUIDE.md`

## Relación con otros workflows

| Workflow | Rol |
| -------- | --- |
| `deploy-supabase-migrations.yml` | DDL/DML en Postgres (manual dispatch) |
| `ci.yml` | Lint, test, build; no despliega Edge |
| `deploy-prod.yml` / `deploy-preprod.yml` | `dist/` a Hostinger |

Riesgo: mergear código Edge que asume columnas nuevas **antes** de aplicar la migración deja funciones en error en runtime hasta corregir el orden.