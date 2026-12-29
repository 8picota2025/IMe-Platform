/**
 * Variantes AVIF de las imágenes de public/assets. Solo para el build: el inventario
 * no debe llegar al navegador.
 */
import inventario from '../data/imagenes-variantes.json';
import { getOptimizedImageUrl, isSupabaseStorageImage, rutaVarianteLocal } from './image';

interface Variantes {
  /** Ancho del original. */
  original: number;
  anchos: number[];
}

const VARIANTES = inventario as Record<string, Variantes>;

function variantes(source: string): Variantes | undefined {
  const encontradas = VARIANTES[source.split('?')[0] ?? source];
  return encontradas && encontradas.anchos.length > 0 ? encontradas : undefined;
}

/** `srcset` con todas las variantes, o undefined si la imagen no tiene. */
export function srcsetVariantes(source: string): string | undefined {
  return variantes(source)
    ?.anchos.map(ancho => `${rutaVarianteLocal(source, ancho)} ${ancho}w`)
    .join(', ');
}

/**
 * AVIF de una imagen para un hueco de `ancho` px, venga de Supabase o de public/assets.
 * undefined: no hay versión ligera y se usa la original.
 */
export function avifParaAncho(source: string, ancho: number, calidad = 76): string | undefined {
  if (isSupabaseStorageImage(source)) return getOptimizedImageUrl(source, ancho, 'avif', calidad);
  const local = variantes(source);
  // Más estrecha que el hueco solo vale si el original tampoco da más.
  const elegido = local?.anchos.find(w => w >= Math.min(ancho, local.original));
  return elegido ? rutaVarianteLocal(source, elegido) : undefined;
}

/** Foto principal de la ficha: la misma URL en la precarga del <head> y en la galería. */
export function avifFicha(source: string | null | undefined): string | undefined {
  return source ? avifParaAncho(source, 960, 80) : undefined;
}
