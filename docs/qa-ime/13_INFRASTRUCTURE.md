# Infraestructura y despliegue

- Frontend: Astro estático en Hostinger vía FTP/FTPS (`dist/`).
- Backend: Supabase alojado, Edge Functions, Postgres, Auth y Storage.
- CI/CD: workflows para CI, preprod, preview, producción, funciones, migraciones,
  smoke y canary.
- No Docker/systemd/nginx en repo.
- No se confirmó entorno preprod accesible ni despliegue remoto en esta pasada.

## Cola FTP Hostinger (`hostinger-ftp`)

Prod, previews de PR, assets UniX dirigidos y limpieza de previews comparten **una sola cola**:

| Workflow | `concurrency.group` | Notas |
| -------- | --------------------- | ----- |
| `deploy-prod.yml` | `hostinger-ftp` + `queue: max` | `cancel-in-progress: false` en job y workflow |
| `deploy-preview.yml` | idem | Subcarpeta `/<PR>/` en preview path |
| `upload-unix-assets.yml` | idem | FTP parcial de assets |
| `prune-closed-previews.yml` | idem | Borra carpetas de PRs cerrados |

Motivo: una cancelación a mitad de subida desincroniza `.ftp-deploy-sync-state-v3.json` y produce deploys parciales silenciosos. Prod usa FTPS (`SamKirkland/FTP-Deploy-Action`), timeout job 75 min, exclusiones de PDFs/imágenes ya en servidor.

## Runners AWS vs Azure

Hostinger corta conexiones desde runners de GitHub alojados en **AWS** (`ETIMEDOUT`).

- **Deploy prod:** paso «Comprobar que el runner llega a Hostinger» falla si `sys_vendor` es Amazon → el workflow se detiene antes de subir a medias.
- **`reintentar-deploy-prod.yml`:** al fallar prod en ese paso o en «Deploy to Hostinger Producción (FTP)», relanza el mismo run en otro runner (máx. 4 intentos, solo si `main` sigue en el mismo SHA).
- **Canary cotización:** salta runners AWS y rota hasta 4 (`docs/observabilidad.md`).

## Edge Functions

Push a `main` (paths) → `deploy-supabase-functions.yml`. Detalle: `docs/supabase-edge-deploy-ci.md`.

Migraciones: solo `deploy-supabase-migrations.yml` (`workflow_dispatch`).

## Riesgos documentados

FTP incremental tuvo incidentes de desincronización; el estado versionado v3 y la cola serial mitigan, pero siguen siendo obligatorios smoke postdeploy (`observabilidad-smoke.yml`, canary cotización) y rollback probado.
