import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getProductoSeoCopy } from './producto-seo-copy';
import { guiasRelacionadasDeFicha } from './guias-relacionadas';

const FICHAS = [
  'monitor-modular-de-paciente-ref-pm-200m-advanced',
  'monitor-central-uci-multicama',
  'monitor-multiparametrico-basico',
  'monitor-de-transporte-prehospitalario',
  'cama-hospitalaria-electrica-ref-v6k-saikang',
  'cama-hospitalaria-electrica-ref-b-1000-pro-advanced',
  'mamografo-digital-dm166-series-ref-dm166-angell',
  'sistema-de-rayos-x-dr-movil-ref-dr-mobile-angell',
  'sistema-dr-de-mesa-telecomandada-ref-dr-telecomand-angell',
  'rx-multifuncional-uc-arm-ref-dtp580',
  'desfibrilador-bifasico-con-monitor',
  'sistema-de-ultrasonido-ref-dus-5000-plus-advanced',
  'autoclave-horizontal-ref-5075-tuttnauer',
  'autoclave-ref-t-max-6-tuttnauer',
] as const;

describe('fichas de demanda', () => {
  it('title ≤ 60, meta ≤ 155 y sin Cotice en la meta nueva', () => {
    for (const slug of FICHAS) {
      for (const locale of ['es', 'en'] as const) {
        if (slug === 'monitor-modular-de-paciente-ref-pm-200m-advanced' && locale === 'en')
          continue;
        const copy = getProductoSeoCopy(slug, locale);
        expect(copy, `${slug} ${locale}`).toBeDefined();
        expect(copy!.title.length, copy!.title).toBeLessThanOrEqual(60);
        expect(copy!.description.length, copy!.description).toBeLessThanOrEqual(155);
        expect(copy!.description.toLowerCase()).not.toMatch(/\bcotice\b/);
        expect(`${copy!.title} ${copy!.description}`).not.toMatch(
          /Equitronic|Northern|Monnal|Crius|\bT75\b|registrado INVIMA/i
        );
      }
    }
  });

  it('conserva los title EN de PM-200M y M12 que ya publicó el PR 383', () => {
    expect(
      getProductoSeoCopy('monitor-modular-de-paciente-ref-pm-200m-advanced', 'en')?.title
    ).toBe('PM-200M 12-lead modular patient monitor | I-ME');
    expect(getProductoSeoCopy('monitor-de-paciente-ref-m12-biolight', 'en')?.title).toBe(
      'Biolight M12 12.1-inch patient monitor | I-ME'
    );
  });

  it('los textos visibles de estas fichas no llevan notas internas', () => {
    const prohibido = /\brepo\b|la base|catálogo|catalog|\.pdf|no describe|no publica|no indica/i;
    const productos = JSON.parse(
      readFileSync(new URL('./mock-productos.json', import.meta.url), 'utf8')
    ) as Array<Record<string, unknown>>;
    const porSlug = new Map(productos.map(producto => [String(producto.slug), producto]));
    const slugs = [
      ...FICHAS,
      'cama-uci-electrica-ref-y8t-saikang',
      'sistema-dr-de-mesa-telecomandada-ref-dr-telecomand-angell',
      'rx-multifuncional-uc-arm-ref-dtp580',
      'dr-dinamico-de-brazo-ref-dr-uc-arm-angell',
      'rx-piso-mtp',
    ];
    for (const slug of slugs) {
      for (const locale of ['es', 'en'] as const) {
        const copy = getProductoSeoCopy(slug, locale);
        if (!copy) continue;
        const visible = [copy.title, copy.description, copy.h1 ?? '', copy.intro ?? ''].join('\n');
        expect(visible, `${slug} ${locale} seo`).not.toMatch(prohibido);
      }
      const producto = porSlug.get(slug);
      expect(producto, slug).toBeDefined();
      const textos = [
        producto!.descripcion_corta_es,
        producto!.descripcion_corta_en,
        producto!.descripcion_larga_es,
        producto!.descripcion_larga_en,
        JSON.stringify(producto!.especificaciones ?? []),
        JSON.stringify(producto!.preguntas_frecuentes_es ?? []),
        JSON.stringify(producto!.preguntas_frecuentes_en ?? []),
        JSON.stringify((producto!.atributos as { especificaciones_en?: unknown } | undefined)?.especificaciones_en ?? []),
        JSON.stringify(producto!.beneficios_es ?? []),
        JSON.stringify(producto!.beneficios_en ?? []),
      ].join('\n');
      expect(textos, slug).not.toMatch(prohibido);
    }
    const borrador = readFileSync(
      new URL('./conocimiento-borradores/dimensionar-autoclave-central-esterilizacion.md', import.meta.url),
      'utf8'
    );
    expect(borrador).not.toMatch(prohibido);
    const migracion = readFileSync(
      new URL('../../supabase/migrations/20261229210000_fichas_demanda_catalogo.sql', import.meta.url),
      'utf8'
    );
    const textosMigracion = [...migracion.matchAll(/\$(d|j)\$([\s\S]*?)\$\1\$/g)]
      .map(match => match[2])
      .filter(texto => !texto.startsWith('/assets/'))
      .join('\n');
    expect(textosMigracion).not.toMatch(prohibido);
  });

  it('las fichas nuevas enlazan la guía de su familia', () => {
    expect(guiasRelacionadasDeFicha('monitor-central-uci-multicama', 'es')[0]?.href).toBe(
      '/es/conocimiento/monitor-signos-vitales-por-servicio/'
    );
    expect(
      guiasRelacionadasDeFicha('cama-hospitalaria-electrica-ref-b-1000-pro-advanced', 'en')[0]?.href
    ).toBe('/en/knowledge/cama-manual-electrica-o-uci/');
    expect(guiasRelacionadasDeFicha('rx-multifuncional-uc-arm-ref-dtp580', 'es')[0]?.href).toBe(
      '/es/conocimiento/sala-rayos-x-licencia-colombia/'
    );
  });
});
