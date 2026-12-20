# QA catálogo

## Evidencia

- Build: 715 fichas de producto ES, 21 landing de familia ES y paginación generada.
- Browser: catálogo muestra 708 equipos, 19 categorías, tipo, disponibilidad,
  modalidad, búsqueda, orden, comparación y añadir a cotización.
- Build produce rutas ES/EN de productos, familias, fabricantes y páginas paginadas.
- `audit:seo-build`: OK, 1.642 HTML y un sitemap XML.

## Riesgos

- Snapshot documentado: 476 productos activos y 90 sin embedding. Contrastar remoto.
- Build registró `getProductosBySlugs` con 0 filas y usó mock como respaldo. Esto es
  seguro para build local, pero bloquea publicación si ocurre con datos reales.
- PDFs placeholder/asignados incorrectamente y fichas incompletas constan en pendientes.

Validar en preprod: productos sin imagen/fabricante/referencia, duplicados,
familias incorrectas, PDFs 404, filtros URL, paginación final y CTA por fulfillment.

## Repuestos biomédicos (DOM-*)

- Pilar `/es/repuestos-equipos-biomedicos/`: filtros por grupo, contador de referencias,
  FAQ bajo H2, enlaces desde catálogo guiado y footer.
- Fichas en `/es/productos/[slug]` con shell `RepuestoFicha` cuando el slug es de repuesto;
  slugs de repuesto no compiten con landings de equipo en `getStaticPaths`.
- Precio: COP con IVA cuando `repuestos-precios.json` tiene PVP; si no, copy «bajo cotización».
- Build: con Supabase y tabla `repuestos_biomedicos` activa, filas CMS sustituyen campos;
  sin tabla, JSON en repo. Documentación: `docs/catalogo-repuestos-biomedicos.md`.
