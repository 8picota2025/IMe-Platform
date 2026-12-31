import { describe, expect, it } from 'vitest';
import {
  catalogStatePath,
  collectTiposFromCards,
  matchesBase,
  matchesSearchText,
  parseStateFromUrl,
  serializeState,
} from './catalogo-cliente';
import { paginateCatalogItems } from './catalogo';

describe('paginateCatalogItems', () => {
  const items = Array.from({ length: 97 }, (_, index) => index + 1);

  it('conserva orden y corta 48 elementos por página', () => {
    expect(paginateCatalogItems(items, 1).items).toEqual(items.slice(0, 48));
    expect(paginateCatalogItems(items, 2).items).toEqual(items.slice(48, 96));
    expect(paginateCatalogItems(items, 3)).toMatchObject({ items: [97], pageCount: 3, total: 97 });
  });

  it('normaliza páginas no válidas y no crea contenido fuera de rango', () => {
    expect(paginateCatalogItems(items, 0).page).toBe(1);
    expect(paginateCatalogItems(items, 4).items).toEqual([]);
    expect(paginateCatalogItems([], 1)).toMatchObject({ items: [], pageCount: 1, total: 0 });
  });
});

function card(attrs: Record<string, string>): HTMLElement {
  return { dataset: { ...attrs } } as unknown as HTMLElement;
}

describe('catalogStatePath', () => {
  it('baja de /pagina/N/ al catálogo cuando hay filtro', () => {
    expect(catalogStatePath('/en/catalog/pagina/11/', 'familia=otras-especialidades')).toBe(
      '/en/catalog/'
    );
    expect(catalogStatePath('/es/catalogo/pagina/3', '?cat=monitores&tipo=oximetros')).toBe(
      '/es/catalogo/'
    );
  });

  it('conserva la página estática cuando no hay filtro', () => {
    expect(catalogStatePath('/en/catalog/pagina/11/', '')).toBe('/en/catalog/pagina/11/');
    expect(catalogStatePath('/es/catalogo/pagina/2/', 'todos=1')).toBe('/es/catalogo/pagina/2/');
  });
});

describe('catalogo-cliente tipo URL state', () => {
  it('parsea familia, cat alias y tipo desde la query', () => {
    expect(parseStateFromUrl('?familia=monitores&tipo=oximetros-de-pulso')).toMatchObject({
      familia: 'monitores',
      tipo: 'oximetros-de-pulso',
    });
    expect(parseStateFromUrl('?cat=radiologia')).toMatchObject({
      familia: 'radiologia',
      tipo: '',
    });
  });

  it('serializa tipo solo cuando está presente', () => {
    const qs = serializeState({
      familia: 'sala-cirugia',
      tipo: 'mesas-quirurgicas',
      q: '',
      comercial: new Set(),
      destacado: false,
      nuevo: false,
      disponible: '',
      modalidades: new Set(),
      facetas: new Map(),
      pagina: 1,
      todos: false,
      orden: 'relevancia',
    });
    expect(qs).toBe('tipo=mesas-quirurgicas');
    expect(qs).not.toContain('familia=');
    expect(qs).not.toContain('cat=');
  });

  it('serializa la consulta para que la URL de resultados lleve ?q=', () => {
    const qs = serializeState({
      familia: '',
      tipo: '',
      q: 'monitor',
      comercial: new Set(),
      destacado: false,
      nuevo: false,
      disponible: '',
      modalidades: new Set(),
      facetas: new Map(),
      pagina: 1,
      todos: false,
      orden: 'relevancia',
    });
    expect(qs).toBe('q=monitor');
    expect(parseStateFromUrl('?q=monitor').q).toBe('monitor');
  });
});

describe('matchesBase tipo filter', () => {
  const base = {
    familia: 'monitores',
    tipo: '',
    q: '',
    comercial: new Set<string>(),
    destacado: false,
    nuevo: false,
    disponible: '',
    modalidades: new Set<string>(),
    facetas: new Map(),
    pagina: 1,
    todos: false,
    orden: 'relevancia',
  };

  it('filtra por slug de tipo', () => {
    const a = card({
      familias: 'monitores',
      tipo: 'oximetros-de-pulso',
      tipoNombre: 'Oxímetros',
    });
    const b = card({
      familias: 'monitores',
      tipo: 'monitores-de-paciente-multiparametro',
      tipoNombre: 'Monitores',
    });
    expect(matchesBase(a, { ...base, tipo: 'oximetros-de-pulso' })).toBe(true);
    expect(matchesBase(b, { ...base, tipo: 'oximetros-de-pulso' })).toBe(false);
  });

  it('usa __general__ para productos sin tipo', () => {
    const sinTipo = card({ familias: 'monitores', tipo: '', tipoNombre: '' });
    const conTipo = card({ familias: 'monitores', tipo: 'oximetros-de-pulso' });
    expect(matchesBase(sinTipo, { ...base, tipo: '__general__' })).toBe(true);
    expect(matchesBase(conTipo, { ...base, tipo: '__general__' })).toBe(false);
  });
});

describe('catalogo search matching', () => {
  it('acepta sinónimos en ambos idiomas', () => {
    expect(matchesSearchText('desfibrilador dea hospitalario', 'defibrillator')).toBe(true);
    expect(matchesSearchText('defibrillator aed hospital', 'desfibrilador')).toBe(true);
  });

  it('normaliza guiones y exige todos los términos de la búsqueda', () => {
    const texto = 'Ultrasonido portátil DUS-5000 Plus para diagnóstico';
    expect(matchesSearchText(texto, 'dus 5000 plus')).toBe(true);
    expect(matchesSearchText(texto, 'ultrasonido dus 5000')).toBe(true);
    expect(matchesSearchText(texto, 'dus 5000 inexistente')).toBe(false);
  });
});

describe('collectTiposFromCards', () => {
  it('agrega conteos y General cuando hay sin tipo', () => {
    const cards = [
      card({ tipo: 'a', tipoNombre: 'Alpha' }),
      card({ tipo: 'a', tipoNombre: 'Alpha' }),
      card({ tipo: 'b', tipoNombre: 'Beta' }),
      card({ tipo: '', tipoNombre: '' }),
    ];
    const tipos = collectTiposFromCards(cards);
    expect(tipos.find(t => t.slug === 'a')).toEqual({ slug: 'a', nombre: 'Alpha', count: 2 });
    expect(tipos.find(t => t.slug === '__general__')?.count).toBe(1);
  });
});
