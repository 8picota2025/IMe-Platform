import { describe, expect, it } from 'vitest';
import {
  agruparPorColumnas,
  planificarImportacionProductos,
  puedeEditarCatalogo,
} from './productos-import';

const EXISTENTE = { id: 'p1', slug: 'monitor-a', sku: 'SKU-A' };
const plan = (rol: string, filas: Record<string, unknown>[], existentes = [EXISTENTE]) =>
  planificarImportacionProductos({ filas, existentes, rol });

describe('puedeEditarCatalogo', () => {
  it.each(['owner', 'admin', 'catalogo'])('%s edita', rol =>
    expect(puedeEditarCatalogo(rol)).toBe(true)
  );
  it.each(['ventas', 'operaciones', ''])('"%s" no edita', rol =>
    expect(puedeEditarCatalogo(rol)).toBe(false)
  );
});

describe('ventas', () => {
  it('crea productos nuevos, siempre como borrador', () => {
    const r = plan('ventas', [{ slug: 'nuevo', precio: 10, activo: true }]);
    expect(r).toEqual({
      ok: true,
      nuevas: [{ slug: 'nuevo', precio: 10, activo: false }],
      actualizaciones: [],
    });
  });

  it.each([
    ['slug', { slug: 'monitor-a', precio: 1 }],
    ['slug con espacios', { slug: ' monitor-a ', precio: 1 }],
    ['sku', { slug: 'otro', sku: 'SKU-A', precio: 1 }],
    ['id', { id: 'p1', slug: 'otro', precio: 1 }],
    ['id desconocido', { id: 'zz', slug: 'otro', precio: 1 }],
  ])('no puede tocar un producto existente por %s', (_caso, fila) => {
    const r = plan('ventas', [fila]);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('FORBIDDEN');
  });

  it('rechaza el archivo completo si una fila ya existe', () => {
    expect(plan('ventas', [{ slug: 'nuevo' }, { slug: 'monitor-a' }]).ok).toBe(false);
  });
});

describe('roles de catálogo', () => {
  it('actualiza por sku o slug conservando lo que la fila no trae', () => {
    const r = plan('catalogo', [{ slug: 'monitor-a', precio: 5 }]);
    expect(r).toEqual({
      ok: true,
      nuevas: [],
      actualizaciones: [{ slug: 'monitor-a', precio: 5, id: 'p1' }],
    });
  });

  it.each([null, '', 'x'])('activo=%j no cambia la publicación al actualizar', activo => {
    const r = plan('admin', [{ slug: 'monitor-a', activo }]);
    expect(r.ok && r.actualizaciones[0]).toEqual({ slug: 'monitor-a', id: 'p1' });
  });

  it('respeta un activo=false explícito', () => {
    const r = plan('admin', [{ slug: 'monitor-a', activo: false }]);
    expect(r.ok && r.actualizaciones[0]?.activo).toBe(false);
  });

  it('la ficha importada desde una cotización sólo crea, también para admin', () => {
    const atributos = { origen_ingesta: 'quote_pdf' };
    const choque = plan('admin', [{ slug: 'monitor-a', activo: false, atributos }]);
    expect(choque.ok).toBe(false);
    if (!choque.ok) expect(choque.code).toBe('CONFLICT');
    expect(plan('admin', [{ slug: 'nuevo', activo: false, atributos }]).ok).toBe(true);
  });

  it('detecta sku y slug de productos distintos', () => {
    const r = plan(
      'admin',
      [{ slug: 'monitor-b', sku: 'SKU-A' }],
      [EXISTENTE, { id: 'p2', slug: 'monitor-b', sku: 'SKU-B' }]
    );
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('CONFLICT');
  });
});

describe('agruparPorColumnas', () => {
  it('no mezcla filas con columnas distintas', () => {
    expect(agruparPorColumnas([{ a: 1, b: 2 }, { a: 3 }, { b: 4, a: 5 }])).toEqual([
      [
        { a: 1, b: 2 },
        { b: 4, a: 5 },
      ],
      [{ a: 3 }],
    ]);
  });
});
