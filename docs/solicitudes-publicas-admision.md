# Admisión de solicitudes públicas (catálogo y spam)

Evita que formularios web y el MCP de clientes creen cotizaciones con productos inventados o con textos de venta no solicitada. **No aplica** a `/comercial`, `/admin` ni al MCP `ime-comercio`: ventas puede cotizar tasas INVIMA, fletes, instalación y líneas libres.

## Módulo central

`src/lib/filtro-solicitudes.ts`

| Regla | Función |
| ----- | ------- |
| Producto debe existir y estar activo en catálogo | `productosNoListados`, slug `SLUG_CATALOGO_RE` |
| Texto de oferta comercial (SEO, directorios, afiliados, etc.) | `detectarSpam` → motivos tipados `MotivoSpam` |
| Mensaje al usuario | `mensajeRechazo('spam' \| 'no_listado', locale, nombres?)` |

Los patrones de spam describen a quien **nos vende** algo; no incluyen palabras ambiguas del sector (p. ej. «proveedor», «fabricante») para no bloquear compradores reales.

## Superficies que lo usan

| Superficie | Componente / función |
| ---------- | -------------------- |
| Contacto ES/EN | `SelectorProductos.astro` + `src/lib/selector-productos.ts` |
| Carrito / lead | `registrar-cotizacion` (Edge), tests en `filtro-solicitudes.test.ts` |
| MCP cliente | `src/lib/mcp-cliente-core.ts` (mismo filtro de mensaje) |

Documentación del MCP: `docs/MCP_CLIENT_GUIDE.md` (sección «Request filtering»).

## Contraste con herramientas internas

- `/comercial` mantiene «Añadir línea libre» (`quote-view.ts`).
- `actualizar_cotizacion` en MCP comercio acepta `producto_id` de catálogo **o** `nombre` en línea libre (`cotizacion-mcp.ts`).

## QA

```bash
npm run test -- src/lib/filtro-solicitudes.test.ts src/lib/selector-productos.test.ts
```

Prueba manual: enviar formulario de contacto con un slug inexistente → mensaje `no_listado`; pegar texto típico de agencia SEO → `spam`, sin fila en Supabase ni email.