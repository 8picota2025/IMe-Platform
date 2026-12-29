import { describe, expect, it } from 'vitest';
import type { CatalogoIndexItem } from './catalogo';
import { buscarGuiado, coincideConsulta, partesResaltadas } from './buscador-guiado';

function item(
  partial: Partial<CatalogoIndexItem> & Pick<CatalogoIndexItem, 'slug' | 'nombre'>
): CatalogoIndexItem {
  return {
    id: partial.slug,
    familia: partial.familia ?? { slug: 'monitores', nombre: 'Monitorización y signos vitales' },
    familias_filtro: partial.familias_filtro ?? ['monitores'],
    tipo: partial.tipo ?? null,
    descripcion_corta: partial.descripcion_corta ?? '',
    imagen_principal: null,
    tipo_comercial: 'equipo',
    fulfillment_mode: 'cotizacion',
    moneda: 'COP',
    stock: null,
    disponible: true,
    destacado: false,
    nuevo: false,
    texto_busqueda: partial.texto_busqueda ?? '',
    especificaciones_reducidas: {},
    ...partial,
  };
}

const catalogo: CatalogoIndexItem[] = [
  item({
    slug: 'biolight-s12',
    nombre: 'Monitor de paciente Biolight S12',
    sku: 'S12',
    marca: 'Biolight',
    descripcion_corta: 'Monitorización de signos vitales',
  }),
  item({
    slug: 'biolight-m12',
    nombre: 'Monitor de paciente Biolight M12',
    sku: 'M12',
    marca: 'Biolight',
  }),
  item({
    slug: 'central-uci',
    nombre: 'Monitor Central UCI Multicama',
    descripcion_corta: 'Central de monitoreo para UCI',
  }),
  item({
    slug: 'monitor-fetal',
    nombre: 'Monitor fetal',
    familia: { slug: 'neonatologia', nombre: 'Neonatología y gineco-obstetricia' },
    familias_filtro: ['neonatologia'],
    descripcion_corta: 'Monitor fetal para sala de partos',
  }),
  item({
    slug: 'desfibrilador',
    nombre: 'Desfibrilador Bifásico con Monitor',
    familia: { slug: 'cardiologia', nombre: 'Cardiología diagnóstica' },
    familias_filtro: ['cardiologia'],
  }),
];

describe('buscarGuiado', () => {
  it('ignora tildes y mayúsculas y ordena por el nombre', () => {
    const resultado = buscarGuiado(catalogo, '  Mónitor ', 'es');
    expect(resultado.total).toBe(5);
    expect(resultado.productos).toHaveLength(4);
    expect(resultado.productos[0]?.nombre.startsWith('Monitor')).toBe(true);
    expect(resultado.productos.some(producto => producto.slug === 'desfibrilador')).toBe(false);
  });

  it('encuentra por SKU y por marca', () => {
    expect(buscarGuiado(catalogo, 'M12', 'es').productos.map(producto => producto.slug)).toEqual([
      'biolight-m12',
    ]);
    expect(buscarGuiado(catalogo, 'biolight', 'es').total).toBe(2);
  });

  it('arma categorías reales y sugerencias que siguen encontrando equipos', () => {
    const resultado = buscarGuiado(catalogo, 'monitor', 'es');
    expect(resultado.categorias.map(categoria => categoria.slug)).toEqual([
      'monitores',
      'cardiologia',
      'neonatologia',
    ]);
    expect(resultado.usos.some(uso => uso.includes('signos vitales'))).toBe(true);
    expect(resultado.usos.some(uso => uso.includes('fetal'))).toBe(true);
    expect(resultado.usos.some(uso => uso.includes('uci'))).toBe(true);
    for (const uso of resultado.usos) {
      expect(catalogo.some(producto => coincideConsulta(producto, uso))).toBe(true);
      expect(catalogo.filter(producto => coincideConsulta(producto, uso)).length).toBeLessThan(
        resultado.total
      );
    }
    expect(resultado.usos.join(' ')).not.toContain('inventado');
  });

  it('no sugiere nada si la consulta es demasiado corta', () => {
    expect(buscarGuiado(catalogo, 'm', 'es')).toEqual({
      consulta: 'm',
      total: 0,
      productos: [],
      categorias: [],
      usos: [],
    });
  });
});

describe('partesResaltadas', () => {
  it('marca el término aunque cambien mayúsculas o tildes', () => {
    expect(partesResaltadas('Monitor de paciente', 'monitor')).toEqual([
      { texto: 'Monitor', marca: true },
      { texto: ' de paciente', marca: false },
    ]);
    expect(partesResaltadas('Señor', 'senor')).toEqual([{ texto: 'Señor', marca: true }]);
  });
});
