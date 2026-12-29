import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getFamiliaSeo } from './familia-seo';
import { enlaceHubCamasFicha } from './enlaces-hub-camas';
import { parseBorrador } from '../lib/conocimiento-clusters';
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

  it('las fichas pedidas y la guía enlazan el hub con el ancla de camas eléctricas', () => {
    const slugs = [
      'cama-uci-electrica-ref-y8t-saikang',
      'cama-de-hospital-ref-sk-c1-saikang',
      'cama-electrica-3-funciones-ref-kpc-bd02',
    ];
    for (const slug of slugs) {
      expect(enlaceHubCamasFicha(slug, 'es')).toEqual({
        href: '/es/familias/mobiliario/',
        label: 'camas hospitalarias eléctricas',
        antes: 'Vea el catálogo de ',
        despues: '.',
      });
      expect(enlaceHubCamasFicha(slug, 'en')).toEqual({
        href: '/en/families/mobiliario/',
        label: 'electric hospital beds',
        antes: 'See the catalog of ',
        despues: '.',
      });
    }
    expect(enlaceHubCamasFicha('cama-hospitalaria-electrica-ref-v6k-saikang', 'es')).toBeNull();

    const raw = readFileSync(
      new URL(
        './conocimiento-borradores/como-elegir-cama-hospitalaria-electrica.md',
        import.meta.url
      ),
      'utf8'
    );
    const articulo = parseBorrador(raw);
    expect(articulo?.cuerpo_es).toContain(
      '[camas hospitalarias eléctricas](/es/familias/mobiliario/)'
    );
    expect(articulo?.cuerpo_en).toContain('[electric hospital beds](/en/families/mobiliario/)');
    expect(articulo?.cuerpo_es).not.toContain('[familia de mobiliario](/es/familias/mobiliario/)');
    expect(articulo?.cuerpo_en).not.toContain('[furniture family](/en/families/mobiliario/)');

    const sql = readFileSync(
      new URL('../../supabase/migrations/20261229183000_guia_cama_enlace_hub.sql', import.meta.url),
      'utf8'
    );
    expect(sql).toContain('[camas hospitalarias eléctricas](/es/familias/mobiliario/)');
    expect(sql).toContain('[electric hospital beds](/en/families/mobiliario/)');
    expect(sql).toContain("slug = 'como-elegir-cama-hospitalaria-electrica'");
    expect(sql).not.toMatch(/\b(DELETE|DROP|TRUNCATE)\b/i);
  });
});
