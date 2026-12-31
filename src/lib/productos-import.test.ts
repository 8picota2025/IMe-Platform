import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  agruparPorColumnas,
  leerActivoExcel,
  leerBooleanoExcel,
  omitirNulosProducto,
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

  it('el aviso nombra la referencia real y a quién pedirlo', () => {
    const r = plan('ventas', [{ slug: 'otro', sku: 'SKU-A' }]);
    if (r.ok) throw new Error('debía rechazarse');
    expect(r.message).toContain('"monitor-a"');
    expect(r.message).toMatch(/pide a catálogo o administración/i);
    expect(r.message).not.toMatch(/otra referencia/i);
  });

  it.each(['excel_admin', 'quote_pdf', undefined])(
    'el origen declarado (%s) no cambia la regla',
    source => {
      expect(plan('ventas', [{ slug: 'monitor-a', atributos: { source } }]).ok).toBe(false);
    }
  );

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

  it('celdas vacías de stock/disponible/fulfillment no pisan el producto en vivo', () => {
    const r = plan('catalogo', [
      {
        slug: 'monitor-a',
        nombre_es: 'Monitor A',
        stock: null,
        gestionar_stock: null,
        stock_estado: null,
        disponible: null,
        disponible_actualizado_at: null,
        fulfillment_mode: null,
        tipo_comercial: null,
        precio: null,
        excluido_iva: null,
        moneda: null,
      },
    ]);
    expect(r).toEqual({
      ok: true,
      nuevas: [],
      actualizaciones: [{ slug: 'monitor-a', nombre_es: 'Monitor A', id: 'p1' }],
    });
  });

  it('valores explícitos de stock y disponible sí se actualizan', () => {
    const r = plan('catalogo', [
      {
        slug: 'monitor-a',
        stock: 0,
        gestionar_stock: true,
        disponible: false,
        fulfillment_mode: 'dropship',
      },
    ]);
    expect(r.ok && r.actualizaciones[0]).toEqual({
      slug: 'monitor-a',
      id: 'p1',
      stock: 0,
      gestionar_stock: true,
      disponible: false,
      fulfillment_mode: 'dropship',
    });
  });

  it.each([null, '', 'x'])('activo=%j no cambia la publicación al actualizar', activo => {
    const r = plan('admin', [{ slug: 'monitor-a', activo }]);
    expect(r.ok && r.actualizaciones[0]).toEqual({ slug: 'monitor-a', id: 'p1' });
  });

  it.each([undefined, null, '', 'x'])(
    'un producto nuevo con activo=%j nace en borrador',
    activo => {
      for (const rol of ['owner', 'admin', 'catalogo']) {
        const r = plan(rol, [{ slug: 'nuevo', activo }]);
        expect(r.ok && r.nuevas).toEqual([{ slug: 'nuevo', activo: false }]);
      }
    }
  );

  it('un id que no existe también es un producto nuevo', () => {
    const r = plan('admin', [{ id: 'zz', slug: 'nuevo' }]);
    expect(r.ok && r.nuevas).toEqual([{ id: 'zz', slug: 'nuevo', activo: false }]);
    const existente = plan('admin', [{ id: 'p1', slug: 'renombrado' }]);
    expect(existente.ok && existente.actualizaciones).toEqual([{ id: 'p1', slug: 'renombrado' }]);
  });

  it.each([true, false])('un producto nuevo respeta activo=%j', activo => {
    const r = plan('admin', [{ slug: 'nuevo', activo }]);
    expect(r.ok && r.nuevas[0]?.activo).toBe(activo);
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

  it('un Excel exportado con productos nacidos de una cotización se puede reimportar', () => {
    const atributos = { origen_ingesta: 'quote_pdf', source: 'excel_admin' };
    const filas = [{ slug: 'monitor-a', precio: 5, atributos }, { slug: 'nuevo' }];
    const r = plan('admin', filas);
    expect(r.ok && [r.actualizaciones.length, r.nuevas.length]).toEqual([1, 1]);
    expect(plan('ventas', filas).ok).toBe(false);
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

describe('leerActivoExcel', () => {
  it.each([true, 1, '1', 'TRUE', 'Sí', 'si', 'yes', 'y', 'x', ' true ', 'Verdadero'])(
    '%j publica',
    valor => {
      expect(leerActivoExcel(valor)).toEqual({ activo: true, reconocido: true });
    }
  );

  it.each([false, 0, '0', 'FALSE', 'No', 'n', 'falso'])('%j es borrador', valor => {
    expect(leerActivoExcel(valor)).toEqual({ activo: false, reconocido: true });
  });

  it.each([undefined, null, '', '  '])('%j queda sin indicar', valor => {
    expect(leerActivoExcel(valor)).toEqual({ activo: null, reconocido: true });
  });

  it.each(['quizás', 'pendiente', 2, {}])('%j no se reconoce y no decide nada', valor => {
    expect(leerActivoExcel(valor)).toEqual({ activo: null, reconocido: false });
  });

  it('el panel lee la columna activo con esta regla', () => {
    const panel = readFileSync(new URL('../admin/admin-app.ts', import.meta.url), 'utf8');
    expect(panel).toContain("leerActivoExcel(get('activo'))");
    expect(panel).not.toMatch(/boolValue\('activo'/);
  });
});

describe('leerBooleanoExcel / omitirNulosProducto', () => {
  it.each([true, '1', 'TRUE', 'sí', 'yes'])('%j es true', valor => {
    expect(leerBooleanoExcel(valor)).toEqual({ value: true, reconocido: true });
  });

  it.each([false, '0', 'FALSE', 'no'])('%j es false', valor => {
    expect(leerBooleanoExcel(valor)).toEqual({ value: false, reconocido: true });
  });

  it.each([undefined, null, '', '  '])('%j queda vacío', valor => {
    expect(leerBooleanoExcel(valor)).toEqual({ value: null, reconocido: true });
  });

  it('omitirNulosProducto quita comercios nulos y conserva explícitos', () => {
    expect(
      omitirNulosProducto({
        slug: 'x',
        stock: null,
        gestionar_stock: true,
        disponible: null,
        precio: 10,
        fulfillment_mode: null,
      })
    ).toEqual({ slug: 'x', gestionar_stock: true, precio: 10 });
  });

  it('el panel no rellena disponible/gestionar_stock con default al vaciar la celda', () => {
    const panel = readFileSync(new URL('../admin/admin-app.ts', import.meta.url), 'utf8');
    expect(panel).toContain("leerBooleanoExcel(get('gestionar_stock'))");
    expect(panel).toContain("leerBooleanoExcel(get('disponible'))");
    expect(panel).not.toMatch(/boolValue\('disponible',\s*true\)/);
    expect(panel).not.toMatch(/boolValue\('gestionar_stock'\)/);
    expect(panel).toContain('omitirNulosProducto');
  });
});
