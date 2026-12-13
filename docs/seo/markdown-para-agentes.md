# Markdown y corpus para agentes (post-build SEO)

Objetivo: que crawlers de IA y clientes MCP lean el sitio sin ejecutar JavaScript, con hechos alineados al HTML publicado (sin inventar precios ni certificaciones).

## Artefactos

| Artefacto | Origen | URL (prod) |
| --------- | ------ | ----------- |
| `public/llms.txt` | Estático en repo; hubs INVIMA, servicios, cuándo usar/no usar | `https://i-me.com.co/llms.txt` |
| `dist/llms-full.txt` | Post-build `scripts/generate-llms-full.mjs` | `https://i-me.com.co/llms-full.txt` |
| `dist/**/index.md` | Post-build `scripts/generate-agent-markdown.mjs` | Negociación Accept (acceptmarkdown.com) |
| `dist/404.md` | Mismo script, desde plantilla | Recuperación en 404 |

`npm run build` ejecuta, en orden tras `astro build`: `generate-agent-markdown.mjs` → `generate-llms-full.mjs` → `generate-release-manifest.mjs`.

## `llms-full.txt`

- Solo URLs presentes en el **sitemap** generado en `dist/` (sin `/admin`, comercial, pagos ni rutas excluidas del sitemap).
- Bloque fijo de hechos legales y «What I-ME is» (misma línea que tests en `src/lib/resumen-linea.test.ts` y `agent-ready.test.ts`).
- Por URL: título, canonical, texto del `<main>`; precios solo si ya están en el HTML (no se infieren).
- Límite: **1,5 MB**; el script falla si se supera.

## `index.md` por página

`generate-agent-markdown.mjs` recorre `dist/**/*.html` (excluye admin/comercial), extrae meta, canonical y contenido de `<main>`, y escribe un `index.md` hermano para content negotiation.

Enlace en `<head>`: `BaseHead.astro` referencia `llms.txt` (`rel="alternate" type="text/plain"`).

## Validación en CI y local

```bash
npm run validate:seo          # robots + llms reference
npm run audit:seo-build       # requiere dist; incluye vitest llm-visibility
```

Tests útiles sin build completo: `src/lib/agent-ready.test.ts`, `src/lib/llm-visibility.test.ts` (corpus en `dist/` cuando `REQUIRE_DIST=1`).

Restricciones de copy (marcas extranjeras, teléfonos no colombianos, afirmaciones de certificación no verificadas) están cubiertas en tests; ver `docs/decisions/0013-evidencia-claims-biomedicos.md`.

## Crawlers y 429 en Hostinger

`robots.txt` no bloquea GPTBot ni Meta external agent; si producción devuelve **429** LiteSpeed, es plataforma Hostinger, no reglas del repo. Runbook: `docs/seo/runbook-crawlers-ia-hostinger.md` (`scripts/probe-ai-crawlers.sh`).

## Evento `/evento/`

La landing de evento está **fuera** del sitemap y de `llms.txt` (índice y visibilidad para agentes reducidos). El código en `src/pages/evento.astro` documenta cómo reactivar la entrada en `llms.txt` si vuelve a ser pública.

## Catálogo de repuestos

Las fichas DOM viven en `/es/productos/[slug]` y el pilar `/es/repuestos-equipos-biomedicos/`; entran en sitemap y corpus como el resto de rutas públicas. Detalle de datos y precios: `docs/catalogo-repuestos-biomedicos.md`.