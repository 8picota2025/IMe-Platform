import { describe, expect, it } from 'vitest';
import { getFamiliaSeo } from './familia-seo';
import { buildFamiliaSeo, buildPageTitle } from '../lib/seo';

describe('hub de mobiliario: camas hospitalarias eléctricas', () => {
  const familia = getFamiliaSeo('mobiliario');

  it('el title ES y EN recupera eléctricas / Electric y cabe en el title publicado', () => {
    expect(familia).toBeDefined();
    expect(familia!.title_es).toContain('eléctricas');
    expect(familia!.title_en).toContain('Electric');
    expect(familia!.title_es.startsWith('Camas hospitalarias eléctricas')).toBe(true);
    expect(familia!.title_en.startsWith('Electric hospital beds')).toBe(true);

    const seoEs = buildFamiliaSeo('es', {
      slug: 'mobiliario',
      name: familia!.title_es,
      description: familia!.description_es,
    });
    const seoEn = buildFamiliaSeo('en', {
      slug: 'mobiliario',
      name: familia!.title_en,
      description: familia!.description_en,
    });

    expect(seoEs.title).toBe(buildPageTitle(familia!.title_es));
    expect(seoEn.title).toBe(buildPageTitle(familia!.title_en));
    expect(seoEs.title).toContain('eléctricas');
    expect(seoEn.title).toContain('Electric');
    expect(seoEs.description.length).toBeLessThanOrEqual(155);
    expect(seoEn.description.length).toBeLessThanOrEqual(155);
  });

  it('el H1 y la primera frase de la meta abren con la cama eléctrica', () => {
    expect(familia!.name_es.startsWith('Camas hospitalarias eléctricas')).toBe(true);
    expect(familia!.name_en.startsWith('Electric hospital beds')).toBe(true);
    expect(familia!.description_es.startsWith('Cama hospitalaria eléctrica')).toBe(true);
    expect(familia!.description_en.startsWith('Electric hospital beds')).toBe(true);
    expect(familia!.description_es).toContain('precio con IVA');
    expect(familia!.description_es).toContain('bajo cotización');
    expect(familia!.description_en).toContain('VAT price');
    expect(familia!.description_en).toContain('on quotation');
  });
});
