import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  getInvimaClusterCopy,
  INVIMA_CLUSTER_AUTHOR,
  INVIMA_CLUSTER_PATHS,
  INVIMA_PILLAR_PATHS,
} from './invima-cluster-pages';

const pages = ['classification', 'timelines'] as const;
const locales = ['es', 'en'] as const;

describe('invima-cluster-pages', () => {
  it('cada página cita fuentes oficiales, enlaza al pilar y no promete aprobación', () => {
    for (const page of pages) {
      for (const locale of locales) {
        const copy = getInvimaClusterCopy(page, locale);
        const blob = JSON.stringify(copy);
        expect(copy.primaryCta).toBe(
          locale === 'en' ? 'Request a regulatory assessment' : 'Solicitar evaluación regulatoria'
        );
        expect(copy.related.some(item => item.href === INVIMA_PILLAR_PATHS[locale])).toBe(true);
        expect(copy.sources.length).toBeGreaterThan(1);
        expect(copy.sources.every(source => source.href.startsWith('https://'))).toBe(true);
        expect(copy.faqs.length).toBeGreaterThan(1);
        expect(blob).not.toMatch(/aprobaci[oó]n garantizada|guaranteed approval|success rate/i);
        expect(blob).not.toMatch(/competidor|competitor/i);
        expect(blob).not.toContain('sanitary-registration-holder-colombia');
        expect(blob).not.toContain('titular-del-registro-sanitario-invima');
      }
    }
  });

  it('las dos subpáginas tienen intención distinta del pilar y del checklist', () => {
    const classification = getInvimaClusterCopy('classification', 'en');
    const timelines = getInvimaClusterCopy('timelines', 'en');
    expect(classification.h1.toLowerCase()).toContain('classified by risk');
    expect(timelines.h1.toLowerCase()).toContain('validity, renewal and modification');
    expect(classification.description.toLowerCase()).toContain(
      'not the manufacturer filing service'
    );
    expect(timelines.description.toLowerCase()).toContain('not the filing service');
    expect(INVIMA_CLUSTER_PATHS.classification.en).toBe(
      '/en/medical-device-classification-colombia/'
    );
    expect(INVIMA_CLUSTER_PATHS.timelines.en).toBe(
      '/en/knowledge/invima-registration-renewal-modification/'
    );
    expect(INVIMA_CLUSTER_PATHS.timelines.es).toBe(
      '/es/conocimiento/renovacion-modificacion-registro-invima/'
    );
    expect('holder' in INVIMA_CLUSTER_PATHS).toBe(false);
    const article = readFileSync('src/components/InvimaClusterArticle.astro', 'utf8');
    expect(article).toContain("'@type': 'Article'");
    expect(article).toContain('buildFaqJsonLd');
    expect(article).toContain('INVIMA_CLUSTER_AUTHOR');
    expect(article).toContain('INVIMA_CLUSTER_UPDATED');
    expect(article).toContain("author: { '@id': 'https://i-me.com.co/#organization' }");
    expect(article).toContain('content.primaryCta');
    expect(article).toContain('IME_WHATSAPP_URL');
    expect(INVIMA_CLUSTER_AUTHOR).toContain('I-ME');
    expect(JSON.stringify(getInvimaClusterCopy('classification', 'es'))).toContain(
      'DEA: clase IIb'
    );
    expect(JSON.stringify(getInvimaClusterCopy('classification', 'es'))).not.toMatch(
      /Validado por el equipo regulatorio|validated by I-ME/i
    );
    expect(getInvimaClusterCopy('timelines', 'es').description.length).toBeLessThanOrEqual(155);
    expect(JSON.stringify(getInvimaClusterCopy('timelines', 'es'))).toContain(
      'artículo 88 del Decreto 4725 de 2005'
    );
    expect(JSON.stringify(getInvimaClusterCopy('timelines', 'es'))).toContain(
      'Resolución 4816 de 2008'
    );
    expect(JSON.stringify(getInvimaClusterCopy('timelines', 'en'))).not.toMatch(
      /annual reporting/i
    );
    expect(JSON.stringify(getInvimaClusterCopy('timelines', 'es'))).toContain('factura de compra');
    expect(JSON.stringify(getInvimaClusterCopy('classification', 'es'))).toContain(
      'Hay excepciones registradas como clase IIb'
    );
  });
});
