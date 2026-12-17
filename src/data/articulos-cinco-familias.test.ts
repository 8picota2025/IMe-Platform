import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseBorrador } from '../lib/conocimiento-clusters';
import { snippetConocimiento } from './conocimiento-snippets';

const SLUGS = [
  'robot-recepcion-o-entrega-que-revisar',
  'sala-rayos-x-licencia-colombia',
  'cama-manual-electrica-o-uci',
  'dimensionar-autoclave-central-esterilizacion',
  'monitor-signos-vitales-por-servicio',
] as const;

const CLICHE =
  /en el dinámico|en conclusión|solución integral|de vanguardia|revolucionario|optimizar al máximo|en el mundo actual|descubre|sumérgete|es importante destacar|telepresencia/i;

describe('artículos de las 5 familias', () => {
  it('publica uno por familia, con snippet, sin cliché y sin precio de la KPC-BD02', () => {
    for (const slug of SLUGS) {
      const raw = readFileSync(
        new URL(`./conocimiento-borradores/${slug}.md`, import.meta.url),
        'utf8'
      );
      const articulo = parseBorrador(raw);
      expect(articulo?.publicado, slug).toBe(true);
      expect(articulo?.cuerpo_en.length, slug).toBeGreaterThan(200);
      expect(articulo?.fecha, slug).toBe('2026-12-17');
      const blob = `${articulo?.cuerpo_es}\n${articulo?.cuerpo_en}`;
      expect(blob, slug).not.toMatch(CLICHE);
      expect(blob, slug).not.toMatch(/4\.211\.214|4211214|\$\s*4/);
      expect(blob, slug).toContain('+57 313 724 7353');
      for (const locale of ['es', 'en'] as const) {
        const snippet = snippetConocimiento(slug, locale);
        expect(snippet?.title.length, `${slug} ${locale}`).toBeLessThanOrEqual(60);
        expect(snippet?.description.length, `${slug} ${locale}`).toBeLessThanOrEqual(155);
      }
    }
  });
});
