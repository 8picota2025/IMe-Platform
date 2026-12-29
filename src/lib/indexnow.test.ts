import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  INDEXNOW_PRIORITY_PATHS,
  assertIndexNowKey,
  buildIndexNowPayload,
  changedUrls,
  parseSitemap,
  parseSitemapIndex,
} from '../../scripts/indexnow-lib.mjs';

describe('IndexNow', () => {
  it('arma el ping con la clave pública y la guía EN de tensiómetros', () => {
    const key = readFileSync(
      join(process.cwd(), 'public/.well-known/indexnow-key.txt'),
      'utf8'
    ).trim();
    const root = readFileSync(join(process.cwd(), 'public', `${key}.txt`), 'utf8').trim();
    expect(root).toBe(key);
    const payload = buildIndexNowPayload(key, INDEXNOW_PRIORITY_PATHS);
    expect(payload.host).toBe('i-me.com.co');
    expect(payload.keyLocation).toBe(`https://i-me.com.co/${key}.txt`);
    expect(payload.urlList).toContain(
      'https://i-me.com.co/en/knowledge/como-elegir-tensiometro-digital/'
    );
    expect(payload.urlList).toContain('https://i-me.com.co/llms.txt');
    expect(payload.urlList).toContain('https://i-me.com.co/es/repuestos-equipos-biomedicos/');
    expect(payload.urlList.some((url: string) => url.includes('como-elegir-cama'))).toBe(false);
  });

  it('avisa solo de las URLs nuevas, cambiadas o retiradas del sitemap', () => {
    const url = (path: string, lastmod?: string) =>
      `<url><loc>https://i-me.com.co${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
    const before = parseSitemap(
      `<urlset>${url('/es/')}${url('/es/a/', '2026-12-01')}${url('/es/b/', '2026-12-01')}${url('/es/vieja/', '2026-12-01')}</urlset>`
    );
    const after = parseSitemap(
      `<urlset>${url('/es/')}${url('/es/a/', '2026-12-01')}${url('/es/b/', '2026-12-20')}${url('/es/nueva/', '2026-12-20')}</urlset>`
    );
    expect(changedUrls(before, after)).toEqual([
      'https://i-me.com.co/es/b/',
      'https://i-me.com.co/es/nueva/',
      'https://i-me.com.co/es/vieja/',
    ]);
    expect(changedUrls(after, after)).toEqual([]);
    expect(
      parseSitemapIndex(
        '<sitemapindex><sitemap><loc>https://i-me.com.co/sitemap-pages-0.xml</loc></sitemap></sitemapindex>'
      )
    ).toEqual(['https://i-me.com.co/sitemap-pages-0.xml']);
  });

  it('el payload acepta URLs completas y respeta el máximo del protocolo', () => {
    const urls = Array.from({ length: 10_001 }, (_, i) => `https://i-me.com.co/es/p${i}/`);
    const payload = buildIndexNowPayload('ad145c59', urls);
    expect(payload.urlList).toHaveLength(10_000);
    expect(payload.urlList[0]).toBe('https://i-me.com.co/es/p0/');
  });

  it('el despliegue copia el sitemap antes del FTP y avisa después de la comprobación', () => {
    const workflow = readFileSync(join(process.cwd(), '.github/workflows/deploy-prod.yml'), 'utf8');
    const steps = [
      'indexnow-ping.mjs --snapshot',
      'name: Deploy to Hostinger Producción (FTP)',
      'name: Smoke test producción',
      'indexnow-ping.mjs --since "$RUNNER_TEMP/sitemap-anterior.json" --send',
    ].map(text => workflow.indexOf(text));
    expect(steps.every(at => at > 0)).toBe(true);
    expect(steps).toEqual([...steps].sort((a, b) => a - b));
  });

  it('rechaza una clave que no es hexadecimal', () => {
    expect(() => assertIndexNowKey('no-es-hex')).toThrow(/IndexNow/);
  });

  it('el CLI con --send no llama a producción si INDEXNOW_SEND no es 1', () => {
    const result = spawnSync(process.execPath, ['scripts/indexnow-ping.mjs', '--send'], {
      cwd: process.cwd(),
      encoding: 'utf8',
      env: { ...process.env, INDEXNOW_SEND: '' },
    });
    expect(result.status).not.toBe(0);
    expect(`${result.stdout}\n${result.stderr}`).toMatch(/INDEXNOW_SEND/);
    expect(`${result.stdout}\n${result.stderr}`).toContain('dry-run');
  });
});
