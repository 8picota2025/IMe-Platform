import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { enlacesGuiaFicha } from './enlaces-guias-ficha';
import { getFamiliaHubLinks } from './familia-seo';
import {
  ARTICULOS_CINCO_FAMILIAS,
  fuentesPrevistas,
  guiasCruzadasDeArticulo,
  guiasRelacionadasDeCampana,
  guiasRelacionadasDeFicha,
  guiasRelacionadasDePagina,
  hrefArticulo,
} from './guias-relacionadas';
import { MODALIDADES_ESTERILIZACION, MODALIDADES_IMAGEN } from './modalidades';

const productos = JSON.parse(
  readFileSync(new URL('./mock-productos.json', import.meta.url), 'utf8')
) as Array<{ slug: string; activo: boolean }>;
const activos = new Set(
  productos.filter(producto => producto.activo).map(producto => producto.slug)
);

const CLIC = /clic aqu[ií]|click here/i;
const MARCAS_PROHIBIDAS = /Equitronic|Northern|Monnal|Crius|\bT75\b/;

describe('guías relacionadas de las 5 familias', () => {
  it('cada artículo recibe al menos 2 enlaces internos en español y en inglés', () => {
    for (const slug of ARTICULOS_CINCO_FAMILIAS) {
      for (const locale of ['es', 'en'] as const) {
        const fuentes = fuentesPrevistas(slug, locale);
        expect(fuentes.length, `${slug} ${locale}`).toBeGreaterThanOrEqual(2);
        expect(new Set(fuentes).size, `${slug} ${locale} unique`).toBe(fuentes.length);
      }
    }
  });

  it('la sala de rayos X recibe más fuentes que el resto, porque aún no está indexada', () => {
    for (const locale of ['es', 'en'] as const) {
      const sala = fuentesPrevistas('sala-rayos-x-licencia-colombia', locale).length;
      for (const slug of ARTICULOS_CINCO_FAMILIAS) {
        if (slug === 'sala-rayos-x-licencia-colombia') continue;
        expect(sala, locale).toBeGreaterThan(fuentesPrevistas(slug, locale).length);
      }
    }
  });

  it('las fichas pedidas enlazan el artículo de su familia, con ancla descriptiva', () => {
    const casos: Array<[string, (typeof ARTICULOS_CINCO_FAMILIAS)[number]]> = [
      ['padbot-x3-robot-recepcion-ref-padbot-x3-padbot', 'robot-recepcion-o-entrega-que-revisar'],
      [
        'padbot-p2-robot-comunicacion-ref-padbot-p2-padbot',
        'robot-recepcion-o-entrega-que-revisar',
      ],
      ['sistema-de-rayos-x-dr-movil-ref-dr-mobile-angell', 'sala-rayos-x-licencia-colombia'],
      ['cama-electrica-3-funciones-ref-kpc-bd02', 'cama-manual-electrica-o-uci'],
      ['cama-uci-electrica-ref-y8t-saikang', 'cama-manual-electrica-o-uci'],
      [
        'esterilizador-de-mesa-ref-sdl-d0450-saikang',
        'dimensionar-autoclave-central-esterilizacion',
      ],
      ['monitor-de-paciente-ref-s12-biolight', 'monitor-signos-vitales-por-servicio'],
      ['monitor-de-paciente-ref-m12-biolight', 'monitor-signos-vitales-por-servicio'],
      ['monitor-modular-de-paciente-ref-pm-200m-advanced', 'monitor-signos-vitales-por-servicio'],
    ];
    for (const [ficha, articulo] of casos) {
      expect(activos.has(ficha), ficha).toBe(true);
      for (const locale of ['es', 'en'] as const) {
        const enlaces = enlacesGuiaFicha(ficha, locale);
        expect(
          enlaces.some(enlace => enlace.href === hrefArticulo(articulo, locale)),
          `${ficha} ${locale}`
        ).toBe(true);
        for (const enlace of enlaces) {
          expect(enlace.label, enlace.href).not.toMatch(CLIC);
          expect(enlace.label, enlace.href).not.toMatch(MARCAS_PROHIBIDAS);
        }
      }
    }
  });

  it('las landings de compra y el pilar INVIMA quedan en el mapa', () => {
    expect(guiasRelacionadasDeCampana('monitores_biolight', 'es')[0]?.href).toBe(
      '/es/conocimiento/monitor-signos-vitales-por-servicio/'
    );
    expect(guiasRelacionadasDeCampana('monitores_biolight', 'en')[0]?.href).toBe(
      '/en/knowledge/monitor-signos-vitales-por-servicio/'
    );
    expect(guiasRelacionadasDePagina('invima-fabricantes', 'es')[0]?.href).toBe(
      '/es/conocimiento/sala-rayos-x-licencia-colombia/'
    );
    expect(guiasRelacionadasDePagina('invima-fabricantes', 'en')[0]?.href).toBe(
      '/en/knowledge/sala-rayos-x-licencia-colombia/'
    );
    expect(
      guiasRelacionadasDeFicha('esterilizador-de-mesa-ref-sdl-d0450-saikang', 'es')
    ).toHaveLength(1);
  });

  it('cruza artículos relacionados y no usa anclas vacías', () => {
    expect(guiasCruzadasDeArticulo('cama-manual-electrica-o-uci', 'es')[0]?.href).toBe(
      '/es/conocimiento/monitor-signos-vitales-por-servicio/'
    );
    expect(guiasCruzadasDeArticulo('monitor-signos-vitales-por-servicio', 'en')[0]?.href).toBe(
      '/en/knowledge/cama-manual-electrica-o-uci/'
    );
    expect(
      guiasCruzadasDeArticulo('registro-sanitario-invima-equipos-biomedicos', 'es')[0]?.href
    ).toBe('/es/conocimiento/sala-rayos-x-licencia-colombia/');
    for (const slug of ARTICULOS_CINCO_FAMILIAS) {
      for (const locale of ['es', 'en'] as const) {
        const guia = guiasRelacionadasDeFicha(
          slug === 'robot-recepcion-o-entrega-que-revisar'
            ? 'padbot-x3-robot-recepcion-ref-padbot-x3-padbot'
            : slug === 'sala-rayos-x-licencia-colombia'
              ? 'sistema-de-rayos-x-dr-movil-ref-dr-mobile-angell'
              : slug === 'cama-manual-electrica-o-uci'
                ? 'cama-electrica-3-funciones-ref-kpc-bd02'
                : slug === 'dimensionar-autoclave-central-esterilizacion'
                  ? 'autoclave-horizontal-ref-5075-tuttnauer'
                  : 'monitor-de-paciente-ref-s12-biolight',
          locale
        )[0];
        expect(guia?.label.length, slug).toBeGreaterThan(12);
        expect(guia?.label, slug).not.toMatch(CLIC);
      }
    }
  });

  it('las familias y los hubs de modalidad siguen enlazando el artículo', () => {
    expect(
      getFamiliaHubLinks('radiologia', 'es').some(
        link => link.href === '/es/conocimiento/sala-rayos-x-licencia-colombia/'
      )
    ).toBe(true);
    expect(
      getFamiliaHubLinks('radiologia', 'en').some(
        link => link.href === '/en/knowledge/sala-rayos-x-licencia-colombia/'
      )
    ).toBe(true);
    const rayos = MODALIDADES_IMAGEN.find(pagina => pagina.slug === 'rayos-x-digital');
    expect(
      rayos?.enlaces?.some(enlace => enlace.href_es.includes('sala-rayos-x-licencia-colombia'))
    ).toBe(true);
    const autoclaves = MODALIDADES_ESTERILIZACION.find(
      pagina => pagina.slug === 'autoclaves-hospitalarios'
    );
    expect(
      autoclaves?.enlaces?.some(enlace =>
        enlace.href_es.includes('dimensionar-autoclave-central-esterilizacion')
      )
    ).toBe(true);
  });

  it('las plantillas renderizan el bloque en HTML estático', () => {
    const plantillas = [
      'src/components/CampaignLandingPage.astro',
      'src/components/InvimaFabricantesLanding.astro',
      'src/components/RoboticaIngenieriaLanding.astro',
      'src/pages/es/conocimiento/[slug].astro',
      'src/pages/en/knowledge/[slug].astro',
      'src/pages/es/robotica-rehabilitacion/comunicacion-videollamada.astro',
      'src/pages/en/robotics-rehabilitation/communication-video-calling.astro',
      'src/pages/es/productos/[slug].astro',
      'src/pages/en/products/[slug].astro',
    ];
    for (const archivo of plantillas) {
      const raw = readFileSync(archivo, 'utf8');
      expect(raw, archivo).toMatch(/GuiaRelacionada|enlacesGuiaFicha/);
    }
  });
});
