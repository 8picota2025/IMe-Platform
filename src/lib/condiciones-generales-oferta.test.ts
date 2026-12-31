import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import {
  CLAUSULAS_ES,
  PARRAFOS_CORREO_ES,
  htmlCondicionesGenerales,
  htmlCuerpoCorreoPresupuesto,
  htmlNotaCondiciones,
  htmlNotasDeEstaCotizacion,
  urlCondicionesGenerales,
  urlPoliticaDatos,
} from './condiciones-generales-oferta';

it('sustituye [enlace] por la URL pública y conserva el cuerpo (A)', () => {
  const html = htmlCuerpoCorreoPresupuesto('es');
  expect(html).toContain(PARRAFOS_CORREO_ES[0]);
  expect(html).toContain('descuento de hasta el 3 %');
  expect(html).toContain(`href="${urlCondicionesGenerales('es')}"`);
  expect(html).not.toContain('[enlace]');
  expect(html).not.toContain('<pre');
});

it('pinta las condiciones (B) en texto normal y enlaza la política publicada', () => {
  const html = htmlCondicionesGenerales('es');
  for (const clausula of CLAUSULAS_ES) {
    const visible = clausula.replace('política de tratamiento de datos', '');
    expect(html).toContain(visible.slice(0, 40));
  }
  expect(html).toContain('política de tratamiento de datos');
  expect(html).toContain(`href="${urlPoliticaDatos('es')}"`);
  expect(html).toContain('Gracias por su confianza.');
  expect(html).not.toContain('<pre');
  expect(html).toContain('font-family:Segoe UI,Helvetica,Arial,sans-serif');
});

it('deja las notas de la cotización en texto normal, encima del bloque general', () => {
  const notas = htmlNotasDeEstaCotizacion('Entrega:\nEntre 4 y 8 semanas.', 'es');
  expect(notas).toContain('De esta cotización');
  expect(notas).toContain('Entre 4 y 8 semanas.');
  expect(notas).toContain('<br>');
  expect(notas).not.toContain('<pre');
  expect(htmlNotasDeEstaCotizacion('   ', 'es')).toBe('');
});

it('la nota corta de seguimiento solo enlaza, no copia las cláusulas', () => {
  const nota = htmlNotaCondiciones('es');
  expect(nota).toContain(urlCondicionesGenerales('es'));
  expect(nota).not.toContain('1. Alcance.');
});

it('la plantilla de presupuesto ya no mete las condiciones en monoespaciado', () => {
  const fuente = readFileSync(
    new URL('../../supabase/functions/_shared/email.ts', import.meta.url),
    'utf8'
  );
  expect(fuente).not.toContain('<pre>{{condiciones}}</pre>');
  expect(fuente).toContain('{{condiciones_generales_html}}');
  expect(fuente).toContain('{{cuerpo_juridico}}');
  expect(fuente).toContain('{{condiciones_cotizacion_html}}');
  expect(fuente).toContain('Formalizar / pagar por transferencia');
});
