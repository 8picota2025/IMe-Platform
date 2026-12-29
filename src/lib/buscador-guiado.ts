/**
 * Búsqueda del buscador guiado del catálogo.
 * Trabaja sobre el índice ya publicado (nombre, categoría, marca, SKU).
 * No inventa sugerencias: cada consulta propuesta tiene que coincidir
 * con al menos un equipo real y ser más específica que la consulta actual.
 */
import type { Locale } from '../i18n/utils';
import type { CatalogoIndexItem } from './catalogo';
import { normalizarTexto } from './normalizar-texto';

export interface FragmentoTexto {
  texto: string;
  marca: boolean;
}

export interface CategoriaSugerida {
  slug: string;
  nombre: string;
  total: number;
}

export interface ResultadoBuscador {
  consulta: string;
  total: number;
  productos: CatalogoIndexItem[];
  categorias: CategoriaSugerida[];
  usos: string[];
}

const LIMITE_PRODUCTOS = 4;
const LIMITE_CATEGORIAS = 4;
const LIMITE_USOS = 3;

/**
 * Contextos de uso que el catálogo ya nombra. Solo se proponen si aparecen
 * escritos en un equipo que coincide con la consulta.
 */
const USOS_CONOCIDOS = [
  'uci',
  'signos vitales',
  'fetal',
  'quirofano',
  'transporte',
  'neonatal',
  'esterilizacion',
  'imagen',
  'radiologia',
  'ultrasonido',
  'cirugia',
  'anestesia',
  'cardiologia',
  'hospitalario',
  'multiparametrico',
  'ambulancia',
  'laboratorio',
  'repuesto',
  'robot',
  'infusion',
  'ventilacion',
];

export function tokenizar(texto: string): string[] {
  return normalizarTexto(texto)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .split(' ')
    .filter(Boolean);
}

export function tokensConsulta(query: string): string[] {
  return tokenizar(query).filter(token => token.length >= 2);
}

export function textoBuscable(item: CatalogoIndexItem): string {
  return [
    item.nombre,
    item.descripcion_corta,
    item.familia.nombre,
    item.tipo?.nombre ?? '',
    item.sku ?? '',
    item.marca ?? '',
    item.texto_busqueda,
  ].join(' ');
}

export function coincideConsulta(item: CatalogoIndexItem, query: string): boolean {
  const tokens = tokensConsulta(query);
  if (tokens.length === 0) return false;
  const blob = tokenizar(textoBuscable(item)).join(' ');
  return tokens.every(token => blob.includes(token));
}

function puntaje(item: CatalogoIndexItem, query: string): number {
  const compacta = tokensConsulta(query).join('');
  const frase = tokensConsulta(query).join(' ');
  const nombre = tokenizar(item.nombre).join(' ');
  const sku = tokenizar(item.sku ?? '').join('');
  const marca = tokenizar(item.marca ?? '').join(' ');
  const familia = tokenizar(item.familia.nombre).join(' ');
  let score = 0;
  if (sku && compacta && (sku === compacta || sku.includes(compacta))) score += 2000;
  if (frase && nombre.startsWith(frase)) score += 1200;
  else if (frase && nombre.includes(frase)) score += 800;
  if (frase && marca.includes(frase)) score += 500;
  if (frase && familia.includes(frase)) score += 300;
  if (item.destacado) score += 20;
  return score;
}

function armarUso(consulta: string, contexto: string, locale: Locale): string {
  const base = consulta.trim().replace(/\s+/g, ' ');
  const palabras = contexto.split(' ').filter(Boolean);
  if (locale === 'es' && palabras.length >= 2) return `${base} de ${contexto}`;
  return `${base} ${contexto}`;
}

function sugerirUsos(
  items: readonly CatalogoIndexItem[],
  coincidencias: readonly CatalogoIndexItem[],
  query: string,
  locale: Locale
): string[] {
  const consulta = tokensConsulta(query);
  if (consulta.length === 0 || coincidencias.length === 0) return [];
  const marcas = new Set(items.flatMap(item => tokenizar(item.marca ?? '')));
  const pesos = new Map<string, number>();

  const sumar = (frase: string | null, peso: number): void => {
    if (!frase) return;
    const limpia = frase
      .split(' ')
      .filter(token => !marcas.has(token))
      .join(' ')
      .trim();
    if (!limpia) return;
    pesos.set(limpia, (pesos.get(limpia) ?? 0) + peso);
  };

  for (const item of coincidencias) {
    const nombre = tokenizar(item.nombre).join(' ');
    const descripcion = tokenizar(item.descripcion_corta).join(' ');
    const familia = tokenizar([item.familia.nombre, item.tipo?.nombre ?? ''].join(' ')).join(' ');
    for (const frase of USOS_CONOCIDOS) {
      if (consulta.some(token => frase.includes(token) || token.includes(frase))) continue;
      if (nombre.includes(frase)) sumar(frase, 6);
      else if (descripcion.includes(frase)) sumar(frase, 5);
      else if (familia.includes(frase)) sumar(frase, 2);
    }
  }

  const candidatos = [...pesos.entries()]
    .map(([contexto, peso]) => {
      const sugerencia = armarUso(query, contexto, locale);
      const hits = items.filter(item => coincideConsulta(item, sugerencia)).length;
      return { contexto, peso, sugerencia, hits };
    })
    .filter(candidato => {
      if (tokensConsulta(candidato.sugerencia).join(' ') === consulta.join(' ')) return false;
      if (candidato.hits === 0 || candidato.hits >= coincidencias.length) return false;
      const generica =
        candidato.contexto.split(' ').length === 1 && candidato.hits > coincidencias.length / 2;
      return !generica;
    })
    .sort((a, b) => b.peso - a.peso || a.hits - b.hits || a.contexto.localeCompare(b.contexto));

  const usos: string[] = [];
  const contextos: string[] = [];
  for (const candidato of candidatos) {
    const repetido = contextos.some(
      previo => previo.includes(candidato.contexto) || candidato.contexto.includes(previo)
    );
    if (repetido) continue;
    contextos.push(candidato.contexto);
    usos.push(candidato.sugerencia);
    if (usos.length === LIMITE_USOS) break;
  }
  return usos;
}

/**
 * Parte el texto original marcando el término buscado, sin depender de que
 * tildes o eñes ocupen el mismo número de caracteres.
 */
export function partesResaltadas(texto: string, query: string): FragmentoTexto[] {
  const tokens = [...tokensConsulta(query)].sort((a, b) => b.length - a.length);
  if (!texto || tokens.length === 0) return [{ texto, marca: false }];

  const mapa: number[] = [];
  let folded = '';
  for (let i = 0; i < texto.length; i += 1) {
    const piece = normalizarTexto(texto[i] ?? '').replace(/[^\p{L}\p{N}]+/gu, '');
    if (!piece) continue;
    for (const char of piece) {
      folded += char;
      mapa.push(i);
    }
  }

  const marks = new Array<boolean>(texto.length).fill(false);
  const ocupado = new Array<boolean>(folded.length).fill(false);
  for (const token of tokens) {
    let from = 0;
    while (from < folded.length) {
      const idx = folded.indexOf(token, from);
      if (idx === -1) break;
      const end = idx + token.length;
      const libre = !ocupado.slice(idx, end).some(Boolean);
      if (libre) {
        for (let k = idx; k < end; k += 1) {
          ocupado[k] = true;
          const origen = mapa[k];
          if (origen !== undefined) marks[origen] = true;
        }
      }
      from = idx + Math.max(1, token.length);
    }
  }

  const partes: FragmentoTexto[] = [];
  let buf = '';
  let modo: boolean | null = null;
  for (let i = 0; i < texto.length; i += 1) {
    const marca = marks[i] ?? false;
    if (modo === null) modo = marca;
    if (marca !== modo) {
      partes.push({ texto: buf, marca: modo });
      buf = '';
      modo = marca;
    }
    buf += texto[i];
  }
  if (buf) partes.push({ texto: buf, marca: modo ?? false });
  return partes.length > 0 ? partes : [{ texto, marca: false }];
}

export function buscarGuiado(
  items: readonly CatalogoIndexItem[],
  query: string,
  locale: Locale
): ResultadoBuscador {
  const consulta = query.trim();
  if (tokensConsulta(consulta).length === 0) {
    return { consulta, total: 0, productos: [], categorias: [], usos: [] };
  }

  const coincidencias = items.filter(item => coincideConsulta(item, consulta));
  const productos = [...coincidencias].sort((a, b) => {
    const delta = puntaje(b, consulta) - puntaje(a, consulta);
    if (delta !== 0) return delta;
    return a.nombre.localeCompare(b.nombre, locale);
  });

  const porFamilia = new Map<string, CategoriaSugerida>();
  for (const item of coincidencias) {
    const actual = porFamilia.get(item.familia.slug);
    if (actual) actual.total += 1;
    else {
      porFamilia.set(item.familia.slug, {
        slug: item.familia.slug,
        nombre: item.familia.nombre,
        total: 1,
      });
    }
  }
  const categorias = [...porFamilia.values()]
    .sort((a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre, locale))
    .slice(0, LIMITE_CATEGORIAS);

  return {
    consulta,
    total: coincidencias.length,
    productos: productos.slice(0, LIMITE_PRODUCTOS),
    categorias,
    usos: sugerirUsos(items, coincidencias, consulta, locale),
  };
}
