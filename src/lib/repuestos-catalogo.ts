/**
 * Catálogo de repuestos para la build. Si la tabla aún no existe (el seed corre
 * al fusionar a main), se usa el JSON del repositorio. Una fila inválida rompe
 * la build en lugar de publicar un texto no revisado.
 */
import {
  aplicarFilasCms,
  catalogoRepuestosLocal,
  type FilaCmsRepuesto,
  type RepuestoPublico,
} from '../data/repuestos-biomedicos';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

export type { RepuestoPublico };

const REQUIRE_LIVE_DATA = import.meta.env?.['REQUIRE_LIVE_DATA'] === 'true';

function tablaAusente(error: { code?: string; message?: string }): boolean {
  if (error.code === 'PGRST205' || error.code === '42P01') return true;
  return (
    /repuestos_biomedicos/.test(error.message ?? '') &&
    /does not exist|schema cache/i.test(error.message ?? '')
  );
}

let cache: Promise<RepuestoPublico[]> | null = null;

async function cargar(): Promise<RepuestoPublico[]> {
  const local = catalogoRepuestosLocal();
  if (!isSupabaseConfigured()) return local;
  const supabase = getSupabaseClient();
  if (!supabase) return local;
  const { data, error } = await supabase
    .from('repuestos_biomedicos')
    .select(
      'codigo, slug, marca, part_number, nombre, tipo, grupo, grupo_label, descripcion, equipo_compatible, title, meta_description, h1, imagen, imagen_ancho, imagen_alto, alt_imagen, familia_href, familia_label, ancla, orden, activo'
    )
    .eq('activo', true)
    .order('orden');
  if (error) {
    if (tablaAusente(error)) {
      console.warn('[repuestos] La tabla aún no existe: se usa el catálogo del repositorio.');
      return local;
    }
    if (REQUIRE_LIVE_DATA) {
      throw new Error(`[repuestos] Supabase falló: ${error.message}`);
    }
    console.error('[repuestos] Supabase falló, se usa el catálogo del repositorio:', error.message);
    return local;
  }
  const filas = (data ?? []) as FilaCmsRepuesto[];
  if (filas.length === 0) return local;
  return aplicarFilasCms(filas, local);
}

export function getRepuestosPublicados(): Promise<RepuestoPublico[]> {
  if (!cache) cache = cargar();
  return cache;
}
