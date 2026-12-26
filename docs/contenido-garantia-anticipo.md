# Garantía de anticipo y cumplimiento (contenido público)

Copy aprobado por el propietario (base Shoky) más la frase de respaldo asegurador. **No inventar** tasas, nombres de aseguradora ni montos distintos a los publicados.

## Fuente en código

| Uso | Archivo |
| --- | ------- |
| Párrafos ES/EN, FAQ, markdown legal | `src/data/identidad-publica.ts` (`GARANTIA_ANTICIPO_PARRAFOS`, `faqGarantia`, `markdownGarantiaAnticipo`) |
| Componente reutilizable | `src/components/GarantiaAnticipo.astro` |
| Migración CMS (texto largo en BD si aplica) | `supabase/migrations/20261217170000_garantia_anticipo_cumplimiento.sql` |
| Umbrales y copy legal en páginas | `src/lib/legal.ts` (`getLegalPage`) |

Páginas que deben incluir el bloque (lista en tests): financiación, servicios, compras públicas, nosotros/about — ver `src/data/garantia-anticipo.test.ts`.

## Reglas editoriales

- Umbral citado en copy: equipos **superiores a $10.000.000 COP** (texto fijo en tests).
- El certificado de garantía de anticipo se describe como respaldado por **una entidad aseguradora**; no sustituir por marca concreta salvo aprobación legal.
- Los repuestos (`repuestos-biomedicos.ts`) **no** llevan esta garantía (assert en tests).

## Cambiar el texto

1. Editar `identidad-publica.ts` y, si hay página legal asociada, la migración o fila CMS correspondiente.
2. Ejecutar `npm run test -- src/data/garantia-anticipo.test.ts`.
3. Rebuild estático; no exponer borradores sin `COPY_CLIENTE_REVISAR` / `BLOQUEANTE_LEGAL` cerrados si cambia obligación contractual.