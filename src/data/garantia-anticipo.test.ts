import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getLegalPage } from '../lib/legal';
import {
  GARANTIA_ANTICIPO_PARRAFOS,
  GARANTIA_PROPIETARIO,
  faqGarantia,
  markdownGarantiaAnticipo,
} from './identidad-publica';

const TEXTO_SHOKY = [
  'Para compras de equipos cuyo valor sea superior a $10.000.000 COP, nuestra empresa brindará un respaldo adicional para garantizar la tranquilidad y seguridad de nuestros clientes.',
  'Como parte de nuestro compromiso, entregaremos un certificado de garantía de anticipo y cumplimiento, que respalda los recursos entregados por el cliente y nuestro compromiso con la entrega del equipo adquirido, de acuerdo con las condiciones y los plazos establecidos en el contrato.',
  'Adicionalmente, el contrato de compraventa contemplará las condiciones de mantenimiento, servicio técnico y acompañamiento, garantizando el respaldo necesario para el correcto funcionamiento del equipo y la atención posventa.',
  'Nuestro compromiso es ofrecer mucho más que un equipo: brindamos seguridad en su inversión, cumplimiento en la entrega y respaldo durante el proceso de servicio y mantenimiento.',
] as const;

const FRASE_ASEGURADORA =
  'Ese certificado de garantía de anticipo y cumplimiento está respaldado por una entidad aseguradora.';

const PAGINAS = [
  'src/pages/es/financiacion.astro',
  'src/pages/en/financing.astro',
  'src/pages/es/servicios.astro',
  'src/pages/en/services.astro',
  'src/pages/es/compras-publicas.astro',
  'src/pages/en/public-procurement.astro',
  'src/pages/es/nosotros.astro',
  'src/pages/en/about.astro',
  'src/pages/about.astro',
];

function leer(ruta: string): string {
  return readFileSync(join(process.cwd(), ruta), 'utf8');
}

describe('garantía de anticipo y cumplimiento', () => {
  it('conserva el texto de Shoky y solo añade el respaldo de una entidad aseguradora', () => {
    expect(GARANTIA_ANTICIPO_PARRAFOS.es).toEqual([
      TEXTO_SHOKY[0],
      TEXTO_SHOKY[1],
      FRASE_ASEGURADORA,
      TEXTO_SHOKY[2],
      TEXTO_SHOKY[3],
    ]);
    const en = GARANTIA_ANTICIPO_PARRAFOS.en.join('\n');
    expect(en).toContain('COP $10,000,000');
    expect(en).toContain(
      'That certificate of advance-payment and performance guarantee is backed by an insurance company.'
    );
    expect(en).not.toMatch(/15,000,000|p[oó]liza|automatically|no additional cost|%/i);
    expect(GARANTIA_ANTICIPO_PARRAFOS.es.join('\n')).not.toMatch(
      /15\.000\.000|p[oó]liza|automáticamente|sin costo|Sura|Mapfre|Allianz|Bol[ií]var|%/i
    );
  });

  it('no altera la garantía de fábrica ni la mezcla en su pregunta', () => {
    expect(GARANTIA_PROPIETARIO.es).toBe(
      'La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.'
    );
    expect(faqGarantia('es').a).not.toContain('entidad aseguradora');
    expect(faqGarantia('en').a).not.toContain('insurance company');
  });

  it('publica el bloque en las páginas de confianza y quita el umbral de $15.000.000', () => {
    for (const ruta of PAGINAS) {
      expect(leer(ruta), ruta).toContain('GarantiaAnticipo');
    }
    const financiacion = `${leer('src/pages/es/financiacion.astro')}\n${leer('src/pages/en/financing.astro')}`;
    expect(financiacion).not.toMatch(
      /15\.000\.000|15,000,000|Póliza de Garantía|Advance Guarantee Policy/
    );
    expect(leer('src/pages/es/compras-publicas.astro')).toContain('Garantía del fabricante');
    expect(leer('src/data/repuestos-biomedicos.ts')).not.toContain(FRASE_ASEGURADORA);
    expect(leer('src/pages/evento.astro')).not.toContain(FRASE_ASEGURADORA);
    expect(leer('src/lib/asesor-knowledge.ts')).not.toContain(FRASE_ASEGURADORA);
  });

  it('queda en la política de garantías y no en devoluciones', () => {
    const garantias = getLegalPage('es', 'garantias');
    const warranty = getLegalPage('en', 'warranty');
    expect(garantias?.sections.at(-1)?.body).toEqual([...GARANTIA_ANTICIPO_PARRAFOS.es]);
    expect(warranty?.sections.at(-1)?.body).toEqual([...GARANTIA_ANTICIPO_PARRAFOS.en]);
    expect(
      garantias?.sections.find(section => section.heading === 'Garantía de fábrica')?.body
    ).toEqual([GARANTIA_PROPIETARIO.es]);
    expect(
      warranty?.sections.find(section => section.heading === 'Factory warranty')?.body
    ).toEqual([
      'The factory warranty covers repair or replacement during the first year after purchase. In addition, we offer repair service for a minimum of five years after the warranty expires.',
    ]);
    expect(garantias?.sections[0]?.body.join(' ')).toMatch(/cotización formal, factura/);
    expect(warranty?.sections[0]?.body.join(' ')).toMatch(/formal quote, invoice/);
    const devoluciones = [
      ...(getLegalPage('es', 'devoluciones')?.sections.flatMap(section => section.body) ?? []),
      ...(getLegalPage('en', 'returns')?.sections.flatMap(section => section.body) ?? []),
    ].join('\n');
    expect(devoluciones).not.toContain(FRASE_ASEGURADORA);
    expect(devoluciones).not.toContain('insurance company');
  });

  it('entra en llms y en la migración idempotente de los artículos', () => {
    const llms = leer('public/llms.txt');
    const full = leer('scripts/generate-llms-full.mjs');
    const sql = leer('supabase/migrations/20261217170000_garantia_anticipo_cumplimiento.sql');
    for (const archivo of [llms, full]) {
      for (const parrafo of GARANTIA_ANTICIPO_PARRAFOS.es) expect(archivo).toContain(parrafo);
      for (const parrafo of GARANTIA_ANTICIPO_PARRAFOS.en) expect(archivo).toContain(parrafo);
      expect(archivo).toContain(GARANTIA_PROPIETARIO.es);
      expect(archivo).not.toContain('The insurer is not named');
      expect(archivo).not.toMatch(/aseguradora no se nombra|no se nombra la aseguradora/i);
      expect(archivo).not.toContain('MerchantReturnPolicy');
      expect(archivo).not.toContain('https://i-me.com.co/evento/');
    }
    expect(sql).toContain(markdownGarantiaAnticipo('es'));
    expect(sql).toContain(markdownGarantiaAnticipo('en'));
    expect(sql).toContain("slug IN ('ime-proceso-compra', 'ime-servicios', 'ime-financiamiento')");
    expect(sql).toContain('NOT LIKE');
    expect(sql).not.toMatch(/\b(DELETE|DROP|TRUNCATE)\b/i);
  });
});
