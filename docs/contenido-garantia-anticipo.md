# Contenido: garantía de fábrica y respaldo de anticipo

Texto legal/comercial **verificado en código**, no inventado. Fuente única de verdad: `src/data/identidad-publica.ts`.

## Garantía de fábrica (12 meses + postventa)

| Constante | Uso |
| --------- | --- |
| `GARANTIA_PROPIETARIO` | Primer año reparación/reposición; mínimo cinco años de servicio de reparación tras la garantía. |
| `GARANTIA_ALCANCE` | Si la ficha del producto publica otro plazo, prevalece esa ficha; la página de repuestos conserva su copy. |
| `faqGarantia(locale)` | FAQ reutilizable (p. ej. Nosotros / About). |

Componente visual: `src/components/GarantiaFabrica.astro` (fichas y bloques relacionados).

## Respaldo de anticipo (equipos > COP 10.000.000)

| Constante | Uso |
| --------- | --- |
| `GARANTIA_ANTICIPO_TITULO` | Título del bloque. |
| `GARANTIA_ANTICIPO_PARRAFOS` | Párrafos ES/EN (certificado de anticipo y cumplimiento, aseguradora sin nombre, contrato con mantenimiento). |
| `markdownGarantiaAnticipo(locale)` | Markdown para export/CMS/tests SQL (`src/data/garantia-anticipo.test.ts`). |

Componente: `src/components/GarantiaAnticipo.astro` — `<article class="garantia-anticipo">` con `headingId` opcional para anclas.

Páginas que lo montan hoy (revisar grep `GarantiaAnticipo` si cambia el mapa):

- ES: `nosotros`, `servicios`, `financiacion`, `compras-publicas`
- EN: `about`, `services`, `financing`, `public-procurement`
- Raíz EN: `about.astro`

También se reutiliza en legales vía `src/lib/legal.ts` (`GARANTIA_ANTICIPO_*`).

## Reglas para editores y agentes

- No añadir porcentajes, nombre de aseguradora ni plazos no presentes en `identidad-publica.ts`.
- No sustituir el texto de una ficha de producto que declare otra garantía (`GARANTIA_ALCANCE`).
- Tras cambiar copy: `npm run validate` y revisar una página ES + EN con el bloque (`/es/nosotros/`, `/en/about/`).
- Commits de contenido: conventional `docs(contenido):` o `fix(copy):` según el caso; el cliente legal sigue marcado `COPY_CLIENTE_REVISAR` donde aplique en legales formales.