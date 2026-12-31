import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getAlternateLinks } from '../i18n/utils';
import { alternatesLandingInvima, INVIMA_LANDING_PATHS } from '../i18n/invima-landings-rutas';
import { copyLandingInvima } from '../data/invima-landing-copy-resolver';
import { INVIMA_ZH, INVIMA_ZH_FLAGS } from '../data/invima-landing-zh';
import { buildFaqJsonLd } from './seo';
import { isIndexableSitemapUrl } from '../../scripts/sitemap-indexability.mjs';
import { serializeSitemapItem } from '../../scripts/sitemap-seo.mjs';

const htaccess = readFileSync(new URL('../../public/.htaccess', import.meta.url), 'utf8');
const eventPage = readFileSync(new URL('../pages/evento.astro', import.meta.url), 'utf8');

describe('landings INVIMA: hreflang, 301, FAQ y evento', () => {
  it('el hreflang de las landings es recíproco y x-default apunta al inglés', () => {
    const expected = alternatesLandingInvima();
    for (const path of Object.values(INVIMA_LANDING_PATHS)) {
      expect(getAlternateLinks(path)).toEqual(expected);
    }
    const langs = expected.map(item => item.hreflang);
    expect(langs).toEqual(['es', 'es-CO', 'en', 'zh-Hans', 'pt-BR', 'ja', 'de', 'ko', 'x-default']);
    expect(expected.find(item => item.hreflang === 'x-default')?.href).toBe(
      'https://i-me.com.co/en/medical-device-registration-colombia/'
    );
    const sitemap = serializeSitemapItem({
      url: 'https://i-me.com.co/zh/invima-zhuce-zhizaoshang/',
    });
    expect(sitemap.links?.map(link => link.lang)).toEqual(langs);
  });

  it('las URLs EN antiguas redirigen con 301 a la URL nueva', () => {
    expect(htaccess).toContain(
      'RewriteRule ^en/knowledge/registro-sanitario-invima-equipos-biomedicos/?$ /en/knowledge/invima-registration-biomedical-equipment/ [R=301,L]'
    );
    expect(htaccess).toContain(
      'RewriteRule ^en/knowledge/checklist-invima-compra-equipos-medicos/?$ /en/knowledge/invima-checklist-buying-medical-equipment/ [R=301,L]'
    );
    expect(htaccess).toContain(
      'RewriteRule ^en/knowledge/topic/invima-regulacion/?$ /en/knowledge/topic/invima-regulation/ [R=301,L]'
    );
    expect(htaccess).toContain(
      'RewriteRule ^en/invima-registration-timelines-renewals/?$ /en/knowledge/invima-registration-renewal-modification/ [R=301,L]'
    );
  });

  it('FAQPage usa solo las preguntas visibles', () => {
    const copy = copyLandingInvima('en');
    const faq = buildFaqJsonLd(
      copy.faqs,
      'https://i-me.com.co/en/medical-device-registration-colombia/'
    );
    expect(faq?.['@type']).toBe('FAQPage');
    const entities = faq?.mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>;
    expect(entities).toHaveLength(copy.faqs.length);
    expect(entities[0]?.name).toBe(copy.faqs[0]?.q);
    expect(entities[0]?.acceptedAnswer.text).toBe(copy.faqs[0]?.a);
  });

  it('la landing china tiene title corto, description propia y FAQ propia', () => {
    expect(INVIMA_ZH.title.length).toBeLessThanOrEqual(30);
    expect(INVIMA_ZH.description.length).toBeGreaterThanOrEqual(70);
    expect(INVIMA_ZH.description.length).toBeLessThanOrEqual(80);
    expect(INVIMA_ZH.h1).toContain('哥伦比亚医疗器械注册');
    expect(INVIMA_ZH.faqs.length).toBeGreaterThanOrEqual(12);
    const page = readFileSync(
      new URL('../pages/zh/invima-zhuce-zhizaoshang.astro', import.meta.url),
      'utf8'
    );
    expect(page).toContain('htmlLang="zh-CN"');
    expect(page).toContain('sinAnaliticaGoogle={true}');
    expect(page).toContain('INVIMA_ZH.keywords');
    expect(page).not.toContain('copyLandingInvima');
    expect(INVIMA_ZH_FLAGS).toEqual({ atencionEnChino: true, wechat: true, nda: true });
    const publicado = JSON.stringify(INVIMA_ZH);
    expect(publicado).toContain('可用中文书面沟通');
    expect(publicado).not.toContain('英语和西班牙语');
    expect(publicado).not.toMatch(/中文电话会议|中国员工|办公室在中国/);
    expect(page).toContain('INVIMA_ZH_WECHAT_ID');
    const zhCopy = readFileSync(new URL('../data/invima-landing-zh.ts', import.meta.url), 'utf8');
    expect(zhCopy).toContain('保密协议');
    expect(zhCopy).toContain("INVIMA_ZH_WECHAT_ID = 'I-ME_Colombia'");
  });

  it('/evento/ sigue con noindex y fuera del sitemap', () => {
    expect(eventPage).toContain('noindex={true}');
    expect(isIndexableSitemapUrl('https://i-me.com.co/evento/')).toBe(false);
  });
});
