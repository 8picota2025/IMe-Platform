# QA comercial

Código identificado: leads, cotización, carrito, checkout, ofertas, impuestos,
fulfillment, facturación DIAN, notificaciones, CRM Twenty y seguimiento.

Flujo esperado:

```text
formulario → validación → Edge Function → Supabase → email/CRM → seguimiento
```

Tests locales cubren lógica de leads, cotización y pagos. El usuario confirma que
pagos y Auth fueron probados. Emails tienen pruebas parciales; CRM, webhooks y
persistencia comercial completa siguen pendientes de evidencia.

| Flujo                       | Estado                                    | Riesgo                           |
| --------------------------- | ----------------------------------------- | -------------------------------- |
| Lead persistido y atribuido | local/test                                | Alto: verificar remoto           |
| Cotización y PDF            | local/test                                | Alto: sandbox pendiente          |
| Wompi/Stripe                | probado según usuario; alcance no adjunto | Confirmar cobertura              |
| Fulfillment proveedor       | no ejecutado                              | Alto                             |
| Email/retry                 | parcial                                   | Alto: pérdida silenciosa posible |

Usar buzón sandbox, productos fixture y cuentas de prueba antes de cualquier canary.

## Admisiones y oferta (dic-2026)

| Tema | Evidencia / doc |
| ---- | ---------------- |
| Solo productos de catálogo en formularios públicos y MCP cliente | `docs/solicitudes-publicas-admision.md`, `filtro-solicitudes.test.ts` |
| Lista B2B en checkout solo con sesión confirmada del mismo email | `docs/pagos-lista-precios-b2b.md`, `crear-pago/precio-b2b.test.ts` |
| `nota_correo` opcional en email de oferta (no PDF) | `docs/commercial-quote-dev.md`, `docs/mcp-ime-comercio-cotizaciones.md`, migración `20261219163000` |
| Pendiente prod | `PENDIENTES.md`: migración `20261219183000_nota_correo_search_path.sql` (search_path del trigger; plantillas ya restauradas a mano) |
