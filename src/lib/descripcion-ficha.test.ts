import { describe, expect, it } from 'vitest';
import { datosDestacados, describirFicha, terminoBuscado } from './descripcion-ficha';

const PLANTILLA =
  'Carro clínico Ref. SKR-1 Saikang para hospitalización, urgencias, anestesia y logística interna. Resuelve necesidades de carro clínico con referencia, ficha técnica y cotización para Colombia.';

describe('describirFicha', () => {
  it('cambia la plantilla repetida por uso, cifras publicadas y término buscado', () => {
    const texto = describirFicha(
      {
        slug: 'carro-clinico-ref-skr-1-saikang',
        nombre: 'Carro clínico Ref. SKR-1 Saikang',
        descripcion_corta: PLANTILLA,
        datos: [{ clave: 'Característica', valor: 'Tamaño: 730×480×900 mm' }],
      },
      'es'
    );
    expect(texto).toBe(
      'Carro clínico SKR-1 Saikang para hospitalización y urgencias: 730×480×900 mm. Cotice carros clínicos hospitalarios en Colombia con I-ME.'
    );
  });

  it('en inglés no deja texto en español', () => {
    const texto = describirFicha(
      {
        slug: 'monitor-de-paciente-ref-sk-em001-saikang',
        nombre: 'SK-EM001 12-INCH PATIENT MONITOR',
        descripcion_corta:
          'SK-EM001 12-INCH PATIENT MONITOR for emergency, inpatient and ICU areas. Address patient monitor needs with an indexable reference.',
      },
      'en'
    );
    expect(texto).toBe(
      'SK-EM001 12-inch patient monitor for emergency and inpatient. Request a quote for patient monitors in Colombia from I-ME.'
    );
  });

  it('no repite el tipo de equipo', () => {
    expect(
      describirFicha(
        {
          slug: 'tablero-espinal-ref-skb2a10',
          nombre: 'Tablero Espinal SKB2A10',
          descripcion_corta: 'Tablero espinal con 8 pasadores, translúcido a rayos X',
        },
        'es'
      )
    ).toMatch(/^Tablero Espinal SKB2A10 con 8 pasadores, translúcido a rayos X\. /);
  });

  it('conserva el precio publicado y nunca pasa de 155 caracteres', () => {
    const precioFrase = '$ 1.130.789 con IVA 19% incluido. Entrega en menos de 10 días hábiles.';
    const texto = describirFicha(
      {
        slug: 'silla-de-ruedas-ref-x',
        nombre:
          'Silla de Ruedas Estándar en Acero Bariátrica con Apoyabrazos Desmontables y Reposapiés Elevables de 56,5 cm de ancho',
        descripcion_corta: null,
        precioFrase,
      },
      'es'
    );
    expect(texto).toContain(precioFrase);
    expect(texto.length).toBeLessThanOrEqual(155);
  });

  it('las lámparas de quirófano no hablan de precio ni de cotizar', () => {
    for (const locale of ['es', 'en'] as const) {
      expect(
        describirFicha(
          {
            slug: 'lampara-quirurgica-ref-sk-1-saikang',
            nombre: 'Lámpara quirúrgica SK-1',
            descripcion_corta: null,
          },
          locale
        )
      ).not.toMatch(/preci|cotiz|cotic|price|quote/i);
    }
  });

  it('dos repuestos con el mismo nombre se distinguen por la referencia', () => {
    const hacer = (valor: string) =>
      describirFicha(
        {
          slug: `repuesto-ref-${valor}`,
          nombre: 'Repuesto para bastones 1 apoyo',
          descripcion_corta: null,
          datos: [{ clave: 'Modelo / SKU', valor }],
        },
        'es'
      );
    expect(hacer('kp4-a')).toContain('KP4-A');
    expect(hacer('kp4-a')).not.toBe(hacer('kp4-b'));
  });
});

describe('datosDestacados', () => {
  it('solo usa cifras con unidad y de campos conocidos', () => {
    expect(
      datosDestacados(
        [
          { clave: 'Capacidad de peso', valor: '135 kg' },
          { clave: 'Tiempo de carga', valor: '4 h' },
          { clave: 'Garantía', valor: '1 año' },
        ],
        'es'
      )
    ).toEqual(['carga de 135 kg']);
  });
});

describe('terminoBuscado', () => {
  it.each([
    ['cama-hospitalaria-electrica-ref-v6k-saikang', 'Cama', 'camas hospitalarias eléctricas'],
    ['cama-hospitalaria-electrica-ref-sk-pb021-saikang', 'Mesa', 'mesas de terapia'],
    ['camilla-de-traslado-ref-skb-saikang', 'Camilla', 'camillas de traslado'],
    ['tensiometro-digital-ref-x', 'Tensiómetro digital', 'tensiómetros digitales'],
  ])('%s', (slug, nombre, esperado) => {
    expect(terminoBuscado(slug, nombre, 'es')).toBe(esperado);
  });
});
