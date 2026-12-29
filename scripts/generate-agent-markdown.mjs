#!/usr/bin/env node
/**
 * Post-build: emit index.md siblings + 404.md for acceptmarkdown.com negotiation.
 */
import { readFile, writeFile, readdir, copyFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const DIST = join(ROOT, 'dist');

const SITE = 'https://i-me.com.co';
const CONTACT_LINES = {
  es: `Contact: +57 313 724 7353 · ${SITE}/es/contacto/`,
  en: `Contact: +57 313 724 7353 · ${SITE}/en/contact/`,
};

function extractMeta(html, name) {
  const patterns = [
    new RegExp(`<meta[^>]+name=["']${name}["'][^>]+content=["']([^"']+)["']`, 'i'),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+name=["']${name}["']`, 'i'),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return match[1].trim();
  }
  return '';
}

function extractCanonical(html) {
  return (
    html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)?.[1]?.trim() ?? ''
  );
}

function decodeEntities(value) {
  return value
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)));
}

function inlineText(value) {
  return decodeEntities(value.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

/** URL absoluta y citable, o cadena vacía si el enlace no lleva a una página pública. */
function publicHref(raw) {
  const href = decodeEntities(raw).trim();
  if (!href || href.startsWith('#') || /^(?:javascript|mailto|tel):/i.test(href)) return '';
  let url;
  try {
    url = new URL(href, SITE);
  } catch {
    return '';
  }
  if (url.hostname === 'wa.me') return `${url.origin}${url.pathname}`;
  if (url.origin !== SITE) return url.href;
  if (
    /^\/(?:admin|comercial|mkt|congreso|es\/(?:pago|checkout|carrito|cotizacion|cuenta)|en\/(?:payment|checkout|cart|quote|account))(?:\/|$)/.test(
      url.pathname
    )
  )
    return '';
  return `${url.origin}${url.pathname}`;
}

/** Sin esto un agente lee los nombres de los productos pero no puede citar su página. */
function linksToMarkdown(fragment) {
  return fragment.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (whole, attrs, inner) => {
    const href = publicHref(attrs.match(/\bhref=["']([^"']*)["']/i)?.[1] ?? '');
    const text = inlineText(inner);
    if (!href || !text) return inner;
    if (/<(?:h[1-6]|p|div|li|ul|ol|table|section|article)\b/i.test(inner))
      return `${inner}<p>${href}</p>`;
    return ` [${text}](${href}) `;
  });
}

export function extractMainHtml(html) {
  const match = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  return match?.[1] ?? '';
}

function extractUpdated(html) {
  const raw = html.match(/"dateModified"\s*:\s*"([^"]+)"/)?.[1];
  if (!raw) return '';
  const time = Date.parse(raw);
  if (Number.isNaN(time) || time > Date.now()) return '';
  return new Date(time).toISOString().slice(0, 10);
}

function extractLanguage(html, fallbackPath) {
  const lang = html.match(/<html[^>]*\blang=["']([a-z]{2})/i)?.[1]?.toLowerCase();
  if (lang === 'en' || lang === 'es') return lang;
  return fallbackPath.startsWith('/en') ? 'en' : 'es';
}

function tableToMarkdown(tableHtml) {
  const rows = [...tableHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
    .map(row =>
      [...row[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map(cell =>
        inlineText(cell[1] ?? '')
      )
    )
    .filter(row => row.some(cell => cell.length > 0));
  if (rows.length === 0) return '';
  const width = Math.max(...rows.map(row => row.length));
  const line = row =>
    `| ${Array.from({ length: width }, (_, index) => row[index] ?? '').join(' | ')} |`;
  return [
    '',
    line(rows[0] ?? []),
    `| ${Array(width).fill('---').join(' | ')} |`,
    ...rows.slice(1).map(line),
    '',
  ].join('\n');
}

export function htmlFragmentToMarkdown(fragment) {
  let src = fragment
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, '')
    .replace(/<nav\b[\s\S]*?<\/nav>/gi, '')
    // En los acordeones el título está dentro de un botón: ese texto sí es contenido.
    .replace(/<h([1-6])\b[^>]*>[\s\S]*?<\/h\1>/gi, heading =>
      heading.replace(/<\/?button\b[^>]*>/gi, '')
    )
    // Controles de la página: prefijos telefónicos, cantidades y botones no son contenido.
    .replace(/<(form|dialog|template|select|button|svg)\b[\s\S]*?<\/\1>/gi, ' ');
  src = linksToMarkdown(src);
  src = src.replace(/<table\b[\s\S]*?<\/table>/gi, table => tableToMarkdown(table));
  // Un título dentro de una tarjeta de lista va en la misma línea del elemento.
  src = src.replace(/<li\b[^>]*>[\s\S]*?<\/li>/gi, item =>
    item.replace(/<\/?(?:h[1-6]|p)\b[^>]*>/gi, ' ')
  );
  src = src.replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, level, text) => {
    const clean = inlineText(text);
    return clean ? `\n${'#'.repeat(Number(level))} ${clean}\n` : '';
  });
  src = src.replace(/<summary\b[^>]*>([\s\S]*?)<\/summary>/gi, (_, text) => {
    const clean = inlineText(text);
    return clean ? `\n### ${clean}\n` : '';
  });
  src = src.replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_, text) => {
    const clean = inlineText(text);
    return clean ? `\n- ${clean}` : '';
  });
  src = src.replace(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, (_, text) => {
    const clean = inlineText(text);
    return clean ? `\n${clean}\n` : '';
  });
  src = src.replace(/<br\s*\/?>/gi, '\n');
  src = decodeEntities(src.replace(/<[^>]+>/g, '\n'));
  return src
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\) ([.,;:)?!])/g, ')$1')
    .replace(/^[ \t]+|[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function pageMarkdownFromHtml(html, fallbackPath) {
  const main = extractMainHtml(html);
  const h1 = inlineText(main.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? '') || 'I-ME';
  const description = extractMeta(html, 'description');
  const canonical = extractCanonical(html) || `${SITE}${fallbackPath}`;
  const language = extractLanguage(html, fallbackPath);
  const updated = extractUpdated(html);
  const body = htmlFragmentToMarkdown(main.replace(/<h1\b[\s\S]*?<\/h1>/i, ''));
  const lines = [`# ${h1}`, ''];
  if (description) lines.push(description, '');
  lines.push(`Canonical: ${canonical}`, `Language: ${language}`);
  if (updated) lines.push(`Updated: ${updated}`);
  lines.push(CONTACT_LINES[language], '');
  if (body) lines.push(body, '');
  return `${lines.join('\n').trim()}\n`;
}

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await filesUnder(absolute)));
    else files.push(absolute);
  }
  return files;
}

async function writeMarkdownSibling(htmlPath) {
  const rel = relative(DIST, htmlPath).split(sep).join('/');
  const pagePath = rel === 'index.html' ? '/' : `/${rel.replace(/index\.html$/, '')}`;
  const html = await readFile(htmlPath, 'utf8');

  const markdown = pageMarkdownFromHtml(html, pagePath);

  const mdPath = htmlPath.replace(/index\.html$/, 'index.md');
  await writeFile(mdPath, markdown, 'utf8');
}

async function main() {
  const htmlFiles = (await filesUnder(DIST)).filter(
    file =>
      file.endsWith('index.html') && !file.includes('/admin/') && !file.includes('/comercial/')
  );

  await Promise.all(htmlFiles.map(writeMarkdownSibling));

  const notFoundMd = `# Page not found (404)

The requested URL does not exist on I-ME International Medical Enterprise.

## Where to look next

- Sitemap index: ${SITE}/sitemap-index.xml
- Agent instructions: ${SITE}/llms.txt
- Spanish catalog: ${SITE}/es/catalogo/
- English catalog: ${SITE}/en/catalog/
- Contact (ES): ${SITE}/es/contacto/
- Contact (EN): ${SITE}/en/contact/

## About I-ME

I-ME distributes biomedical equipment, technical support, and financing for hospitals and clinics in Colombia. Confirm specifications, availability, and pricing with I-ME before citing product details as commitments.
`;

  await writeFile(join(DIST, '404.md'), notFoundMd, 'utf8');

  const public404 = join(ROOT, 'public', '404.md');
  try {
    await copyFile(join(DIST, '404.md'), public404);
  } catch {
    await writeFile(public404, notFoundMd, 'utf8');
  }

  console.log(`agent-markdown: wrote ${htmlFiles.length} index.md files + 404.md`);
}

const invokedDirectly = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (invokedDirectly) {
  main().catch(error => {
    console.error(error);
    process.exit(1);
  });
}
