import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getLocalizedPath } from '../i18n/utils';
import {
  CLIENT_SERVER_VERSION,
  CLIENT_TOOLS,
  CLIENT_TOOLS_AUTH,
  CLIENTE_REGISTRY,
} from '../lib/mcp-cliente-core';
import { createClienteHttpHandler, type ClienteHttpOptions } from '../lib/mcp-cliente-http';
import { MCP_VERSIONS } from '../lib/mcp-comercio-rpc';
import {
  CONECTAR_ASISTENTE,
  CONECTAR_ASISTENTE_PATH,
  HERRAMIENTAS_PUBLICAS,
  MCP_PUBLICO_URL,
} from './conectar-asistente';

const leer = (...ruta: string[]) => readFileSync(join(process.cwd(), ...ruta), 'utf8');
const SITIO = 'https://i-me.com.co';
const tarjeta = JSON.parse(leer('public', 'ia', 'server-card.json'));
const catalogo = JSON.parse(leer('public', '.well-known', 'ai-catalog.json'));
const llms = leer('public', 'llms.txt');
const seccionMcp = llms.split('## API and MCP access for agents')[1]?.split('\n## ')[0] ?? '';

describe('anuncio público del MCP de clientes', () => {
  it('la página lista exactamente las herramientas del servidor y cuáles piden registro', () => {
    expect(HERRAMIENTAS_PUBLICAS.map(h => h.nombre).sort()).toEqual([...CLIENT_TOOLS].sort());
    for (const h of HERRAMIENTAS_PUBLICAS) {
      expect(h.registro, h.nombre).toBe(CLIENT_TOOLS_AUTH.has(h.nombre));
    }
  });

  it('el catálogo well-known apunta a una tarjeta que existe en public/', () => {
    expect(catalogo.specVersion).toBe('1.0');
    expect(catalogo.entries).toEqual([
      {
        identifier: 'urn:air:i-me.com.co:mcp:ime-cliente',
        type: 'application/mcp-server-card+json',
        url: `${SITIO}/ia/server-card.json`,
      },
    ]);
  });

  it('la tarjeta cumple los campos de la extensión y coincide con el servidor', () => {
    expect(tarjeta.$schema).toBe(
      'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json'
    );
    expect(tarjeta.name).toBe(`co.com.i-me/${CLIENTE_REGISTRY.serverInfo.name}`);
    expect(tarjeta.version).toBe(CLIENT_SERVER_VERSION);
    expect(tarjeta.description.length).toBeLessThanOrEqual(100);
    expect(tarjeta.websiteUrl).toBe(`${SITIO}${CONECTAR_ASISTENTE_PATH.en}`);
    expect(tarjeta.remotes).toHaveLength(1);
    expect(tarjeta.remotes[0].type).toBe('streamable-http');
    expect(tarjeta.remotes[0].url).toBe(MCP_PUBLICO_URL);
  });

  it('la ficha del registro oficial coincide con la tarjeta publicada', () => {
    const registro = JSON.parse(leer('ops', 'mcp-registry', 'server.json'));
    for (const campo of ['name', 'title', 'description', 'version', 'websiteUrl', 'icons']) {
      expect(registro[campo], campo).toEqual(tarjeta[campo]);
    }
    expect(registro.remotes).toEqual([{ type: 'streamable-http', url: MCP_PUBLICO_URL }]);
  });

  it('el archivo de verificación del registro solo contiene la clave pública', () => {
    expect(leer('public', '.well-known', 'mcp-registry-auth')).toMatch(
      /^v=MCPv1; k=ed25519; p=[A-Za-z0-9+/]{43}=\n$/
    );
  });

  it('el servidor acepta las versiones de protocolo anunciadas y ninguna otra conocida', async () => {
    const handler = createClienteHttpHandler({
      deps: {} as ClienteHttpOptions['deps'],
      consumeRateLimit: async () => true,
      auditStart: async () => 1,
      auditFinish: async () => undefined,
    });
    const aceptadas: string[] = [];
    for (const version of MCP_VERSIONS) {
      const respuesta = await handler(
        new Request(MCP_PUBLICO_URL, {
          method: 'POST',
          headers: {
            Accept: 'application/json, text/event-stream',
            'Content-Type': 'application/json',
            'MCP-Protocol-Version': version,
          },
          body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
        })
      );
      if (respuesta.status === 200) aceptadas.push(version);
    }
    expect(tarjeta.remotes[0].supportedProtocolVersions).toEqual(aceptadas);
  });

  it('llms.txt da la URL, las instrucciones y todas las herramientas', () => {
    expect(seccionMcp).toContain(MCP_PUBLICO_URL);
    expect(seccionMcp).toContain(`${SITIO}${CONECTAR_ASISTENTE_PATH.es}`);
    expect(seccionMcp).toContain(`${SITIO}${CONECTAR_ASISTENTE_PATH.en}`);
    expect(seccionMcp).toContain(`${SITIO}/.well-known/ai-catalog.json`);
    expect(seccionMcp).toContain(`${SITIO}/.well-known/mcp`);
    expect(seccionMcp).toContain(`${SITIO}/openapi.json`);
    const [abiertas = '', registradas = ''] = seccionMcp.split(
      'Tools that need prior registration'
    );
    for (const tool of CLIENT_TOOLS) {
      expect(CLIENT_TOOLS_AUTH.has(tool) ? registradas : abiertas).toContain(`\`${tool}\``);
    }
    expect(leer('scripts', 'generate-llms-full.mjs')).toContain(MCP_PUBLICO_URL);
  });

  it('ningún texto público anuncia el MCP de operadores', () => {
    const publico = [
      llms,
      JSON.stringify(tarjeta),
      JSON.stringify(catalogo),
      JSON.stringify(CONECTAR_ASISTENTE),
      leer('src', 'components', 'ConectarAsistentePage.astro'),
      leer('scripts', 'generate-llms-full.mjs'),
    ].join('\n');
    expect(publico).not.toContain('mcp-comercio');
  });

  it('las dos páginas son la traducción una de otra', () => {
    expect(getLocalizedPath(CONECTAR_ASISTENTE_PATH.es, 'en')).toBe(CONECTAR_ASISTENTE_PATH.en);
    expect(getLocalizedPath(CONECTAR_ASISTENTE_PATH.en, 'es')).toBe(CONECTAR_ASISTENTE_PATH.es);
    expect(CONECTAR_ASISTENTE.es.pasos).toHaveLength(CONECTAR_ASISTENTE.en.pasos.length);
    expect(CONECTAR_ASISTENTE.es.limites).toHaveLength(CONECTAR_ASISTENTE.en.limites.length);
  });

  it('.htaccess redirige /ia/ y deja pasar la tarjeta', () => {
    const htaccess = leer('public', '.htaccess');
    const regla = (destino: string) => {
      const linea = htaccess
        .split('\n')
        .find(l => l.startsWith('RewriteRule ') && l.includes(` ${destino} `));
      return new RegExp(linea?.split(' ')[1] ?? '(?!)');
    };
    const ia = regla(CONECTAR_ASISTENTE_PATH.es);
    for (const ruta of ['ia', 'ia/', 'ia/default.php']) expect(ruta).toMatch(ia);
    for (const ruta of ['ia/server-card.json', 'iamedica/', 'es/ia/']) expect(ruta).not.toMatch(ia);

    const alias = regla('/ia/server-card.json');
    for (const ruta of ['mcp', 'mcp.json', 'mcp/server-card.json'])
      expect(`.well-known/${ruta}`).toMatch(alias);
    for (const ruta of ['ai-catalog.json', 'indexnow-key.txt', 'mcp-registry-auth'])
      expect(`.well-known/${ruta}`).not.toMatch(alias);
    expect(htaccess).toContain('Header set Content-Type "application/mcp-server-card+json"');
    expect(htaccess).toContain('Header set Content-Type "application/ai-catalog+json"');
  });
});
