import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONECTAR_ASISTENTE, CONECTAR_ASISTENTE_PATH } from '../data/conectar-asistente';
import { IME_WHATSAPP_URL } from './contacto-oficial';
import { buildConnectAssistantJsonLd, ORGANIZATION_ID } from './seo';

const leer = (...ruta: string[]) => readFileSync(join(process.cwd(), ...ruta), 'utf8');

const URLS_API_MCP = [
  'https://i-me.com.co/api/v1/es/products.json',
  'https://i-me.com.co/api/v1/en/products.json',
  'https://i-me.com.co/api/v1/es/families.json',
  'https://i-me.com.co/api/v1/en/families.json',
  'https://i-me.com.co/openapi.json',
  'https://i-me.com.co/.well-known/api-catalog',
  'https://i-me.com.co/.well-known/mcp',
  'https://i-me.com.co/.well-known/ai-catalog.json',
  'https://i-me.com.co/ia/server-card.json',
  'https://i-me.com.co/llms.txt',
  'https://i-me.com.co/llms-full.txt',
  'https://i-me.com.co/es/conectar-asistente-ia/',
  'https://i-me.com.co/en/connect-ai-assistant/',
] as const;

describe('API y MCP visibles para agentes', () => {
  it('llms.txt no contiene Envigado y sí la sección de API/MCP', () => {
    const llms = leer('public', 'llms.txt');
    const full = leer('scripts', 'generate-llms-full.mjs');
    for (const archivo of [llms, full]) {
      expect(archivo).not.toContain('Envigado');
      expect(archivo).not.toContain('Calle 28 Sur 29 83');
      expect(archivo).toContain('## API and MCP access for agents');
      expect(archivo).toContain('https://www.wikidata.org/wiki/Q143297189');
      expect(archivo).toContain('CR 43 A 1 50, Medellín');
      expect(archivo).toContain('901871720-1');
      expect(archivo).toContain('info@i-me.com.co');
      expect(archivo).toContain('+57 313 724 7353');
      expect(archivo).toContain(
        'La documentación regulatoria INVIMA de la referencia se confirma en la cotización.'
      );
      expect(archivo).not.toMatch(/registrado INVIMA/i);
      expect(archivo).not.toContain('https://i-me.com.co/evento/');
      for (const url of URLS_API_MCP) expect(archivo).toContain(url);
    }
  });

  it('cada URL de API/MCP existe en el repositorio o en el rewrite publicado', () => {
    expect(existsSync(join(process.cwd(), 'src/pages/api/v1/[locale]/products.json.ts'))).toBe(
      true
    );
    expect(existsSync(join(process.cwd(), 'src/pages/api/v1/[locale]/families.json.ts'))).toBe(
      true
    );
    expect(existsSync(join(process.cwd(), 'src/pages/openapi.json.ts'))).toBe(true);
    expect(existsSync(join(process.cwd(), 'public/.well-known/api-catalog'))).toBe(true);
    expect(existsSync(join(process.cwd(), 'public/.well-known/ai-catalog.json'))).toBe(true);
    expect(existsSync(join(process.cwd(), 'public/ia/server-card.json'))).toBe(true);
    expect(existsSync(join(process.cwd(), 'public/llms.txt'))).toBe(true);
    expect(existsSync(join(process.cwd(), 'scripts/generate-llms-full.mjs'))).toBe(true);
    expect(existsSync(join(process.cwd(), 'src/pages/es/conectar-asistente-ia.astro'))).toBe(true);
    expect(existsSync(join(process.cwd(), 'src/pages/en/connect-ai-assistant.astro'))).toBe(true);
    expect(leer('public', '.htaccess')).toContain(
      'RewriteRule ^\\.well-known/mcp(?:\\.json|/server-card\\.json)?$ /ia/server-card.json [L]'
    );
  });

  it('el pie enlaza la página de conexión en ES y EN', () => {
    const footer = leer('src', 'components', 'Footer.astro');
    expect(footer).toContain("path('/conectar-asistente-ia')");
    expect(footer).toContain('API y MCP para asistentes de IA');
    expect(footer).toContain('API & MCP for AI assistants');
    expect(CONECTAR_ASISTENTE_PATH.es).toBe('/es/conectar-asistente-ia/');
    expect(CONECTAR_ASISTENTE_PATH.en).toBe('/en/connect-ai-assistant/');
  });

  it('la página de conexión describe lo que un bot puede consultar y enlaza WhatsApp', () => {
    const page = leer('src', 'components', 'ConectarAsistentePage.astro');
    expect(page).toContain('IME_WHATSAPP_URL');
    expect(page).toContain('c.botsTexto');
    expect(page).toContain('c.whatsapp');
    expect(CONECTAR_ASISTENTE.es.botsTexto).toContain('catálogo');
    expect(CONECTAR_ASISTENTE.es.botsTexto).toContain('familias');
    expect(CONECTAR_ASISTENTE.es.botsTexto).toContain('cotización');
    expect(CONECTAR_ASISTENTE.en.botsTexto).toContain('catalog');
    expect(CONECTAR_ASISTENTE.en.whatsapp).toContain('+57 313 724 7353');
    expect(IME_WHATSAPP_URL).toBe('https://wa.me/573137247353');
  });

  it('el JSON-LD de la página usa WebAPI y TechArticle con publisher I-ME', () => {
    const json = buildConnectAssistantJsonLd({
      locale: 'es',
      title: CONECTAR_ASISTENTE.es.title,
      description: CONECTAR_ASISTENTE.es.description,
      pageUrl: 'https://i-me.com.co/es/conectar-asistente-ia/',
    });
    const graph = json['@graph'] as Array<Record<string, unknown>>;
    expect(graph.map(node => node['@type'])).toEqual(['TechArticle', 'WebAPI']);
    for (const node of graph) {
      expect(node.publisher).toEqual({ '@id': ORGANIZATION_ID });
    }
    expect(leer('src', 'components', 'ConectarAsistentePage.astro')).toContain(
      'buildConnectAssistantJsonLd'
    );
  });
});
