import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  findOverlayCalls,
  insertAfterMarker,
  pgOverlay,
  stripSqlComments,
  unsafeOverlayCalls,
} from './sql-overlay-safety';

const MIGRATIONS_DIR = join(process.cwd(), 'supabase/migrations');
const NOTA_CORREO_MIGRATION = '20261219163000_nota_correo_cotizacion.sql';
const SEARCH_PATH_FOLLOW_UP = '20261219183000_nota_correo_search_path.sql';
const PLACEHOLDER = '{{nota_correo_html}}';

const PLANTILLAS_H2 = {
  cotizacion_oferta_cliente:
    '<h2>Hola {{cliente_nombre}}</h2><p>Hemos preparado tu cotizacion. Revisa el detalle y formaliza el pedido cuando estes listo.</p>',
  cotizacion_oferta_cliente_en:
    '<h2>Hello {{cliente_nombre}}</h2><p>We prepared your quote. Review the details and formalize the order when ready.</p>',
} as const;

const PLANTILLA_PRESUPUESTO =
  '<p style="margin:0 0 14px;font-size:15px">Hola <strong>{{cliente_nombre}}</strong>,</p>\n  <p style="margin:0 0 18px;font-size:15px;line-height:1.5">Soy el asesor.</p>';

function leerMigracion(nombre: string): string {
  return readFileSync(join(MIGRATIONS_DIR, nombre), 'utf8');
}

function migracionesSql(): string[] {
  return readdirSync(MIGRATIONS_DIR)
    .filter(nombre => nombre.endsWith('.sql'))
    .sort();
}

describe('overlay PostgreSQL', () => {
  it('sin FOR reemplaza tantos caracteres como mide el texto insertado', () => {
    const html = PLANTILLAS_H2.cotizacion_oferta_cliente;
    const from = html.indexOf('</h2>') + 5 + 1;
    const roto = pgOverlay(html, PLACEHOLDER, from);
    expect(PLACEHOLDER).toHaveLength(20);
    expect(roto).toContain(PLACEHOLDER);
    expect(roto).not.toContain('<p>Hemos preparado tu');
    expect(roto.length).toBe(html.length);
  });

  it('con FOR 0 inserta y conserva el HTML posterior', () => {
    const html = PLANTILLAS_H2.cotizacion_oferta_cliente;
    const insertado = insertAfterMarker(html, '</h2>', PLACEHOLDER);
    expect(insertado).toBe(
      `<h2>Hola {{cliente_nombre}}</h2>${PLACEHOLDER}<p>Hemos preparado tu cotizacion. Revisa el detalle y formaliza el pedido cuando estes listo.</p>`
    );
    expect(insertado.length).toBe(html.length + PLACEHOLDER.length);
  });
});

describe('detector de overlay inseguro', () => {
  it('ignora overlay dentro de comentarios y strings', () => {
    const sql = `
      -- overlay(html placing 'x' from 1)
      /* overlay(html placing 'x' from 1) */
      SELECT 'overlay(html placing x from 1)';
    `;
    expect(findOverlayCalls(sql)).toEqual([]);
    expect(stripSqlComments(sql)).toContain("SELECT 'overlay(html placing x from 1)'");
    expect(stripSqlComments(sql)).not.toMatch(/-- overlay/);
  });

  it('marca overlay SQL sin FOR y acepta FOR 0 aunque haya position()', () => {
    const inseguro = `
      UPDATE public.email_templates
      SET html = overlay(
        html
        PLACING '{{nota_correo_html}}'
        FROM position('</h2>' IN html) + 5
      );
    `;
    const seguro = inseguro.replace(
      "FROM position('</h2>' IN html) + 5",
      "FROM position('</h2>' IN html) + 5\n  FOR 0"
    );
    expect(unsafeOverlayCalls(inseguro)).toHaveLength(1);
    expect(unsafeOverlayCalls(seguro)).toHaveLength(0);
    expect(findOverlayCalls(seguro)[0]?.hasForClause).toBe(true);
  });

  it('marca overlay() de 3 argumentos y acepta el de 4', () => {
    expect(unsafeOverlayCalls("SELECT overlay('Txxxxas', 'hom', 2);")).toHaveLength(1);
    expect(unsafeOverlayCalls("SELECT overlay('Txxxxas', 'hom', 2, 4);")).toHaveLength(0);
  });
});

describe('migraciones SQL', () => {
  it('ninguna migración usa overlay() sin FOR', () => {
    const hallazgos: string[] = [];
    for (const nombre of migracionesSql()) {
      const unsafe = unsafeOverlayCalls(leerMigracion(nombre));
      for (const call of unsafe) hallazgos.push(`${nombre}: ${call.snippet}`);
    }
    expect(hallazgos).toEqual([]);
  });

  it('las migraciones que tocan email_templates no recortan el HTML al insertar', () => {
    for (const nombre of migracionesSql()) {
      const sql = stripSqlComments(leerMigracion(nombre));
      if (!/email_templates/i.test(sql) || !/\boverlay\s*\(/i.test(sql)) continue;
      const calls = findOverlayCalls(sql);
      expect(calls.length, nombre).toBeGreaterThan(0);
      for (const call of calls) {
        expect(call.hasForClause, `${nombre}: ${call.snippet}`).toBe(true);
        if (call.form === 'sql') {
          expect(call.snippet, nombre).toMatch(/\bfor\s+0\b/i);
        }
      }
    }
  });
});

describe('migración nota_correo', () => {
  const sql = leerMigracion(NOTA_CORREO_MIGRATION);
  const followUp = leerMigracion(SEARCH_PATH_FOLLOW_UP);

  it('inserta el placeholder con FOR 0 en las plantillas de oferta y presupuesto', () => {
    const calls = findOverlayCalls(sql);
    expect(calls).toHaveLength(2);
    expect(calls.every(call => call.hasForClause && /\bfor\s+0\b/i.test(call.snippet))).toBe(true);
    expect(sql).toContain("'cotizacion_oferta_cliente'");
    expect(sql).toContain("'cotizacion_oferta_cliente_en'");
    expect(sql).toContain("'presupuesto'");
    expect(sql).toContain(PLACEHOLDER);
  });

  it('conserva SET search_path al recrear el trigger de envío', () => {
    expect(sql).toMatch(
      /CREATE OR REPLACE FUNCTION public\.tg_bloquear_envio_sin_aprobacion\(\)[\s\S]*SET search_path = public, pg_temp/
    );
    expect(followUp).toContain('ALTER FUNCTION public.tg_bloquear_envio_sin_aprobacion()');
    expect(followUp).toContain('SET search_path = public, pg_temp');
    expect(followUp).not.toMatch(/\bUPDATE\b[\s\S]*email_templates/i);
  });

  it('la inserción prevista no borra caracteres de las plantillas de correo', () => {
    for (const html of Object.values(PLANTILLAS_H2)) {
      const insertado = insertAfterMarker(html, '</h2>', PLACEHOLDER);
      expect(insertado.startsWith(html.slice(0, html.indexOf('</h2>') + 5) + PLACEHOLDER)).toBe(
        true
      );
      expect(insertado.endsWith(html.slice(html.indexOf('</h2>') + 5))).toBe(true);
      expect(insertado.replace(PLACEHOLDER, '')).toBe(html);
    }

    const presupuesto = insertAfterMarker(PLANTILLA_PRESUPUESTO, '</p>', PLACEHOLDER);
    expect(presupuesto.replace(PLACEHOLDER, '')).toBe(PLANTILLA_PRESUPUESTO);
    expect(presupuesto).toContain(`</p>${PLACEHOLDER}\n  <p style=`);
  });

  it('schema.sql deja el placeholder después del saludo sin recortar el párrafo siguiente', () => {
    const schema = readFileSync(join(process.cwd(), 'supabase/schema.sql'), 'utf8');
    expect(schema).toContain(
      `</h2>{{cuerpo_juridico}}${PLACEHOLDER}<p><strong>Referencia:</strong>`
    );
    expect(schema).toContain(
      `</h2>{{cuerpo_juridico}}${PLACEHOLDER}<p><strong>Reference:</strong>`
    );
  });
});
