import { describe, expect, it } from 'vitest';
import { getFamiliaHubLinks } from '../data/familia-seo';

const GUIAS = [
  ['mobiliario', '/es/conocimiento/mobiliario-hospitalario/', '/en/knowledge/mobiliario-hospitalario/'],
  ['monitores', '/es/conocimiento/monitores-signos-vitales/', '/en/knowledge/monitores-signos-vitales/'],
  ['banco-sangre', '/es/conocimiento/equipos-banco-de-sangre/', '/en/knowledge/equipos-banco-de-sangre/'],
] as const;

describe('hubs de familia T9', () => {
  it.each(GUIAS)('%s enlaza su guia en espanol e ingles', (slug, hrefEs, hrefEn) => {
    const es = getFamiliaHubLinks(slug, 'es').map((link) => link.href);
    const en = getFamiliaHubLinks(slug, 'en').map((link) => link.href);
    expect(es).toContain(hrefEs);
    expect(en).toContain(hrefEn);
    expect(es).not.toContain(hrefEn);
  });
});
