import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Guardas de los .astro públicos: un script nuevo que enlace el DOM una sola vez
 * vuelve a romper la página al salir y volver (ClientRouter), sin error visible.
 */
const archivos = ['src/pages', 'src/components', 'src/layouts'].flatMap(raiz =>
  readdirSync(raiz, { recursive: true, encoding: 'utf8' })
    .filter(nombre => nombre.endsWith('.astro'))
    .map(nombre => join(raiz, nombre))
);

/** Cuántos scripts de cada archivo no se repiten por página, con el motivo comprobado. */
const EXENTOS = new Map([
  ['src/components/ProductoCard.astro', 1], // delegado en document
  ['src/components/Footer.astro', 1], // delegado en document
  ['src/components/PWABanner.astro', 1], // pendiente: solo detecta el clic en el logo de la primera página
  ['src/pages/pagoswompi.astro', 1], // herramienta interna, sin navegación de vuelta
  // Hojas diferidas: delegado en document. Tema guardado: se pierde al navegar, pero el modo
  // oscuro tiene problemas de contraste; repetirlo va en un trabajo aparte.
  ['src/components/BaseHead.astro', 2],
]);

/**
 * Astro ejecuta cada script una vez por documento, también los `is:inline` y
 * `define:vars`. Vale cualquier etiqueta ejecutable (no JSON-LD ni plantillas).
 */
function scriptsSinReinicio(fuente: string): string[] {
  return [...fuente.matchAll(/<script\b([^>]*?)(?:\/>|>([\s\S]*?)<\/script>)/g)]
    .filter(([, atributos = '']) => {
      const tipo = atributos.match(/\btype=["']([^"']+)["']/)?.[1];
      return !tipo || tipo === 'module' || tipo === 'text/javascript';
    })
    .filter(
      ([, atributos = '', cuerpo = '']) =>
        !atributos.includes('data-astro-rerun') && !/enCadaPagina[<(]|astro:page-load/.test(cuerpo)
    )
    .map(([etiqueta]) => etiqueta);
}

describe('scripts de páginas con ClientRouter', () => {
  it('detecta cualquier etiqueta ejecutable, no solo <script> a secas', () => {
    const cuerpo = "document.querySelector('form')";
    for (const atributos of [
      '',
      ' is:inline',
      ' define:vars={{ a }}',
      ' type="module"',
      ' data-x',
    ]) {
      expect(scriptsSinReinicio(`<script${atributos}>${cuerpo}</script>`)).toHaveLength(1);
    }
    const jsonLd = '<script is:inline type="application/ld+json" set:html={datos} />';
    expect(scriptsSinReinicio(jsonLd)).toEqual([]);
    expect(scriptsSinReinicio(`${jsonLd}<script is:inline>${cuerpo}</script>`)).toHaveLength(1);
    expect(scriptsSinReinicio(`<script is:inline data-astro-rerun>${cuerpo}</script>`)).toEqual([]);
  });

  it('se inicializan en cada astro:page-load', () => {
    const sinReinicio = archivos.filter(archivo => {
      const fuente = readFileSync(archivo, 'utf8');
      const esDocumentoPropio = fuente.includes('<html') && !fuente.includes('<ClientRouter'); // admin, comercial…: sin ClientRouter
      return !esDocumentoPropio && scriptsSinReinicio(fuente).length > (EXENTOS.get(archivo) ?? 0);
    });
    expect(sinReinicio).toEqual([]);
  });

  it('las páginas de pago comprueban que el cliente sigue ahí antes de redirigir', () => {
    const paginas = archivos.filter(a => /formaliz(ar|e)\.astro$/.test(a));
    expect(paginas).toHaveLength(2);
    for (const pagina of paginas) {
      const redirecciones = [
        ...readFileSync(pagina, 'utf8').matchAll(
          /(.*\n)\s*(?:window\.)?location\.(?:assign|replace)\(/g
        ),
      ];
      expect(redirecciones.length).toBeGreaterThan(0);
      for (const [, anterior] of redirecciones)
        expect(anterior).toContain('if (haSalido()) return;');
    }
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
