# Catálogo de repuestos biomédicos (desarrollo)

Referencias DOM-* para monitores, ventiladores, bombas y anestesia. Venta bajo cotización;
cuando la lista trae precio de fábrica en USD, el sitio publica **PVP en COP con IVA incluido**.
No se publican costos, nombre del proveedor ni fotos del proveedor.

## Rutas y componentes

| Ruta | Rol |
| ---- | --- |
| `/es/repuestos-equipos-biomedicos/` | Pilar: filtros por grupo, marcas, destacados, FAQ |
| `/es/productos/[slug]` | Ficha de repuesto cuando el `slug` es de repuesto (`RepuestoFicha.astro`) |

Código principal:

- `src/data/repuestos-biomedicos.ts` — tipos, textos de pilar, validación editorial (`PROHIBIDO`)
- `src/data/repuestos-publicos.json` — catálogo versionado en el repo (fuente en build sin CMS)
- `src/data/repuestos-precios.json` — PVP en COP por `codigo` (generado con la lista de precios)
- `src/lib/repuestos-catalogo.ts` — carga en build: Supabase si existe, si no JSON local
- `scripts/build-repuestos-publicos.mjs` — regenera JSON + migración desde lista normalizada

## Datos en build

`getRepuestosPublicados()` memoiza una sola consulta por build:

1. Si no hay `PUBLIC_SUPABASE_URL` / anon key → solo `repuestos-publicos.json`.
2. Si la tabla `repuestos_biomedicos` no existe (`PGRST205` / `42P01`) → JSON local con aviso en consola.
3. Si hay filas activas en Supabase → `aplicarFilasCms` fusiona CMS sobre el catálogo local (una fila inválida **rompe** la build).
4. Con `REQUIRE_LIVE_DATA=true` y fallo de Supabase (tabla ausente excluida) → build aborta.

RLS: política de lectura pública `SELECT` para `anon` y `authenticated` (sin escritura desde web).

Migración de referencia: `supabase/migrations/20261210120000_repuestos_biomedicos_catalogo.sql`.

## Precio público (COP, IVA incluido)

Constantes en `src/data/repuestos-precio.ts`:

```
PVP COP = precio_fábrica_USD × factorMargen × TRM × IVA
```

Redondeo al **millar superior** (BigInt). El USD y el margen no aparecen en la ficha. Si `precioUsd` es `null` en `repuestos-precios.json`, la ficha muestra «Disponibilidad bajo cotización» (`TEXTO_COTIZACION_REPUESTO`).

Tras cambiar TRM, factor o filas de precio: actualizar `repuestos-precios.json` y las constantes si procede; `npm run test` incluye aserciones del catálogo en `src/data/repuestos-biomedicos.test.ts`.

## Colisión de slugs con el catálogo de equipos

En `src/pages/es/productos/[slug].astro`, los slugs de repuestos se reservan primero: un producto de equipo con el mismo `slug` **no** genera ruta estática. Evitar reutilizar slugs de repuestos en `productos`.

## Actualizar el catálogo desde una lista normalizada

Flujo interno (no expone datos del proveedor):

```bash
node scripts/build-repuestos-publicos.mjs <ruta-json-normalizado>
```

El script escribe:

- `src/data/repuestos-publicos.json`
- `supabase/migrations/20261210120000_repuestos_biomedicos_catalogo.sql` (INSERT regenerado)

Reglas del generador:

- **DOM-069** queda excluido (equipo completo, no repuesto); check en SQL `repuestos_biomedicos_sin_dom_069`.
- Textos sin precios USD/COP incrustados, sin marcas prohibidas en copy (ver regex `PROHIBIDO` en `repuestos-biomedicos.ts`).
- Imágenes: SVG por grupo en `public/assets/repuestos/`; fotos reales opcionales en `repuestos-fotos.json` bajo `public/assets/repuestos/fotos/`.

Después de regenerar: `npm run validate`, aplicar migración en Supabase (`deploy-supabase-migrations.yml` o SQL Editor) antes de depender del CMS en producción.

## SEO y schema

`buildRepuestoProductJsonLd` en `repuestos-biomedicos.ts` alimenta JSON-LD de producto cuando hay precio COP; sin precio, el schema refleja oferta bajo cotización. La pilar expone `data-catalogo="repuestos-biomedicos"` para QA y filtros en cliente.

## Enlaces relacionados

- Runbook crawlers / `llms.txt`: `docs/seo/runbook-crawlers-ia-hostinger.md`
- Corpus post-build para agentes: `docs/seo/markdown-para-agentes.md`
- MCP cliente (catálogo general, no DOM): `docs/MCP_CLIENT_GUIDE.md`