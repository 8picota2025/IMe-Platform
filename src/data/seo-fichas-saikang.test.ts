import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import mock from './mock-productos.json';
import { getProductoSeoCopy } from './producto-seo-copy';

const filas = mock as Array<{
  slug: string;
  nombre_es: string;
  nombre_en: string;
  descripcion_corta_es: string;
  descripcion_corta_en: string;
}>;

function fila(slug: string) {
  const found = filas.find(item => item.slug === slug);
  expect(found, slug).toBeDefined();
  return found!;
}

describe('fichas Saikang y títulos SEO', () => {
  it('SK-EM103 queda como electrocardiógrafo y SDL-D0313 como esterilizador de vapor', () => {
    const ecg = fila('electrocardiografo-ref-sk-em103-saikang');
    expect(ecg.nombre_es.toLowerCase()).toContain('electrocardiógrafo');
    expect(ecg.nombre_en.toLowerCase()).toContain('ecg');
    expect(ecg.descripcion_corta_es.toLowerCase()).not.toContain('monitor de paciente');

    const vapor = fila('esterilizador-de-vapor-ref-sdl-d0313-saikang');
    expect(vapor.nombre_es.toLowerCase()).toContain('esterilizador de vapor');
    expect(vapor.nombre_en.toLowerCase()).toContain('steam sterilizer');
    expect(vapor.nombre_es.toLowerCase()).not.toContain('equipo de esterilización');
    expect(getProductoSeoCopy(vapor.slug, 'es')?.title).toContain('Esterilizador de vapor');
    expect(getProductoSeoCopy(vapor.slug, 'en')?.title.toLowerCase()).toContain('steam sterilizer');
  });

  it('los seis monitores Saikang ya no comparten la misma descripción corta', () => {
    const slugs = [
      'monitor-de-paciente-ref-sk-em001-saikang',
      'monitor-de-paciente-ref-sk-em005-saikang',
      'monitor-de-paciente-ref-sk-em401-saikang',
      'monitor-de-paciente-ref-sk-em402-saikang',
      'monitor-de-paciente-ref-sk-em403-saikang',
      'monitor-de-paciente-ref-sk-em404-saikang',
    ];
    const cortas = slugs.map(slug => fila(slug).descripcion_corta_es);
    expect(new Set(cortas).size).toBe(6);
    expect(fila('monitor-de-paciente-ref-sk-em001-saikang').descripcion_corta_es).toContain(
      '3,5 kg'
    );
    expect(fila('monitor-de-paciente-ref-sk-em005-saikang').descripcion_corta_es).toContain('FHR');
    expect(fila('monitor-de-paciente-ref-sk-em401-saikang').descripcion_corta_es).toContain(
      '2,72 kg'
    );
    expect(fila('monitor-de-paciente-ref-sk-em402-saikang').descripcion_corta_es).toContain(
      '2,79 kg'
    );
    expect(fila('monitor-de-paciente-ref-sk-em403-saikang').descripcion_corta_es).toContain(
      '14 pulgadas'
    );
    expect(fila('monitor-de-paciente-ref-sk-em404-saikang').descripcion_corta_es).toContain(
      '15 pulgadas'
    );
  });

  it('el aspirador y los cilindros EN conservan la palabra clave y el precio publicado', () => {
    const aspirador = getProductoSeoCopy(
      'aspirador-de-secreciones-portatil-ads100-ref-gmr-sm181',
      'es'
    );
    expect(aspirador?.title).toContain('ADS100');
    expect(aspirador?.title).toContain('GMR-SM181');
    const oxigeno = getProductoSeoCopy('cilindro-de-oxigeno-680-l-ref-me-2015', 'en');
    expect(oxigeno?.title.toLowerCase()).toContain('oxygen cylinder');
    expect(oxigeno?.title).toContain('680 L');
    const cilindro416 = getProductoSeoCopy('cilindro-de-oxigeno-416-l-ref-md15-015', 'en');
    expect(cilindro416?.title.toLowerCase()).toContain('oxygen cylinder');
    expect(cilindro416?.title).not.toMatch(/cilindro/i);
  });

  it('la migración versionada no inventa un slug SKB04', () => {
    const sql = readFileSync(
      'supabase/migrations/20261229200000_seo_fichas_saikang_invima.sql',
      'utf8'
    );
    expect(sql).toContain('electrocardiografo-ref-sk-em103-saikang');
    expect(sql).toContain('esterilizador-de-vapor-ref-sdl-d0313-saikang');
    expect(sql).not.toMatch(/UPDATE[\s\S]*skb04/i);
  });
});
