# Lista de precios B2B en checkout (`crear-pago`)

## Comportamiento actual (desde dic-2026)

La lista negociada en `listas_precio` / `lista_precio_items` **solo** se aplica cuando:

1. El email del pedido coincide con un `clientes.email` que tiene `lista_precio_id`, y  
2. La petición incluye `Authorization: Bearer <JWT>` de Supabase Auth cuyo usuario tiene **email confirmado** y es el **mismo email** del pedido.

Si no hay sesión válida o el email no coincide, `crear-pago` usa el precio público del catálogo (misma regla para consumibles con checkout online).

Implementación: `sesionEsDe` + `obtenerListaPrecio` en `supabase/functions/crear-pago/index.ts`.

## Motivo

Hallazgo P2 en `docs/seguridad/auditoria-20261128.md`: antes bastaba conocer el email del cliente para ver precios negociados en el payload de pago.

## Pruebas automatizadas

`supabase/functions/crear-pago/precio-b2b.test.ts` — red simulada, casos con sesión confirmada, sin sesión y email sin confirmar. Se ejecuta en CI (workflow `ci.yml`).

## QA manual (sandbox)

1. Cliente de prueba con lista asignada en admin.
2. Iniciar sesión en `/cuenta` con ese email (confirmado).
3. Añadir producto con ítem en lista → total debe reflejar precio B2B.
4. Cerrar sesión o usar otro navegador sin login → precio público.
5. No usar emails de clientes reales en logs compartidos.

## Relacionado

- Listas en UI: `/admin` → panel «Listas de precio B2B» (`admin-app.ts`).
- Formalización de cotización con precios bloqueados: `formalizar-cotizacion` + `docs/commercial-dropshipping-plan.md`.