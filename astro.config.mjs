// @ts-check
import { writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import sentry from '@sentry/astro';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { sitemapIntegrationOptions } from './scripts/sitemap-seo.mjs';
import { isIndexableSitemapUrl } from './scripts/sitemap-indexability.mjs';

const sentryDsn = process.env.PUBLIC_SENTRY_DSN;
const sentryEnabled = Boolean(sentryDsn);
const searchConsoleHtmlFile = (process.env.PUBLIC_SEARCH_CONSOLE_FILE ?? '').trim();

/** Optional GSC HTML-file verification: PUBLIC_SEARCH_CONSOLE_FILE=googleXXXX.html */
function searchConsoleHtmlFileIntegration() {
  return {
    name: 'search-console-html-file',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        if (!/^google[a-z0-9]+\.html$/i.test(searchConsoleHtmlFile)) return;
        const target = new URL(searchConsoleHtmlFile, dir);
        await writeFile(target, `google-site-verification: ${searchConsoleHtmlFile}\n`);
        logger.info(`Search Console HTML file written: ${searchConsoleHtmlFile}`);
      },
    },
  };
}

// astro dev con i18n.prefixDefaultLocale devuelve 404 en rutas raiz sin locale
// (/admin/, /comercial/). En produccion el host sirve el estatico y funcionan.
const i18nDisabled = process.env.ASTRO_NO_I18N === '1';

/**
 * Módulos que carga toda página pública (Layout, menú, carrito, cotización, consentimiento).
 * Juntos viajan en una petición; sueltos eran 13 archivos de 1 KB encadenados.
 */
const MODULOS_COMUNES =
  /vite[\\/]preload-helper|[\\/]src[\\/]lib[\\/](?:motion|consent|analytics|enlace-privado|carrito|cotizacion-equipos|cotizacion-submit|visitor-phone-field|format|contacto-oficial|commercial-attribution|comercial-leads)\.ts$/;

const previewBase = (process.env.PUBLIC_PREVIEW_BASE ?? '').trim().replace(/\/$/, '');

export default defineConfig({
  site: 'https://i-me.com.co',
  // La vista previa se publica en /<PR>/. Sin esta base, el CSS y el JS del build
  // se piden en la raíz del dominio y la copia queda sin estilos.
  base: previewBase ? `${previewBase}/` : '/',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sentry({
      enabled: {
        client: sentryEnabled,
        server: false,
      },
      autoInstrumentation: {
        requestHandler: false,
      },
    }),
    searchConsoleHtmlFileIntegration(),
    sitemap({
      filter: isIndexableSitemapUrl,
      entryLimit: sitemapIntegrationOptions.entryLimit,
      serialize: sitemapIntegrationOptions.serialize,
      chunks: sitemapIntegrationOptions.chunks,
      namespaces: sitemapIntegrationOptions.namespaces,
    }),
  ],
  vite: {
    build: {
      chunkSizeWarningLimit: 2000,
    },
    environments: {
      client: {
        build: {
          rolldownOptions: {
            output: { codeSplitting: { groups: [{ name: 'comun', test: MODULOS_COMUNES }] } },
          },
        },
      },
    },
    plugins: [tailwindcss()],
    server: {
      // Sandbox tunnels (cloudflared trycloudflare.com)
      allowedHosts: true,
    },
  },
  ...(i18nDisabled
    ? {}
    : {
        i18n: {
          defaultLocale: 'es',
          locales: ['es', 'en'],
          routing: {
            prefixDefaultLocale: true,
          },
        },
      }),
  server: {
    port: 44334,
    host: '0.0.0.0',
  },
  devToolbar: {
    enabled: false,
  },
});
