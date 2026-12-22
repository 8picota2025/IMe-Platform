import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Guardas de los .astro públicos: un script nuevo que enlace el DOM una sola vez
 * vuelve a romper la página al salir y volver (ClientRouter), sin error visible.
 */
const archivos = ['src/pages', 'src/components'].flatMap(raiz =>
  readdirSync(raiz, { recursive: true, encoding: 'utf8' })
    .filter(nombre => nombre.endsWith('.astro'))
    .map(nombre => join(raiz, nombre))
);

/** Sin reinicio por página, cada uno por un motivo comprobado. */
const EXENTOS = new Set([
  'src/components/ProductoCard.astro', // delegado en document
  'src/components/Footer.astro', // delegado en document
  'src/components/PWABanner.astro', // pendiente: solo detecta el clic en el logo de la primera página
  'src/pages/pagoswompi.astro', // herramienta interna, sin navegación de vuelta
]);

/** Astro tampoco repite los `is:inline` ya ejecutados: cuentan si buscan elementos. */
function enlazaElDom(fuente: string): boolean {
  return [...fuente.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].some(
    ([, atributos = '', cuerpo = '']) =>
      atributos.trim() === '' ||
      (atributos.includes('is:inline') && /querySelector|getElementById/.test(cuerpo))
  );
}

describe('scripts de páginas con ClientRouter', () => {
  it('se inicializan en cada astro:page-load', () => {
    const sinReinicio = archivos.filter(archivo => {
      const fuente = readFileSync(archivo, 'utf8');
      const esDocumentoPropio = fuente.includes('<html'); // admin, comercial…: sin ClientRouter
      return (
        enlazaElDom(fuente) &&
        !esDocumentoPropio &&
        !EXENTOS.has(archivo) &&
        !/enCadaPagina[<(]|astro:page-load/.test(fuente)
      );
    });
    expect(sinReinicio).toEqual([]);
  });

  it('los formularios con datos personales usan post: sin JS nada acaba en la URL', () => {
    const enUrl = archivos.flatMap(archivo =>
      [...readFileSync(archivo, 'utf8').matchAll(/<form\b([\s\S]*?)<\/form>/g)]
        .filter(([form]) => /type="email"|name="(?:email|telefono|nombre)"|<PhoneField/.test(form))
        .filter(([form]) => !form.includes('method="post"'))
        .map(() => archivo)
    );
    expect(enUrl).toEqual([]);
  });
});
