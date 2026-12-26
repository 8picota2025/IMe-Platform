import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import inventario from '../data/imagenes-variantes.json';
import { EQUIPOS_PORTADA } from '../data/home-recorrido';
import { rutaVarianteLocal } from './image';
import { avifParaAncho, srcsetVariantes } from './imagen-local';

describe('variantes AVIF de imágenes locales', () => {
  it('todo lo que anuncia el inventario existe en public', () => {
    // Un <source> que da 404 deja el hueco vacío: el navegador no vuelve a la original.
    const faltan = Object.entries(inventario).flatMap(([url, { anchos }]) =>
      [url, ...anchos.map(ancho => rutaVarianteLocal(url, ancho))].filter(
        ruta => !existsSync(`public${ruta}`)
      )
    );
    expect(faltan).toEqual([]);
  });

  it('los equipos de la portada tienen variantes', () => {
    const fotos = Object.keys(inventario).filter(url => url.startsWith('/assets/productos/seo/'));
    expect(fotos.length).toBeGreaterThanOrEqual(EQUIPOS_PORTADA.length);
  });

  it('nunca ofrece una variante más estrecha que el hueco si el original da más', () => {
    for (const [url, { original, anchos }] of Object.entries(inventario)) {
      const elegida = avifParaAncho(url, 960);
      if (!elegida) continue;
      const ancho = anchos.find(a => elegida === rutaVarianteLocal(url, a));
      expect(ancho).toBeGreaterThanOrEqual(Math.min(960, original));
    }
  });

  it('sin variantes se usa la original; las de Supabase, su transformación', () => {
    expect(srcsetVariantes('/assets/img-placeholder.svg')).toBeUndefined();
    expect(avifParaAncho('/assets/img-placeholder.svg', 400)).toBeUndefined();
    expect(
      avifParaAncho('https://x.supabase.co/storage/v1/object/public/productos/a.jpg', 400)
    ).toContain('width=400');
  });
});
