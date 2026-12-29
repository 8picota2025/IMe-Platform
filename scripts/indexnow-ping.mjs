#!/usr/bin/env node
/**
 * Aviso IndexNow (Bing y otros) de las URLs que cambiaron en un despliegue.
 *
 *   --snapshot <archivo>  antes del FTP: guarda el sitemap que está publicado.
 *   --since <archivo>     después: compara esa copia con dist/ y avisa solo de lo que cambió.
 *                         Sin copia legible usa las URLs prioritarias.
 *   --send                envía, y solo si INDEXNOW_SEND=1. Sin él, dry-run sin red.
 */
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  buildIndexNowPayload,
  changedUrls,
  INDEXNOW_ENDPOINT,
  INDEXNOW_HOST,
  INDEXNOW_PRIORITY_PATHS,
  parseSitemap,
  parseSitemapIndex,
} from './indexnow-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function argument(name) {
  const at = process.argv.indexOf(name);
  return at < 0 ? '' : (process.argv[at + 1] ?? '');
}

async function readKey() {
  const wellKnown = await readFile(join(root, 'public/.well-known/indexnow-key.txt'), 'utf8');
  const key = wellKnown.trim();
  const rootFile = await readFile(join(root, 'public', `${key}.txt`), 'utf8');
  if (rootFile.trim() !== key) {
    throw new Error('La clave de /.well-known/indexnow-key.txt no coincide con /<clave>.txt');
  }
  return key;
}

async function fetchText(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
}

async function snapshot(file) {
  const index = await fetchText(`https://${INDEXNOW_HOST}/sitemap-index.xml`);
  const urls = {};
  for (const sitemap of parseSitemapIndex(index)) {
    Object.assign(urls, parseSitemap(await fetchText(sitemap)));
  }
  const count = Object.keys(urls).length;
  if (count === 0) throw new Error('el sitemap publicado no tiene URLs');
  await writeFile(file, JSON.stringify(urls), 'utf8');
  console.log(`IndexNow: copia del sitemap publicado, ${count} URLs.`);
}

async function builtSitemap() {
  const dist = join(root, 'dist');
  const urls = {};
  for (const name of await readdir(dist)) {
    if (/^sitemap-.+\.xml$/.test(name) && name !== 'sitemap-index.xml') {
      Object.assign(urls, parseSitemap(await readFile(join(dist, name), 'utf8')));
    }
  }
  if (Object.keys(urls).length === 0) throw new Error('dist/ no tiene sitemap');
  return urls;
}

async function pathsToNotify(since) {
  if (!since) return INDEXNOW_PRIORITY_PATHS;
  let before;
  try {
    before = JSON.parse(await readFile(since, 'utf8'));
  } catch {
    console.log('IndexNow: sin copia del sitemap anterior. Se usan las URLs prioritarias.');
    return INDEXNOW_PRIORITY_PATHS;
  }
  return changedUrls(before, await builtSitemap());
}

async function main() {
  const snapshotFile = argument('--snapshot');
  if (snapshotFile) {
    await snapshot(snapshotFile);
    return;
  }
  const send = process.argv.includes('--send');
  const key = await readKey();
  const paths = await pathsToNotify(argument('--since'));
  if (paths.length === 0) {
    console.log('IndexNow: ninguna URL cambió. No hay nada que avisar.');
    return;
  }
  const payload = buildIndexNowPayload(key, paths);
  if (!send || process.env.INDEXNOW_SEND !== '1') {
    if (send && process.env.INDEXNOW_SEND !== '1') {
      console.error('IndexNow: INDEXNOW_SEND no es 1. No se envió el ping.');
      process.exitCode = 1;
    }
    console.log(
      JSON.stringify(
        {
          mode: 'dry-run',
          endpoint: INDEXNOW_ENDPOINT,
          urlCount: payload.urlList.length,
          payload,
        },
        null,
        2
      )
    );
    return;
  }
  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(20_000),
  });
  const body = await response.text();
  console.log(
    `IndexNow: ${payload.urlList.length} URLs, HTTP ${response.status} ${body.slice(0, 500)}`
  );
  if (response.status !== 200 && response.status !== 202) process.exitCode = 1;
}

const invoked = process.argv[1]
  ? import.meta.url === pathToFileURL(resolve(process.argv[1])).href
  : false;
if (invoked) {
  main().catch(error => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
