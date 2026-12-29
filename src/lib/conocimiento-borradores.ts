/**
 * Artículos del Centro de Conocimiento para las páginas, con preview de
 * borradores (Fase 2 del Growth Engine).
 *
 * SÓLO para el frontmatter de páginas .astro (se ejecuta al construir). No
 * importar desde código que llegue al navegador: con PREVIEW_DRAFTS los
 * borradores sin publicar se cargan aquí.
 *
 * Con PREVIEW_DRAFTS=true (build local, nunca en CI) se suman:
 * - los borradores de src/data/conocimiento-borradores/*.md;
 * - la asignación de temas pendiente de migrar
 *   (src/data/conocimiento-borradores/asignacion-temas.json), para ver en el
 *   preview el resultado de la migración antes de aplicarla.
 * Sin PREVIEW_DRAFTS devuelve getArticulos() más los .md con `publicado: si`
 * que aún no están en el CMS.
 */
import type { Locale } from '../i18n/utils';
import { TEMAS_CONOCIMIENTO } from '../data/temas-conocimiento';
import { getArticulos, getTopicClusters, type Articulo } from './datos';
import { parseBorrador, type TopicClusterRef } from './conocimiento-clusters';

/** Fecha fija del artículo publicado en el repo (no cambia en cada build). */
const FECHA_ARTICULO_REPO = '2026-12-13T03:00:00.000Z';
const SLUG_ROBOTS_ES = 'robots-en-colombia';
const SLUG_ROBOTS_EN = 'robots-in-colombia';
/** Reescritura publicada en el repo: gana sobre el texto del CMS en la build. */
const REESCRITURAS_REPO = new Set(['registro-sanitario-invima-equipos-biomedicos']);

export const PREVIEW_DRAFTS = import.meta.env['PREVIEW_DRAFTS'] === 'true';

const borradoresRaw = import.meta.glob<string>('../data/conocimiento-borradores/*.md', {
  query: '?raw',
  import: 'default',
});
const asignacionRaw = import.meta.glob<Record<string, string>>(
  '../data/conocimiento-borradores/asignacion-temas.json',
  { import: 'default' }
);

async function cargarBorradores(
  locale: Locale,
  temas: Map<string, TopicClusterRef>
): Promise<Articulo[]> {
  const ahora = new Date().toISOString();
  const archivos = await Promise.all(Object.values(borradoresRaw).map(cargar => cargar()));
  return archivos.flatMap(raw => {
    const borrador = parseBorrador(raw);
    if (!borrador || borrador.publicado) return [];
    const en = locale === 'en';
    return [
      {
        id: `borrador:${borrador.slug}`,
        slug: borrador.slug,
        titulo: en ? borrador.titulo_en || borrador.titulo_es : borrador.titulo_es,
        cuerpo: en ? borrador.cuerpo_en || borrador.cuerpo_es : borrador.cuerpo_es,
        publicado: true,
        created_at: ahora,
        updated_at: ahora,
        cluster: temas.get(borrador.cluster) ?? {
          slug: borrador.cluster,
          nombre: borrador.cluster,
        },
        tags: [...borrador.tags, 'borrador'],
      },
    ];
  });
}

function slugPublico(slug: string, locale: Locale): string {
  if (slug === SLUG_ROBOTS_ES && locale === 'en') return SLUG_ROBOTS_EN;
  return slug;
}

async function articulosPublicadosEnRepo(locale: Locale): Promise<Articulo[]> {
  const temas = new Map((await getTopicClusters(locale)).map(tema => [tema.slug, tema]));
  const archivos = await Promise.all(Object.values(borradoresRaw).map(cargar => cargar()));
  return archivos.flatMap(raw => {
    const borrador = parseBorrador(raw);
    if (!borrador?.publicado) return [];
    const en = locale === 'en';
    if (en && !borrador.cuerpo_en) return [];
    const fecha =
      borrador.fecha && /^\d{4}-\d{2}-\d{2}$/.test(borrador.fecha)
        ? `${borrador.fecha}T12:00:00.000Z`
        : FECHA_ARTICULO_REPO;
    const nombreTema = TEMAS_CONOCIMIENTO[borrador.cluster]?.[locale]?.nombre;
    return [
      {
        id: `repo:${borrador.slug}`,
        slug: slugPublico(borrador.slug, locale),
        titulo: en ? borrador.titulo_en || borrador.titulo_es : borrador.titulo_es,
        cuerpo: en ? borrador.cuerpo_en || borrador.cuerpo_es : borrador.cuerpo_es,
        publicado: true,
        created_at: fecha,
        updated_at: fecha,
        cluster: temas.get(borrador.cluster) ?? {
          slug: borrador.cluster,
          nombre: nombreTema ?? borrador.cluster,
        },
        tags: borrador.tags.filter(tag => tag !== 'borrador'),
      },
    ];
  });
}

export async function getArticulosConocimiento(locale: Locale): Promise<Articulo[]> {
  const publicados = (await getArticulos(locale)).map(articulo =>
    locale === 'en' && articulo.slug === SLUG_ROBOTS_ES
      ? { ...articulo, slug: SLUG_ROBOTS_EN }
      : articulo
  );
  const deRepo = await articulosPublicadosEnRepo(locale);
  const reescritos = new Set(
    deRepo.filter(articulo => REESCRITURAS_REPO.has(articulo.slug)).map(articulo => articulo.slug)
  );
  const slugs = new Set(publicados.map(articulo => articulo.slug));
  const base = [
    ...deRepo.filter(articulo => !slugs.has(articulo.slug) || reescritos.has(articulo.slug)),
    ...publicados.filter(articulo => !reescritos.has(articulo.slug)),
  ];
  if (!PREVIEW_DRAFTS) return base;

  const temas = new Map((await getTopicClusters(locale)).map(tema => [tema.slug, tema]));
  const [cargarAsignacion] = Object.values(asignacionRaw);
  const asignacion = cargarAsignacion ? await cargarAsignacion() : {};
  const borradores = await cargarBorradores(locale, temas);
  const slugsBorrador = new Set(borradores.map(b => b.slug));
  // Un borrador con el slug de un artículo publicado es su reescritura: lo reemplaza.
  const conAsignacion = base
    .filter(articulo => !slugsBorrador.has(articulo.slug))
    .map(articulo => {
      const slugTema = asignacion[articulo.slug];
      if (!slugTema || articulo.cluster) return articulo;
      return { ...articulo, cluster: temas.get(slugTema) ?? { slug: slugTema, nombre: slugTema } };
    });
  return [...borradores, ...conAsignacion];
}

export function esBorrador(articulo: Pick<Articulo, 'tags'>): boolean {
  return PREVIEW_DRAFTS && articulo.tags.includes('borrador');
}
