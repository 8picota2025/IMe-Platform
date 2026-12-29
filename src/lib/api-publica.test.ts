import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONECTAR_ASISTENTE_PATH, MCP_PUBLICO_URL } from '../data/conectar-asistente';
import {
  API_BASE,
  OPENAPI,
  OPENAPI_URL,
  productoApi,
  respuestaFamilias,
  respuestaProductos,
} from './api-publica';
import type { CatalogoIndexItem } from './catalogo';

const leer = (...ruta: string[]) => readFileSync(join(process.cwd(), ...ruta), 'utf8');
const SITIO = 'https://i-me.com.co';

const item: CatalogoIndexItem = {
  id: 'uuid-interno',
  slug: 'monitor-x',
  nombre: 'Monitor X',
  familia: { slug: 'monitores', nombre: 'Monitores' },
  familias_filtro: ['monitores'],
  tipo: null,
  descripcion_corta: 'Resumen',
  imagen_principal: '/assets/x.webp',
  tipo_comercial: 'equipo',
  fulfillment_mode: 'cotizacion',
  moneda: 'COP',
  stock: null,
  disponible: true,
  destacado: false,
  nuevo: false,
  texto_busqueda: 'monitor x',
  especificaciones_reducidas: { Modelo: 'X' },
  sku: 'X-1',
  marca: 'Marca',
};

describe('API pública de lectura', () => {
  it('publica exactamente los campos del esquema OpenAPI', () => {
    expect(Object.keys(productoApi(item, 'es')).sort()).toEqual(
      [...OPENAPI.components.schemas.Product.required].sort()
    );
    expect(Object.keys(respuestaProductos([item], 'es')).sort()).toEqual(
      [...OPENAPI.components.schemas.ProductList.required].sort()
    );
  });

  it('no deja pasar campos internos aunque lleguen en el índice', () => {
    const sucio = { ...item, stock: 7, precio_costo: 123456, proveedor: 'Interno SAS' };
    const json = JSON.stringify(productoApi(sucio, 'es'));
    for (const secreto of ['123456', 'Interno SAS', 'uuid-interno', 'precio_costo', '"stock"'])
      expect(json).not.toContain(secreto);
  });

  it('usa la misma disponibilidad que la ficha', () => {
    const de = (cambio: Partial<CatalogoIndexItem>) => productoApi({ ...item, ...cambio }, 'es');
    expect(de({}).availability).toBe('available_to_order');
    expect(de({}).availability_label).toBe('Bajo pedido');
    expect(de({ disponible: false }).availability_label).toBe('Bajo pedido');
    expect(de({ stock: 3 }).availability).toBe('in_stock');
    expect(de({ precio: 1000, fulfillment_mode: 'dropship' }).availability).toBe('ask');
  });

  it('sin precio publicado devuelve null, nunca cero', () => {
    expect(productoApi(item, 'es').price).toBeNull();
    expect(productoApi({ ...item, precio: 0 }, 'es').price).toBeNull();
    expect(productoApi({ ...item, precio: 1190 }, 'es').price).toEqual({
      amount: 1190,
      currency: 'COP',
      vat_included: true,
    });
  });

  it('enlaza a la ficha del idioma pedido', () => {
    expect(productoApi(item, 'es').url).toBe(`${SITIO}/es/productos/monitor-x/`);
    expect(productoApi(item, 'en').url).toBe(`${SITIO}/en/products/monitor-x/`);
    expect(productoApi(item, 'es').image_url).toBe(`${SITIO}/assets/x.webp`);
  });

  it('las familias vacías no se publican', () => {
    const familia = (slug: string) => ({
      id: slug,
      slug,
      nombre: slug,
      descripcion: '',
      orden: 1,
      activo: true,
    });
    const r = respuestaFamilias([familia('monitores'), familia('vacia')], [item], 'es');
    expect(r.families.map(f => [f.slug, f.product_count])).toEqual([['monitores', 1]]);
  });

  it('incluye la familia de un producto aunque esté inactiva en la base', () => {
    const suelto = { ...item, familia: { slug: 'ventiladores', nombre: 'ventiladores' } };
    const r = respuestaFamilias([], [suelto], 'es');
    expect(r.families.map(f => [f.slug, f.name, f.product_count])).toEqual([
      ['ventiladores', 'Ventiladores', 1],
    ]);
    expect(productoApi(suelto, 'es').family.name).toBe('Ventiladores');
  });

  it('el catálogo RFC 9727 enlaza la especificación, el MCP y la documentación', () => {
    const { linkset } = JSON.parse(leer('public', '.well-known', 'api-catalog'));
    expect(linkset.map((l: { anchor: string }) => l.anchor)).toEqual([
      `${API_BASE}/`,
      MCP_PUBLICO_URL,
    ]);
    expect(linkset[0]['service-desc'][0].href).toBe(OPENAPI_URL);
    for (const l of linkset)
      expect(l['service-doc'].map((d: { href: string }) => d.href)).toEqual([
        `${SITIO}${CONECTAR_ASISTENTE_PATH.en}`,
        `${SITIO}${CONECTAR_ASISTENTE_PATH.es}`,
      ]);
  });

  it('llms.txt anuncia los cuatro archivos y la especificación', () => {
    const llms = leer('public', 'llms.txt');
    for (const locale of ['es', 'en'])
      for (const recurso of ['products', 'families'])
        expect(llms).toContain(`${API_BASE}/${locale}/${recurso}.json`);
    expect(llms).toContain(OPENAPI_URL);
  });

  it('.htaccess abre CORS a la API y redirige solo su raíz', () => {
    const htaccess = leer('public', '.htaccess');
    expect(htaccess).toContain(
      '<FilesMatch "^(?:products\\.json|families\\.json|openapi\\.json|api-catalog)$">'
    );
    const patron = htaccess.match(/^RewriteRule (\^api\S+) /m)?.[1] ?? '(?!)';
    for (const ruta of ['api', 'api/', 'api/v1', 'api/v1/'])
      expect(ruta).toMatch(new RegExp(patron));
    expect('api/v1/es/products.json').not.toMatch(new RegExp(patron));
  });

  it('.htaccess no escapa comillas en las cabeceras: LiteSpeed publica la barra', () => {
    const cabeceras = leer('public', '.htaccess').match(/^\s*Header .+$/gm) ?? [];
    expect(cabeceras.length).toBeGreaterThan(0);
    expect(cabeceras.filter(linea => linea.includes('\\"'))).toEqual([]);
  });
});
