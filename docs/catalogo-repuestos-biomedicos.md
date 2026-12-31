# Catálogo de repuestos biomédicos

Pilar público en español: `/es/repuestos-equipos-biomedicos/`. Fichas por slug bajo la misma ruta. No hay espejo EN dedicado: el enlace EN en `identidad-publica.ts` apunta al mismo pilar.

## Fuente de verdad en build

| Capa | Archivo / tabla |
| ---- | ---------------- |
| Lista normalizada (textos, slugs, SEO) | `src/data/repuestos-publicos.json` |
| Galería / fotos propias | `src/data/repuestos-fotos.json` |
| PVP en COP (IVA incluido) | `src/data/repuestos-precios.json` + `src/data/repuestos-precio.ts` |
| Dominio y tipos | `src/data/repuestos-biomedicos.ts` |
| Carga en SSG | `src/lib/repuestos-catalogo.ts` |

En producción, si existe la tabla `repuestos_biomedicos` (activo = true), `repuestos-catalogo.ts` fusiona filas CMS sobre el JSON local. Si la tabla no existe o falla la lectura, se usa solo el JSON del repo. Con `REQUIRE_LIVE_DATA=true`, un error de Supabase rompe la build (no se publican textos sin revisar).

## Precio publicado

Fórmula en `repuestos-precio.ts`:

```
PVP COP (IVA incl.) = precio_fábrica_USD × factorMargen × TRM × IVA,
redondeado al millar superior
```

Constantes actuales: `factorMargen` 1.55, `iva` 1.19, `trmCopPorUsd` en el mismo archivo. El USD de fábrica **no** se muestra en ficha. Si no hay precio en lista: copy `TEXTO_COTIZACION_REPUESTO` («Disponibilidad bajo cotización»).

`precio_costo` de equipos sigue siendo confidencial; los repuestos usan el campo público `precioCop` en `RepuestoPublico`.

## Reglas editoriales (código)

- Textos prohibidos en copy público: regex `PROHIBIDO` en `repuestos-biomedicos.ts` (p. ej. «OEM», nombres de proveedor logístico, montos sueltos en descripción).
- `DOM-069` excluido: es equipo completo, no repuesto.
- Atributo DOM para QA SEO: `data-catalogo="repuestos-biomedicos"` (`RepuestoFicha.astro`, pilar index). `scripts/audit-seo-build.mjs` lo comprueba.

## Sitemap e indexación

- URLs de repuesto entran en el sitemap vía `scripts/sitemap-seo.mjs`.
- `lastmod` del pilar y fichas: fecha del commit de `repuestos-publicos.json` (`scripts/sitemap-lastmod.mjs`, clave `file:repuestos-publicos.json`).
- IndexNow incluye el pilar (`scripts/indexnow-lib.mjs`).

## Operación comercial

Los repuestos van en cotización formal como el resto del catálogo B2B. Campo opcional `nota_correo` en ofertas mixtas (equipos + repuestos pendientes): ver `docs/commercial-quote-dev.md` y `docs/mcp-ime-comercio-cotizaciones.md`.

## Tests

```bash
npm run test -- src/data/repuestos-biomedicos.test.ts src/data/repuestos-monitor-guia.test.ts
```