# PENDIENTES

> Actualizar en cada fase. Usar exactamente las etiquetas definidas.

## SEO INVIMA, CTR y fichas Saikang (2026-12-29)

- [ ] TODO_CLIENTE: aplicar `supabase/migrations/20261229200000_seo_fichas_saikang_invima.sql` en la base real solo con OK de Shoky. El SQL corrige nombres y descripciones; no cambia slugs. No hay ficha SKB04 que fusionar: SKB041-3 de respaldo y de cuerpo completo son PDF distintos.

## Subpáginas INVIMA del clúster de fabricantes (2026-12-29)

- [x] BLOQUEANTE_LEGAL: titular extranjero publicado solo con la redacción condicionada de la validación IMvima del 29-12-2026. No se afirma que un apoderado en Colombia sea requisito legal.
- [ ] BLOQUEANTE_LEGAL: no publicar plazos de resolución como compromiso. Las páginas citan términos legales del decreto y de INVIMA, y aclaran que no son una promesa.
- [ ] TODO_CLIENTE: extraer el texto operativo completo de la Circular Externa 1000-0085-18 de INVIMA antes de citarla. La ficha de biblioteca no entregó el PDF.

## Nota del correo de cotización (2026-12-19)

- [ ] BLOQUEANTE_BACKEND: aplicar `supabase/migrations/20261219183000_nota_correo_search_path.sql` en la base real. `20261219163000` ya está aplicada; el seguimiento solo restaura `SET search_path` en `tg_bloquear_envio_sin_aprobacion()`. No reescribe `email_templates`. En producción las tres plantillas dañadas y el `search_path` se restauraron a mano.

## Condiciones generales de la oferta (2026-12-18)

- [ ] TODO_CLIENTE: aplicar la migración `20261218120000_condiciones_generales_oferta` al desplegar, después del OK de Shoky. Actualiza las plantillas de correo ya guardadas. El envío también sustituye el bloque monoespaciado si esa migración aún no corrió.
- [ ] COPY_CLIENTE_REVISAR: el castellano de la página, el PDF y el correo es el texto de Jurídico del 17-12-2026. La versión en inglés es traducción fiel y no viene firmada por Jurídico.

## Fichas de demanda (2026-12-29)

- [ ] TODO_CLIENTE: aplicar `supabase/migrations/20261229210000_fichas_demanda_catalogo.sql` solo con OK de Shoky. El build de producción lee Supabase: hasta aplicar el SQL, las fichas siguen con los textos anteriores.
- [ ] BLOQUEANTE_CONTENIDO: no hay PDF del Biolight S12 en el repo ni en la base. No se añadieron especificaciones nuevas.
- [ ] BLOQUEANTE_CONTENIDO: la central UCI multicama no tiene PDF propio. Se retiraron las especificaciones copiadas del PM-2000M; no se inventó capacidad de camas.
- [ ] BLOQUEANTE_CONTENIDO: el catálogo MTP de piso no dice si la referencia es MTP50-B o MTP65-D. Los PDF quedan en el repo y no se asignan a la ficha.
- [ ] BLOQUEANTE_CONTENIDO: el desfibrilador bifásico con monitor no tiene PDF, marca ni modelo en la base.
- [ ] BLOQUEANTE_CONTENIDO: el PDF del mamógrafo DM166 es una imagen en ruso y no permitió extraer especificaciones nuevas.

## Hub de camas hospitalarias eléctricas (2026-12-29)

- [ ] TODO_CLIENTE: aplicar `supabase/migrations/20261229182000_familia_mobiliario_electricas.sql` solo con OK de Shoky. El build de producción lee el CMS: hasta aplicar el SQL, `/es/familias/mobiliario/` y `/en/families/mobiliario/` siguen con el title sin «eléctricas» / «Electric».
- [ ] TODO_CLIENTE: aplicar `supabase/migrations/20261229183000_guia_cama_enlace_hub.sql` solo con OK de Shoky. El build de producción lee `articulos`: hasta aplicar el SQL, la guía publicada sigue enlazando el hub con «familia de mobiliario» / «furniture family».

## CTR de las 5 familias (2026-12-17)

- [ ] TODO_CLIENTE: aplicar las migraciones `20261217150000` a `20261217151600` y `20261217150200` solo con OK de Shoky. El build ya publica los artículos desde el repo; la tabla `articulos` y el CMS de landings no cambian hasta aplicar el SQL.
- [ ] TODO_CLIENTE: confirmar el precio vigente de KPC-BD02 con Gestor Presupuestos. El snippet usa el precio público que ya resuelve el catálogo (IVA incluido). No está escrito en los artículos.
- [x] TODO_CLIENTE: SDL-D0450 pasa al slug `esterilizador-de-mesa-ref-sdl-d0450-saikang`. 301 de un solo salto desde `carro-informatico-clinico-ref-sdl-d0450-saikang` y desde `saikang-sdl-d0450`, en español y en inglés. El nombre visible es «Esterilizador de mesa SDL-D0450 Saikang» / «Tabletop Sterilizer SDL-D0450 Saikang». No hay litros, clase ni precio inventados. La migración `20261217150200` no escribió la fila (`sku` es NULL); la corrige `20261217160000`, que se aplica al desplegar tras el OK de Shoky.
- [ ] BLOQUEANTE_LEGAL: no publicar estado INVIMA de estas familias hasta que IMvima lo verifique. La fecha del Diario Oficial de la Resolución 1811 de 2025 no se afirma; el artículo cita el artículo 47 y la página del Ministerio.

## Repuestos de equipos biomédicos (2026-12-10)

- [x] OPCIONAL_MEJORA: las fichas de repuestos usan las fotografías del listado (WebP). DOM-033 no traía foto de la pieza: se muestra el monitor Philips Avalon FM30 (CC BY-SA 4.0, Wikimedia Commons). DOM-076 y DOM-077 no traían archivo: usan la foto de otro repuesto del mismo tipo.
- [ ] BLOQUEANTE_LEGAL: confirmar con el área regulatoria si estas referencias pueden ofrecerse y qué documentación aplica. La página no publica registro sanitario, garantía ni plazo de entrega.
- [ ] TODO_CLIENTE: definir garantía y plazos propios de I-ME para repuestos antes de escribirlos en la ficha. Hoy la disponibilidad es solo «bajo cotización».

## SEO crawlers e IndexNow (2026-11-26)

- [ ] TODO_CLIENTE: en hPanel (Performance → CDN → AI Audit), comprobar que GPTBot y `meta-externalagent` no estén bloqueados; si siguen en 429, ticket a Hostinger. El repo no tiene esa regla: responde el CDN. Runbook: `docs/seo/runbook-crawlers-ia-hostinger.md`. No desplegar ni fusionar sin OK de Shoky.
- [ ] TODO_CLIENTE: la propiedad GA4 `properties/546785565` no tiene streams ni datos y no está en el código. No borrarla desde aquí; Shoky o Integrador deciden si se archiva. La medición viva sigue en `G-YKKFCZHE2N` / `properties/546800763`.

## Estado contrastado con producción (2026-08-01)

La web pública sí está desplegada y responde en producción sobre Hostinger.
Verificado: Home, catálogo, inglés, contacto, financiación, legales,
seguimiento y rutas legacy `/77/` y `/1old/` responden correctamente al seguir
redirecciones. La página pública muestra **476 equipos en 19 categorías** y su
JSON-LD enumera posiciones hasta 475; la discrepancia de uno debe resolverse
antes de declarar cifra canónica. El snapshot local
`src/data/mock-productos.json` contiene **478 productos en 21 familias**. No son
cifras equivalentes: queda pendiente sincronizar fuente canónica, producción y
embeddings.

Headers de seguridad verificados en producción: HSTS, CSP
(`upgrade-insecure-requests`), `X-Content-Type-Options`, `Referrer-Policy`,
`Permissions-Policy` y `X-Frame-Options`. Por tanto HSTS/CSP ya no deben figurar
como pendientes de deploy técnico. Catálogo carga imágenes desde Hostinger y
Supabase Storage; consola sin errores en `/es/catalogo/`.

Pendientes reales aún no certificados por visita pública: pagos reales,
Asesor RAG productivo, formularios con persistencia, navegación completa por
teclado/dispositivo, redirecciones verificadas con código `301` sin seguirlas,
y paridad catálogo/embeddings.

- [x] Sitio estático publicado y accesible en producción.
- [x] Fuente canónica registrada (2026-08-01): **Supabase `productos` activos = 476**. Local `mock-productos.json` = 478 (= 476 + 2 inactivos de prueba: `ejemplo-producto`, `sandbox-wompi-consumible-20260618`). Familias activas prod = 19; local tiene además `ventiladores` inactiva.
- [ ] Embeddings: 90 activos sin `embedding` (386/476 con vector). Reindex `solo_faltantes` en curso (Voyage 429 — retry con backoff).

## Nota de estado del catálogo (2026-07-01)

Las cifras de catálogo citadas más abajo (24/33 productos, 8/9 familias) son
snapshots históricos del momento en que se escribió cada entrada — **no
reflejan el estado actual**. Tras las importaciones de equitronic.com.co,
saikang y otros fabricantes (commits `1cc72bc`..`6afcfc9`), el catálogo real
en `src/data/mock-productos.json`/`mock-familias.json` tiene **121 productos
en 10 familias**. No se reescriben las entradas históricas para no falsear el
registro; usar `node -e "console.log(require('./src/data/mock-productos.json').length)"`
para la cifra vigente en cualquier momento.

**Importante**: con este crecimiento del catálogo, es muy probable que buena
parte de los productos nuevos no tengan `embedding` generado en Supabase
(ver `BLOQUEANTE_BACKEND` → Asesor RAG). Verificar y reindexar con
`scripts/reindex-voyage-embeddings.mjs products` antes de asumir que el
Asesor puede recuperarlos.

## Criterio operativo actual

- [ ] Se puede avanzar con QA, performance, contenido aprobado, Supabase/Asesor y deploy técnico sin cerrar aprobación jurídica ni pruebas reales de medios de pago. Jurídica queda bajo `BLOQUEANTE_LEGAL`; Wompi/Stripe quedan bajo `BLOQUEANTE_BACKEND`/`NO_EJECUTADO_ENTORNO` hasta recibir credenciales y ejecutar sandbox real.

## TODO_CLIENTE — Datos o credenciales que entrega el cliente

### SEO imagen, esterilización y robots (2026-10-12)

- [ ] TODO_CLIENTE — Esterilizador por plasma o peróxido y lavadora termodesinfectadora: el catálogo no tiene modelos activos. Las subpáginas no se generan hasta que Shoky entregue modelo y ficha. Saniswiss aHPv1115v sigue inactivo. SKH041 es un carrito, no una termodesinfectadora.
- [x] UNSPSC: Shoky confirmó que no está disponible. No se publica el campo.
- [x] Garantía: texto confirmado «Garantía del fabricante» / «Manufacturer warranty», sin vigencia inventada. Si una ficha trae plazo, se muestra ese plazo.
- [ ] TODO_CLIENTE — INVIMA de estas familias: no hay registro general. Publicar solo el que esté en la ficha.
- [ ] TODO_CLIENTE — PadBot P2 y X3: la ficha revisada no trae INVIMA. El precio es por cotización. Con imagen de última generación (WR-3D, Talent II) o equipamiento de quirófano, I-ME puede incluir sin costo un P2 o un X3, según el pedido.
- [ ] TODO_CLIENTE — DR móvil y UC-arm: sin precio público, sin marca ni SKU en la ficha.
- [ ] TODO_CLIENTE — Autoclave SDL-D0313: sin volumen de cámara publicado; no entra en la tabla de capacidad.
- [ ] BLOQUEANTE_BACKEND — Aplicar `supabase/migrations/20261012230000_seo_imagen_esterilizacion_ultrasonido.sql` en la BD real. El seed no actualiza filas ya publicadas (`ON CONFLICT DO NOTHING`).

- [ ] `SUPABASE_URL` y `SUPABASE_ANON_KEY`: crear proyecto en supabase.com
- [ ] `SUPABASE_SERVICE_ROLE_KEY`: después de crear el proyecto
- [ ] `ANTHROPIC_API_KEY`: cuenta en console.anthropic.com
- [ ] `OPENAI_API_KEY` (opcional, gateway alternativo)
- [ ] `VOYAGE_API_KEY`: cuenta en voyageai.com
- [x] `WOMPI_PUBLIC_KEY` / `WOMPI_PRIVATE_KEY` / `WOMPI_EVENTS_SECRET`: en producción (2026-08-01)
- [ ] `STRIPE_PUBLIC_KEY` / `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET`: cuenta en stripe.com
- [ ] `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` / `PUBLIC_TURNSTILE_SITE_KEY` (mismo valor que `TURNSTILE_SITE_KEY`): siguen usándose en evento/leads/propuesta. El chat IMEIA **no** exige Turnstile (2026-09-17): default off en cliente y Edge. Para reactivar el muro: `PUBLIC_ASESOR_TURNSTILE=true` (build) **y** `ASESOR_TURNSTILE_REQUIRED=true` (secreto Edge). `ASESOR_TURNSTILE_BYPASS=true` salta siteverify aunque REQUIRED esté on. Rate-limit IP/sesión del asesor se mantiene. 2026-09-17 noche: poll 180s + resume del mismo `turnId` para que Reintentar muestre `reply_texto` ya escrito (evita POLL_TIMEOUT/INVOKE_ABORT con respuesta en BD).
- [ ] `HOSTINGER_FTP_HOST` / `HOSTINGER_FTP_USER` / `HOSTINGER_FTP_PASSWORD`: panel Hostinger
- [ ] `HOSTINGER_PREPROD_PATH` / `HOSTINGER_PROD_PATH`: confirmar rutas de deploy
- [ ] DNS AAAA de `i-me.com.co` (`2a02:4780:2b:1555:0:fea:6f4:5`): inalcanzable; provoca timeouts IPv6 desde runners GHA del smoke de observabilidad. Corregir IPv6 en Hostinger o eliminar el AAAA hasta que responda en `:443`. Mitigación en CI: `curl -4` en `observabilidad-smoke.yml`.
- [ ] GitHub repo URL: crear en github.com y configurar como remote
- [ ] Tipos/subcategorías de productos (ausentes en catálogo actual)
- [ ] Dirección física y horario de atención para página de Contacto
- [ ] Favicon real (actualmente sin /favicon.ico)
- [x] Descripción real de cada familia de equipos para catálogo premium (`mock-familias.json` consolidado con copy ES/EN revisado; el vacío original solo existía en `extraccion_ime.json`)

## BLOQUEANTE_BACKEND — Impide integración real

- [x] Credenciales Supabase de lectura/escritura básica (`.env` ya tiene `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` reales); tablas `familias` (8) y `productos` (24) sembradas el 2026-06-12 con datos reales de F0 vía `scripts/seed-catalogo.mjs` (idempotente, upsert por slug). RLS verificada: anon lee catálogo y escribe `solicitudes_cotizacion`, no puede escribir `productos`. Migraciones pgvector/Asesor aplicadas y Edge Functions desplegadas el 2026-06-14 (ver ítems siguientes).
- [x] Nueva familia "Radiología y Diagnóstico por Imagen" (`radiologia`, orden 9) y 9 productos (prod-25..prod-33) sembrados el 2026-06-14 vía `scripts/seed-catalogo.mjs` (total ahora 9 familias / 33 productos). Origen: catálogo de Szangell (proveedor/fabricante de I-ME en dropshipping, confirmado por el cliente); descripciones y especificaciones ES/EN redactadas de forma original a partir de las características publicadas (no copiadas literalmente), `especificaciones` solo incluye datos verificados (algunos productos tienen pocas specs por falta de datos numéricos en la fuente — "cero invención"). Imágenes descargadas y servidas localmente desde `public/assets/productos/radiologia/*.jpg` (mismo patrón que el resto del catálogo, no Supabase Storage). Verificado en `/es/catalogo` (33 equipos / 9 categorías) y `/es/productos/sistema-radiografico-3d-wr-3d`; `npm run validate` OK (96 páginas).
- [x] Credenciales Wompi producción — en producción (2026-08-01); sandbox validado 2026-06-18
- [ ] Credenciales Stripe (bloquea pagos INTL) — F4
- [ ] Credenciales LLM (`LLM_PROVIDER`, `ANTHROPIC_API_KEY` u `OPENAI_API_KEY`, `LLM_INGEST_MODEL`) — bloquea ingesta PDF real y Asesor RAG
- [ ] Credenciales embeddings (`EMBEDDING_PROVIDER`, `VOYAGE_API_KEY` u `OPENAI_API_KEY`) — bloquea `generar-embeddings` y la búsqueda vectorial del Asesor (sin esto, el Asesor degrada a búsqueda por palabra clave)
- [x] Vía de prueba local sin credenciales: `LLM_PROVIDER=ollama` — verificado
      con `qwen3:1.7b` (modelo chat, CPU-only, fallback ~15 s) y `mxbai-embed-large`
      (embeddings 1024 dims, coste $0). Asesor local funcional en modo keyword +
      fallback descriptivo desde catálogo real. Sin GPU, el LLM se usa solo si
      responde en <15 s; en caso contrario se activa `buildFallbackTexto` con datos
      reales del catálogo. No sustituye credenciales de producción
      (Anthropic/Voyage), pero permite probar el flujo RAG completo en local.
- [x] `EMBEDDING_PROVIDER=ollama` (`mxbai-embed-large`, 1024 dims) — instalado y
      verificado el 2026-06-17: 224 productos reindexados + 5 artículos de
      conocimiento indexados (ver ítem Asesor RAG a continuación).
- [x] Edge Function asesor/ — RAG completo implementado (Turnstile, rate-limit, presupuesto, match vectorial + fallback keyword, system prompt comercial §5, validación de slugs citados, registro de uso)
- [x] Edge Function generar-embeddings/ — implementada (embedding individual por producto y reindexado masivo con estimación de coste)
- [x] Migraciones nuevas de `supabase/schema.sql` aplicadas el 2026-06-14 vía Management API (pgvector, `productos.embedding`, `llm_uso`, `asesor_uso`, `asesor_rate_limit`, RPC `match_productos`/`buscar_productos_keyword` verificados en `information_schema`/`pg_extension`)
- [x] Edge Functions `asesor/` y `generar-embeddings/` desplegadas el 2026-06-14 (antes 404 `NOT_FOUND`; ahora responden 400/401 — desplegadas y validando input/auth correctamente). Sigue faltando: credenciales LLM/embeddings (ver ítems anteriores) para que el Asesor responda en modo `rag` en vez de `keyword_degradado`
- [x] Edge Function crear-pago/ — F4 implementada; prueba real bloqueada por credenciales/Supabase desplegado
- [x] Edge Function webhook-wompi/ — F4 implementada; prueba real bloqueada por credenciales Wompi
- [x] Edge Function webhook-stripe/ — F4 implementada; prueba real bloqueada por credenciales Stripe
- [x] Edge Function notificar-proveedor/ — F4 implementada; envío real por canal proveedor requiere configuración operativa
- [x] Edge Function ingesta-pdf/ — F3 base implementada; requiere credenciales LLM y texto/OCR revisable
- [x] Edge Function trigger-rebuild/ — F3 base implementada; requiere `CI_DEPLOY_HOOK` o `GITHUB_TOKEN` + `GITHUB_REPOSITORY`
- [x] Carrito y checkout — F4 implementado; prueba end-to-end bloqueada por Supabase/pasarelas
- [x] SimuladorFinanciero orientativo — F4 implementado sin tasas ni cuotas vinculantes

### F4.1 — Escenario A y cierre de Comercio (Wompi v1.1)

Spec: `plataforma/prompts/IME_F4_Commerce_Pasarelas_v1.1.md` + huecos de F1 §8.3/§8.5
(flag `productos.disponible` y valores ampliados de `pedidos.estado`, especificados en
F1 pero nunca implementados). Decisiones documentadas en `docs/decisions/0001-0003`.

- [x] Migración SQL aplicada el 2026-06-15 vía Management API: `productos.disponible
BOOLEAN NOT NULL DEFAULT true` + `disponible_actualizado_at TIMESTAMPTZ` y
      `solicitudes_cotizacion.estado TEXT NOT NULL DEFAULT 'nueva' CHECK (estado IN
('nueva','en_revision','respondida'))` + `notas_internas TEXT` (ver
      `docs/decisions/0004-cotizaciones-estado-seguimiento.md`). Estas columnas estaban
      solo dentro de `CREATE TABLE IF NOT EXISTS` (no-op en BD existente); se añadieron
      sus `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` correspondientes en `schema.sql`.
      Verificado en `information_schema.columns`.
- [x] `.env.example` completado con `WOMPI_INTEGRITY_SECRET`, `CREAR_PAGO_RATE_LIMIT_*`
      y `MAILER_API_KEY`/`MAILER_FROM` (faltaban variables ya usadas por
      `payment-gateway.ts`/`notificar-proveedor` pero no documentadas como
      `TODO_CLIENTE`)
- [x] `COMMERCE_GUIDE.md` (entregable #12 de v1.1): configuración de webhooks
      Wompi/Stripe, secrets, métodos de pago a habilitar, checklist de pruebas
- [x] Cotizaciones: seguimiento comercial `estado` (nueva/en_revision/respondida) +
      `notas_internas` en `/admin#cotizaciones` (código listo, columnas SQL pendientes
      de migración — ver punto anterior) — `docs/decisions/0004-cotizaciones-estado-seguimiento.md`
- [x] Catálogo/ficha de producto: badge "Temporalmente agotado" y CTA alternativo
      cuando `disponible=false` (sin afectar `activo`/SEO)
- [x] Carrito: `revalidarDisponibilidad()` al abrir el drawer, quita ítems con
      `disponible=false` y avisa al usuario (`carrito.item_no_disponible`)
- [x] `crear-pago`: rechazo `422 PRODUCTO_NO_DISPONIBLE_TEMPORAL` con `slugs` afectados
      si algún item ya no está disponible; el carrito los elimina automáticamente al
      recibir ese código
- [x] Admin: `PEDIDO_ESTADOS` ampliado (`procesando|enviado|entregado|retrasado` +
      estados existentes), confirmación extra al marcar `retrasado` (Escenario A,
      pedido pagado sin stock), toggle `disponible` en el formulario de producto
- [x] Rate-limit dedicado para `crear-pago` (10/hora/IP vía `CREAR_PAGO_RATE_LIMIT_*`,
      `checkRateLimit(..., 'crear-pago')`) — `docs/decisions/0001-rate-limit-crear-pago.md`
- [x] Campos PSE: no se requieren en el formulario propio — Wompi Web Checkout
      (hosted) ya los captura — `docs/decisions/0002-pse-checkout-hospedado.md`
- [x] Habeas Data: `consentimiento_datos`/`consentimiento_timestamp` ≡
      `habeas_data_ok`/`habeas_data_at`; checkbox de carrito/contacto/cotización
      actualizado para citar Ley 1581/2012 y enlazar `/legal/privacidad` —
      `docs/decisions/0003-habeas-data-equivalencia.md`
- [x] Stripe/INTL: implementado desde F4, activación real diferida — ver BACKLOG_V2.md
      §Comercio
- [x] CTA WhatsApp (+57 313 724 7353) en páginas de resultado de pago `exito`/`fallo`
      (TAREA 5 v1.1), con la referencia del pedido añadida automáticamente al mensaje
      prellenado una vez resuelve `consultarPedido()` — `ResultadoPago.astro`
- [x] Facturación electrónica DIAN + IVA/retenciones automáticas (2026-06-18):
      checkout captura perfil fiscal del comprador (`src/components/Carrito.astro`),
      `crear-pago` calcula IVA y retenciones server-side con soporte por producto +
      defaults por entorno (`src/lib/fiscal.ts`, `supabase/functions/crear-pago/`),
      `pedidos` guarda desglose y estado de factura, `facturas_electronicas` registra
      payload/respuesta y `emitir-factura-dian` permite emisión automática post-pago
      hacia un proveedor configurable por `DIAN_PROVIDER_*`. Requiere migrar
      la migración SQL en la BD real y configurar variables fiscales/proveedor antes de operar
      en producción.
- [x] Wompi sandbox validado end-to-end para checkout y confirmación de estado
      (2026-06-18): `crear-pago` genera checkout real, Wompi sandbox aprueba
      transacciones y `consultar-pedido` reconcilia contra Wompi cuando el pedido
      sigue `pendiente`, dejando el estado final en `pagado` aunque el webhook no
      haya llegado. Referencias de prueba: `7c859bf2-5f0d-4c8c-a17f-1c5e1a6c628e`
      y `0b0993a2-9671-438d-8fa8-711fb1da1334`.
- [x] Webhook Wompi `transaction.updated` — bug de firma corregido el 2026-06-20:
      `wompiEventoHash` omitía el campo `timestamp` del payload en el cálculo SHA256
      (`property_values + events_secret` en vez de `property_values + timestamp +
events_secret`), causando que toda validación fallara y retornara 401 sin
      registrar nada en `eventos_pago`. Fix en `_shared/payment-gateway.ts` +
      `webhook-wompi` redeployada. NO_EJECUTADO_ENTORNO: reenviar evento sandbox
      en el dashboard de Wompi para confirmar persistencia en `eventos_pago`.

### Paridad WooCommerce/B2B-B2C y RBAC admin (PR #7, mergeado 2026-06-14)

Trabajo de otra sesión/agente, integrado junto con el cierre de F4.1 anterior.

- [x] Migración SQL aplicada el 2026-06-15 vía Management API — nuevas tablas
      `producto_variantes`, `clientes`, `cliente_direcciones`, `cupones`,
      `cupon_usos`, `pedido_notas`, `pedido_eventos`, `admin_profiles`; nuevas
      columnas en `productos` (`sku`, `gtin`, `atributos`, `peso_kg`,
      `dimensiones_cm`, `precio_regular`, `precio_oferta`, `oferta_inicio`,
      `oferta_fin`, `gestionar_stock`, `stock_estado`, `backorder_policy`) y en
      `pedidos` (`cliente_id`, `descuento_total`, `impuesto_total`, `envio_total`,
      `cupon_codigo`, `direccion_facturacion`, `direccion_envio`); función
      `is_admin()` y reescritura de las políticas RLS `*_admin_all` para usar
      `is_admin(roles)` en vez de `TO authenticated USING (true)`. Verificado en
      `information_schema`.
- [x] **Riesgo de bloqueo del admin resuelto**: `admin_profiles` se sembró en el
      mismo lote/transacción con el único usuario de Supabase Auth
      (`info@i-me.com.co`, `rol='owner'`, `activo=true`), evitando que las
      nuevas políticas RLS (`is_admin(roles)`) dejen `/admin` sin permisos de
      escritura.
- [x] Verificación post-migración (2026-06-15) de `/admin` vía navegador contra
      Supabase real: login con `info@i-me.com.co` OK, dashboard y listados leen
      datos reales (33 productos, cotizaciones, etc.) bajo las nuevas políticas RLS,
      y se probó un `UPDATE` real en `solicitudes_cotizacion.estado`/`notas_internas`
      (columnas F4.1 nuevas) desde `/admin#/cotizacion` — pasó de `nueva` a
      `en_revision` en BD y se revirtió a `nueva` tras la prueba. Confirma que
      `is_admin()` + `admin_profiles` seed no bloquean la escritura de `/admin`.
- [x] Bug de orden corregido en `schema.sql`: las columnas `productos.sku` (y el
      resto de columnas B2B/B2C) y `productos.disponible`/`disponible_actualizado_at`
      y `solicitudes_cotizacion.estado`/`notas_internas` solo estaban dentro de
      `CREATE TABLE IF NOT EXISTS` (no-op en BD ya existente) o, en el caso de `sku`,
      los índices que la referencian se creaban antes del `ALTER TABLE ADD COLUMN`.
      Se añadieron los `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` faltantes y se
      reordenaron las secciones de `productos` para que las columnas existan antes
      de los índices que las usan. `schema.sql` ahora es idempotente y re-ejecutable
      completo contra la BD real (`ime-platform`, ref `nnfbucwiasuggyfoyydo`).

## Coste estimado — Asesor RAG

Estimación con los modelos por defecto (`LLM_CHAT_MODEL=claude-sonnet-4-6`,
`EMBEDDING_PROVIDER=voyage`/`voyage-3`) y la tabla de precios de
`supabase/functions/_shared/llm-gateway.ts` (`PRICING_USD_POR_1M`):

- **Por turno de conversación (modo `rag`)**:
  - Embedding de la consulta (voyage-3, ~50-100 tokens): ~$0.000003-0.000006
  - Chat (entrada ~1.500-2.500 tokens con system prompt + contexto + historial,
    salida hasta `MAX_TOKENS_RESPUESTA=700`): entrada ~$0.0045-0.0075,
    salida hasta ~$0.0105
  - **Total aproximado por turno: ~$0.01-0.02 USD**
- **Modo `keyword_degradado` o presupuesto agotado**: $0 (no se invoca al LLM; solo
  búsqueda por palabra clave vía RPC `buscar_productos_keyword`)
- **Reindexar catálogo (`generar-embeddings` masivo)**: ~$0.06 por cada 1M tokens de
  texto de producto (voyage-3). Para un catálogo de ~50 productos con ~200 tokens de
  texto cada uno (~10.000 tokens totales), el coste es prácticamente nulo
  (< $0.001 USD). El panel admin "Reindexar catálogo" muestra una estimación previa
  antes de confirmar.
- Con `BUDGET_MENSUAL_USD=50` (valor de ejemplo en `.env.example`), esto permite del
  orden de 2.500-5.000 turnos de conversación en modo `rag` por mes antes de que el
  Asesor degrade automáticamente a `keyword_degradado`.

Estos valores son estimaciones de diseño basadas en los límites configurados
(`MAX_HISTORIAL_CHARS`, `MAX_TOKENS_RESPUESTA`, `MATCH_COUNT`), no mediciones de uso
real — NO_EJECUTADO_ENTORNO hasta tener tráfico real con credenciales LLM activas.

## BLOQUEANTE_LEGAL — Impide operar o publicar

- [ ] Tasas y condiciones reales de financiación — página financiacion.astro tiene placeholders
- [x] Política de privacidad (borrador enlazado) — F5; BLOQUEANTE_LEGAL hasta revisión jurídica
- [x] Términos y condiciones (borrador enlazado) — F5; BLOQUEANTE_LEGAL hasta revisión jurídica
- [x] Autorización tratamiento de datos / Habeas Data (borrador enlazado) — F5; BLOQUEANTE_LEGAL hasta revisión jurídica
- [x] Política de cookies (borrador enlazado) — F5; BLOQUEANTE_LEGAL hasta revisión jurídica
- [x] Aviso de copyright (borrador enlazado) — F5; COPY_CLIENTE_REVISAR
- [x] NIT, razón social y domicilio legal de I-ME incorporados en documentos legales
      desde `/home/shoky/FTP/legal/` (2026-06-15): INTERNATIONAL MEDICAL
      ENTERPRISE. IME. S.A.S., NIT 901871720-1, CL 28 SUR 29 83, Envigado,
      Antioquia, Colombia.
- [x] Textos legales ES/EN completados y validados con la información disponible en
      `/home/shoky/FTP/legal/` (privacidad, habeas data, cookies, términos y
      copyright).
- [x] Revisión por abogado de consentimiento en formularios de contacto/cotización
      confirmada por el cliente (2026-06-15).
- [x] Revisión por abogado de legales F5 y autorización de datos confirmada por el
      cliente (2026-06-15).

## COPY_CLIENTE_REVISAR — Textos que requieren aprobación

- [x] Traducción EN de todo el contenido factual (specs, descripciones, cifras) — revisada
      y aprobada por el cliente (2026-06-15); se quitó el marcador `COPY_CLIENTE_REVISAR`
      de `mock-familias.json`, `mock-productos.json`, `src/i18n/en.json`, `src/lib/seo.ts`
      y `src/pages/en/{financing,catalog,contact}.astro`
- [x] Slogan EN de la Home — aprobado (2026-06-15)
- [x] Visión, Misión, Calidad, Compromiso en EN — aprobado (2026-06-15)
- [x] Textos de servicios en EN — aprobado (2026-06-15)
- [x] Teaser financiación EN — aprobado (2026-06-15); el contenido de tasas/condiciones
      reales sigue pendiente bajo `BLOQUEANTE_LEGAL` (no es un tema de traducción)
- [x] Mensaje de bienvenida del Asesor EN — aprobado (2026-06-15)
- [x] EN de la familia "radiologia" y sus 9 productos (prod-25..prod-33) — aprobado
      (2026-06-15), marcador `COPY_CLIENTE_REVISAR` retirado de
      `mock-familias.json`/`mock-productos.json`

## BLOQUEANTE_CONTENIDO — Falta contenido real

- [ ] Fichas de producto sin enriquecer tras el lote de 29 productos del 2026-07-07
      (`content(producto): enriquecer 29 fichas restantes...`) — 5 productos se
      quedaron sin `especificaciones`/`beneficios_es/en`/`valor_es/en` reales: - `sk-cd1-v3k`, `skm-c-skb037b`, `sks025`: el `ficha_pdf` asignado es un
      archivo placeholder de 233-254 bytes sin contenido real (probablemente
      un PDF generado sin datos, pendiente de que el proveedor entregue la
      ficha real). - `ot-300c`, `am-6000-plus`: el `ficha_pdf` apunta a `datasheet-01.pdf`,
      que en realidad es un brochure de mamografía de Angell Technology
      (usado correctamente para `dm156`) — no corresponde a una mesa de
      operaciones ni a una máquina de anestesia. Error de asignación de
      archivo en el origen de datos; hay que ubicar/cargar el PDF correcto
      de cada producto antes de poder enriquecerlos sin inventar contenido.
- [x] FAQ real (contenido centralizado en `src/data/contenido_ime.json` y consumido por Home ES/EN con `FAQPage` JSON-LD)
- [x] Descripción real de las familias de equipos (`src/data/mock-familias.json` consolidado con copy ES/EN revisado para las 9 familias activas; el hueco original venía de `extraccion_ime.json`, no de la capa que consume el sitio)
- [x] Logos/iconos específicos por familia en catálogo (`CatalogoExplorer.astro` ya renderiza iconografía por familia y `getFamilias()` preserva/resuelve `icono` tanto en mock como en Supabase)

## NO_EJECUTADO_ENTORNO — Validación pendiente

- [x] Lighthouse scores Home (`/es/`, dist estático, preset móvil simulado, 2026-06-12): Accessibility 1.0 ✓, SEO 1.0 ✓, Best Practices 1.0 ✓, **Performance 0.66-0.79 ✗** (objetivo ≥90; mayor oportunidad: `total-byte-weight` ~3.1MB, `unused-javascript` ~248KiB — ver REMEDIACION.md, no bloqueante)
- [ ] Test de navegación por teclado en dispositivo real (solo se probó interacción con click/Playwright; falta recorrido Tab/Enter/Esc completo en dispositivo)
- [x] Verificación de contraste AA en tema oscuro: encontrado y corregido el 2026-06-12 — el footer quedaba casi blanco-sobre-blanco en `data-theme="dark"` (fondo `var(--ink)` invertido + texto `rgba(255,255,255,X)`); ahora usa tokens fijos `--footer-bg`/`--footer-text-muted` independientes del tema (ver REMEDIACION.md)
- [ ] Test de video autoplay en mobile (Chrome/Safari iOS)
- [x] Deploy estático en producción Hostinger verificado el 2026-08-01 (Home, catálogo, inglés, contacto, financiación, legales y seguimiento responden)
- [ ] Verificar código HTTP `301` de `/77/` y `/1old/` sin seguir redirecciones; visita pública solo confirmó destino final `200`
- [ ] Deploy a preprod en Hostinger (entorno separado no identificado durante auditoría)
- [x] Migración SQL de `supabase/schema.sql` (F4.1 — `productos.disponible` +
      `disponible_actualizado_at` + `solicitudes_cotizacion.estado`/`notas_internas` —
      y paridad B2B/B2C de PR #7 — `producto_variantes`, `clientes`,
      `cliente_direcciones`, `cupones`, `cupon_usos`, `pedido_notas`,
      `pedido_eventos`, `admin_profiles`/RBAC, columnas nuevas de `productos`/`pedidos`)
      aplicada a la base de datos real el 2026-06-15 vía Management API, con
      `admin_profiles` sembrado en el mismo paso (`info@i-me.com.co`,
      `rol='owner'`) — ver detalle en secciones F4.1 y "Paridad WooCommerce/B2B-B2C"
      en BLOQUEANTE_BACKEND.
- [ ] Prueba real de Wompi sandbox CO y Stripe test INTL — depende de que la migración
      de F4.1 (`productos.disponible`) esté aplicada en BD real; sin ella, el rechazo
      422 por `disponible=false` en `crear-pago` no puede validarse end-to-end aunque
      lleguen credenciales Wompi
- [x] Prueba real de `/admin` contra Supabase con usuario admin y RLS aplicadas
- [ ] Prueba real de `ingesta-pdf` con ficha PDF/OCR y clave LLM
- [x] Prueba real de `trigger-rebuild` contra deploy hook o GitHub repository_dispatch
      (2026-08-16: `repository_dispatch` `trigger-rebuild` OK; Edge secrets vía
      `CMS_GITHUB_TOKEN` / `CMS_GITHUB_REPOSITORY` / `CMS_GITHUB_DISPATCH_EVENT`
      en `deploy-supabase-functions.yml`; default event alineado a `trigger-rebuild`)
- [x] Smoke test post-despliegue (2026-06-14) de `asesor`/`generar-embeddings` ya desplegadas:
      `asesor` con `mensaje` válido responde `503 NOT_CONFIGURED` "BLOQUEANTE_BACKEND:
      TURNSTILE_SECRET_KEY no configurado" (fail-closed correcto antes de tocar presupuesto/RAG,
      confirma routing/CORS/conexión a Supabase OK); `generar-embeddings` responde `401`
      tanto sin `Authorization` (`UNAUTHORIZED_NO_AUTH_HEADER`) como con `SUPABASE_SERVICE_ROLE_KEY`
      como Bearer (`UNAUTHORIZED` — `auth.getUser()` exige sesión de usuario admin real, no
      service_role). Ambas respuestas son el comportamiento esperado dado el estado actual de
      credenciales.
- [x] Asesor RAG local (modo Ollama, 2026-06-17):
      — Migración SQL aplicada en BD real: `articulos.embedding vector(1024)` + índice
      HNSW + RPCs `match_articulos` / `buscar_articulos_keyword` (SECURITY DEFINER).
      — 5 artículos de conocimiento insertados y vectorizados: `ime-quienes-somos`,
      `ime-servicios`, `ime-financiamiento`, `ime-proceso-compra`,
      `ime-certificaciones-calidad`.
      — 224 productos reindexados con `mxbai-embed-large` (1024 dims).
      — `src/lib/asesor.ts`: modelo `qwen3:1.7b`, timeout 15 s con `AbortController`,
      contexto reducido (desc_larga ≤300 chars, ≤12 specs, ≤6 aplicaciones),
      `buildFallbackTexto()` que genera respuesta descriptiva real sin LLM.
      — Flujo verificado en navegador: embed → match_productos (semántico) → detalles
      completos → fallback con tarjetas y texto estructurado en ~20 s.
- [ ] Prueba real del Asesor RAG en producción (Edge Function): pendiente credenciales
      `ANTHROPIC_API_KEY`/`VOYAGE_API_KEY`/`TURNSTILE_SECRET_KEY`; validar modo `rag`,
      `keyword_degradado`, `sin_resultados`, rate-limit (429) y degradación por presupuesto
- [x] Widget Asesor probado en navegador (es): abre, muestra bienvenida, envía mensaje y
      degrada correctamente al estado de error con CTA de WhatsApp/reintentar cuando la
      Edge Function no responde (404 por no estar desplegada aún)
- [ ] Cotización: aplicar `supabase/migrations/20261012030000_cotizacion_cuenta_recaudo_condicion_pago.sql`
      y redesplegar `comercial-cotizacion`, `enviar-cotizacion` y `formalizar-cotizacion`
      antes de publicar el estático. Sin la migración, el editor no persiste cuenta de
      recaudo ni condición de pago. NO_EJECUTADO_ENTORNO — no desplegar sin aprobación.
- [ ] NO_EJECUTADO_ENTORNO — Cotización bilingüe y contacto del cliente: aplicar
      `supabase/migrations/20261017120000_cotizacion_idioma_contacto.sql` y redesplegar
      `comercial-cotizacion`, `enviar-cotizacion` y `formalizar-cotizacion` antes del
      estático. Sin esas columnas el guardado de ciudad, país, idioma y condiciones en
      inglés responde error de esquema. No desplegar sin aprobación.
- [ ] NO_EJECUTADO_ENTORNO — WhatsApp pausa/debounce (2026-10-14): aplicar
      `20261014170000_whatsapp_pausa_debounce_prioridad.sql` y
      `20261014171000_leads_consentimiento_pendiente.sql` antes de redeploy de
      `whatsapp-webhook`, `whatsapp-imeia-dispatch`, `whatsapp-imeia-reply` y
      `registrar-lead-comercial`. En Meta, suscribir `typing_indicators` si el campo
      existe (`messages` y `smb_message_echoes` ya hacen falta). No hay secretos nuevos.
      La plantilla `aviso_cotizacion_pendiente` no se envía sola; hace falta que esté
      aprobada en Meta antes de usarla. No desplegar sin aprobación.

## OPCIONAL_MEJORA — Admin CMS (F3)

- [ ] Editor de especificaciones de producto: reemplazar el textarea JSON por un
      editor estructurado fila a fila (clave/valor/grupo), igual al usado en la
      revision de ingesta PDF
- [x] Ingesta PDF: formulario de revisión ahora incluye campo y botón de subida de
      `imagen_principal` (antes los productos creados por ingesta quedaban sin imagen,
      rompiendo la landing pública). Payload `ingestPayload` actualizado (2026-06-16).
- [x] Ingesta PDF: validación de submit relajada — `nombre_es` es obligatorio,
      `nombre_en` es opcional (confirm antes de crear sin traducción EN). Antes bloqueaba
      la creación de cualquier producto de PDF en español (2026-06-16).
- [x] Admin productos: nueva columna "PDF" en la tabla del listado con enlace directo
      a la ficha técnica cuando `ficha_pdf` está presente (2026-06-16).
- [x] Admin CMS conocimiento: vista y formulario de artículos editoriales implementados
      en `/admin#/conocimiento` (crear, editar, publicar, eliminar artículos con
      preview Markdown ES/EN en tiempo real).
- [x] Admin productos: importación y exportación masiva via Excel (.xlsx) con
      plantilla descargable, upsert por `slug`, y creación automática de taxonomía
      faltante al importar.
- [x] Subida múltiple de imágenes para `productos.galeria` (admin listado + formulario;
      tope 2 MB por imagen desde 2026-08-04)
- [x] Editar/eliminar familias y tipos desde Taxonomía (con validación de huérfanos);
      ver `taxonomia-logic.ts` + formularios en admin
- [ ] Dashboard: cards adicionales (p.ej. fulfillments con error, solicitudes de
      cotización del último mes) más allá de las 5 métricas actuales
- [x] Estado/historial de publicaciones: tabla `cms_publish_log` + panel en dashboard
      (migración `20260804200000`; Edge `trigger-rebuild` escribe cada intento)

- [ ] `BLOQUEANTE_BACKEND` Aplicar `supabase/migrations/20261011143000_cotizacion_estado_archivo.sql` en la base real antes de desplegar `comercial-cotizacion`. Sin esa migración, `perdida` / `declinada` y el archivo responden `MIGRACION_PENDIENTE`. No se ha ejecutado contra cotizaciones reales.

## NO_EJECUTADO_ENTORNO — Respaldo Grok/Hermes (2026-10-31)

- [ ] NO_EJECUTADO_ENTORNO — Respaldo en srv1715444: la migración `20261031190000` y la función `ops-respaldo` ya están en Supabase `nnfbucwiasuggyfoyydo`. Sigue pendiente copiar `ops/respaldo/` a `~/.hermes/scripts/respaldo/` si aún no se hizo, con el cron en dry-run. No activa EmilioH, no envía correo y no reescribe el manual legado. Runbook: `ops/respaldo/DESPLIEGUE.md`.
- [ ] NO_EJECUTADO_ENTORNO — Alcance de `imeia_worker_tokens`: aplicar `supabase/migrations/20261031230000_imeia_worker_token_alcance.sql` antes de mergear la función `ops-respaldo` que lo exige. `volcar.py` usa `IMEIA_TOKEN_LECTURA` (alcance `respaldo_lectura`: pull y expirar un manual ya caducado). No desplegado, no se tocó srv1715444 y no se envió correo. Runbook: `ops/respaldo/DESPLIEGUE.md` (sección Alcance del token).

## BACKLOG_V2

Ver BACKLOG_V2.md
