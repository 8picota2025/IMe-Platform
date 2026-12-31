# Buscador guiado del catálogo

Cabecera de búsqueda con autocompletado visual en `/es/catalogo/` y `/en/catalog/` (incluye páginas paginadas).

## Intención

Ayudar a encontrar equipos sin inventar sugerencias: cada resultado del desplegable y cada refinamiento propuesto debe coincidir con al menos un producto real del índice publicado en build.

## Archivos

| Pieza | Ruta |
| ----- | ---- |
| UI Astro (chips, formulario, CTA WhatsApp) | `src/components/BuscadorGuiado.astro` |
| Lógica de sugerencias y ranking | `src/lib/buscador-guiado.ts` |
| Panel desplegable (debounce, teclado, highlights) | `src/lib/buscador-guiado-ui.ts` |
| Listado y filtros del catálogo | `src/components/CatalogoExplorer.astro`, `src/lib/catalogo-cliente.ts` |
| Strings i18n | `src/i18n/es.json`, `src/i18n/en.json` (`catalogo.guiado_*`, `catalogo.chip_*`) |
| Tests | `src/lib/buscador-guiado.test.ts` |

## Comportamiento (verificado en código)

- El índice sale de `buildCatalogoIndex(locale)` (mismos datos que el grid del catálogo).
- Tokens de consulta: normalización Unicode, mínimo 2 caracteres por token.
- Ranking: prioriza coincidencia de SKU, nombre, marca y familia; suma puntos a productos `destacado`.
- Límites del panel: 4 productos, 4 categorías (familias con conteo), 3 refinamientos de «uso».
- Refinamientos (`USOS_CONOCIDOS` en `buscador-guiado.ts`): solo se ofrecen si la palabra aparece en un equipo que ya coincide con la consulta (nombre, descripción corta o familia). No se proponen marcas ni consultas que no acoten el conjunto.
- Chip «Repuestos» enlaza al pilar `/es/repuestos-equipos-biomedicos/` cuando aplica; el resto de chips filtra por `familia` en la URL del catálogo.
- Debounce del cliente: 140 ms (`buscador-guiado-ui.ts`).

## Restricciones de producto

- Sin llamadas a LLM ni embeddings en esta búsqueda.
- No sustituye al asesor RAG ni al filtro por URL del listado; el formulario del buscador navega al catálogo con query string estándar.

## QA manual rápido

1. `npm run dev` → `/es/catalogo/`.
2. Escribir un SKU o marca conocida: deben aparecer fichas con precio/disponibilidad cuando el producto lo publique.
3. Flechas arriba/abajo + Enter en el desplegable; Escape cierra.
4. Un refinamiento sugerido debe reducir resultados respecto a la consulta anterior (o mostrar subconjunto coherente).
5. `npm run test -- src/lib/buscador-guiado.test.ts`.