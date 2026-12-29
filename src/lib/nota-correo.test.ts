import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  NOTA_CORREO_MAX,
  escapeHtmlNotaCorreo,
  htmlNotaCorreo,
  inyectarNotaCorreoHtml,
  normalizarNotaCorreo,
  textoNotaCorreo,
} from './nota-correo';

describe('normalizarNotaCorreo', () => {
  it('omite vacíos, recorta y limita la longitud', () => {
    expect(normalizarNotaCorreo(null)).toBeNull();
    expect(normalizarNotaCorreo('   ')).toBeNull();
    expect(normalizarNotaCorreo('  Hola  ')).toBe('Hola');
    expect(normalizarNotaCorreo('x'.repeat(NOTA_CORREO_MAX + 20))).toHaveLength(NOTA_CORREO_MAX);
  });
});

describe('htmlNotaCorreo', () => {
  it('no emite bloque cuando la nota está vacía u omitida', () => {
    expect(htmlNotaCorreo(undefined)).toBe('');
    expect(htmlNotaCorreo(null)).toBe('');
    expect(htmlNotaCorreo('')).toBe('');
    expect(htmlNotaCorreo('  \n  ')).toBe('');
  });

  it('escapa HTML y conserva saltos de línea', () => {
    const html = htmlNotaCorreo('Repuestos <pendientes> & "siguen"\ncon proveedores');
    expect(html).toContain(
      'Repuestos &lt;pendientes&gt; &amp; &quot;siguen&quot;<br>con proveedores'
    );
    expect(html).not.toContain('<pendientes>');
    expect(html.startsWith('<p ')).toBe(true);
  });
});

describe('textoNotaCorreo', () => {
  it('devuelve texto plano o cadena vacía', () => {
    expect(textoNotaCorreo('  Aviso  ')).toBe('Aviso');
    expect(textoNotaCorreo(null)).toBe('');
  });
});

describe('inyectarNotaCorreoHtml', () => {
  const nota = htmlNotaCorreo('Los repuestos irán en una cotización complementaria.');

  it('no altera el cuerpo si la nota está vacía', () => {
    const cuerpo = '<h2>Hola</h2><p>Detalle</p>';
    expect(inyectarNotaCorreoHtml('<h2>Hola</h2>', cuerpo, '')).toBe(cuerpo);
  });

  it('no duplica si la plantilla ya declara el placeholder', () => {
    const plantilla = '<h2>Hola</h2>{{nota_correo_html}}<p>Detalle</p>';
    const cuerpo = `<h2>Hola</h2>${nota}<p>Detalle</p>`;
    expect(inyectarNotaCorreoHtml(plantilla, cuerpo, nota)).toBe(cuerpo);
  });

  it('inserta el bloque tras el saludo si la plantilla no tiene el placeholder', () => {
    const plantilla = '<h2>Hola Ana</h2><p>Detalle</p>';
    const cuerpo = '<h2>Hola Ana</h2><p>Detalle</p>';
    expect(inyectarNotaCorreoHtml(plantilla, cuerpo, nota)).toBe(
      `<h2>Hola Ana</h2>${nota}<p>Detalle</p>`
    );
  });

  it('usa el primer párrafo cuando no hay h2', () => {
    const plantilla = '<p>Hola Ana,</p><p>Detalle</p>';
    const cuerpo = '<p>Hola Ana,</p><p>Detalle</p>';
    expect(inyectarNotaCorreoHtml(plantilla, cuerpo, nota)).toBe(
      `<p>Hola Ana,</p>${nota}<p>Detalle</p>`
    );
  });
});

describe('escapeHtmlNotaCorreo', () => {
  it('escapa los caracteres de marcado', () => {
    expect(escapeHtmlNotaCorreo(`<a href="x">&`)).toBe('&lt;a href=&quot;x&quot;&gt;&amp;');
  });
});

describe('enviar-cotizacion no filtra notas internas al correo', () => {
  const edge = readFileSync(
    new URL('../../supabase/functions/enviar-cotizacion/index.ts', import.meta.url),
    'utf8'
  );

  it('renderiza nota_correo escapada y no usa notas_internas en las variables del email', () => {
    expect(edge).toContain('htmlNotaCorreo(row.nota_correo)');
    expect(edge).toContain('nota_correo_html: htmlNotaCorreo(row.nota_correo)');
    const vars = edge.slice(
      edge.indexOf('const emailVars = {'),
      edge.indexOf('let envio = await enviarEmailPlantilla')
    );
    expect(vars).toContain('nota_correo_html');
    expect(vars).not.toContain('notas_internas');
  });
});
