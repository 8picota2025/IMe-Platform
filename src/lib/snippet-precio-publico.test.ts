/**
 * Una ficha con precio público no puede decir «Cotice», «sin precio» o
 * «sin cifra inventada», y el title y la meta tienen que mostrar esa cifra con IVA.
 */
import { describe, expect, it } from 'vitest';
import mockProductos from '../data/mock-productos.json';
import { getProductoSeoCopy } from '../data/producto-seo-copy';
import { formatMoneda, resolvePrecioPublico } from './format';
import { buildProductoSeo, resolverSeoFicha } from './seo';

const FRASE_QUE_MATA_EL_CLIC = /\bcotice\b|sin precio|sin cifra inventada/i;

interface FilaMock {
  slug: string;
  activo?: boolean;
  nombre_es?: string;
  nombre_en?: string;
  descripcion_corta_es?: string | null;
  descripcion_corta_en?: string | null;
  familia_slug?: string;
  moneda?: string | null;
  especificaciones?: Array<{ clave?: string; valor?: string }>;
  atributos?: {
    seo_keywords_es?: string[];
    seo_keywords_en?: string[];
    marca?: string;
  };
}

function referenciaDe(fila: FilaMock): string | null {
  const filaSpec = fila.especificaciones?.find(item =>
    /^(modelo|model|referencia|reference)$/i.test(item.clave ?? '')
  );
  const valor = filaSpec?.valor?.trim();
  return valor ? valor : null;
}

describe('snippet con precio público', () => {
  it('el title y la meta llevan la cifra con IVA y no piden cotizar', () => {
    const fallos: string[] = [];
    for (const fila of mockProductos as FilaMock[]) {
      if (fila.activo === false) continue;
      const precio = resolvePrecioPublico(fila);
      if (precio == null) continue;
      for (const locale of ['es', 'en'] as const) {
        const nombre = (locale === 'en' ? fila.nombre_en : fila.nombre_es)?.trim() ?? '';
        if (!nombre) continue;
        const cifra = formatMoneda(precio, fila.moneda, locale);
        if (!cifra) {
          fallos.push(`${fila.slug} ${locale}: precio sin formato`);
          continue;
        }
        const keywords =
          locale === 'en' ? fila.atributos?.seo_keywords_en : fila.atributos?.seo_keywords_es;
        const referencia = referenciaDe(fila);
        const base = buildProductoSeo(
          {
            nombre,
            descripcion_corta:
              (locale === 'en' ? fila.descripcion_corta_en : fila.descripcion_corta_es) ?? null,
            imagen_principal: null,
            slug: fila.slug,
            precio,
            ...(keywords ? { seo_keywords: keywords } : {}),
            ...(fila.moneda ? { moneda: fila.moneda } : {}),
            ...(referencia ? { referencia } : {}),
          },
          locale,
          fila.familia_slug,
          fila.atributos?.marca
        );
        const seo = resolverSeoFicha(base, getProductoSeoCopy(fila.slug, locale), cifra);
        const blob = `${seo.title}\n${seo.description}`;
        if (!seo.title.includes(cifra)) fallos.push(`${fila.slug} ${locale}: title sin ${cifra}`);
        if (!seo.description.includes(cifra)) {
          fallos.push(`${fila.slug} ${locale}: meta sin ${cifra}`);
        }
        if (locale === 'es' && !seo.description.includes('IVA')) {
          fallos.push(`${fila.slug} es: meta sin IVA`);
        }
        if (locale === 'en' && !/VAT/i.test(seo.description)) {
          fallos.push(`${fila.slug} en: meta sin VAT`);
        }
        if (FRASE_QUE_MATA_EL_CLIC.test(blob)) {
          fallos.push(`${fila.slug} ${locale}: ${blob.replace(/\s+/g, ' ').slice(0, 180)}`);
        }
      }
    }
    expect(fallos, fallos.slice(0, 12).join('\n')).toEqual([]);
  });
});
