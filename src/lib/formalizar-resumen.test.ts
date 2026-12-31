import { describe, expect, it } from 'vitest';
import { htmlDatosBancarios, htmlResumenFormalizar, saludoFormalizar } from './formalizar-resumen';

const money = (valor: number, moneda: string) => `${moneda} ${valor}`;

const base = {
  nombre: 'Essam Yaseen',
  empresa: '2M Trading',
  email: '—',
  telefono: '—',
  nit: '—',
  direccion: '—',
  ciudad: 'Doha',
  pais: 'Qatar',
  condiciones: 'Entrega en 30 días.',
  condiciones_en: '',
  validez_hasta: '2026-10-31',
  moneda: 'USD',
  total: 10,
  lineas: [
    {
      nombre: 'Monitor',
      nombre_en: '',
      cantidad: 1,
      precio_unitario: 10,
      subtotal: 10,
      moneda: 'USD',
    },
  ],
};

it('omits empty client rows and stays in Spanish for a national quote', () => {
  const html = htmlResumenFormalizar(
    {
      ...base,
      idioma: 'es',
      moneda: 'COP',
      email: 'compras@cliente.co',
      telefono: '+974 4000 1000',
    },
    money
  );
  expect(html).toContain('Correo:');
  expect(html).toContain('compras@cliente.co');
  expect(html).not.toContain('Email');
  expect(html).not.toContain('Unit price');
  expect(html).toContain('Precio unitario');
  expect(html).toContain('/es/legal/condiciones-generales/');
  expect(html).not.toContain('comercial1@i-me.com.co');
  expect(html).not.toContain('info@i-me.com.co');
});

it('prints bilingual labels and keeps the Spanish line when there is no English version', () => {
  const html = htmlResumenFormalizar({ ...base, idioma: 'es-en' }, money);
  expect(html).toContain('Precio unitario / Unit price');
  expect(html).toContain('Razón social / Company');
  expect(html).toContain('Monitor');
  expect(html).not.toContain('Correo / Email');
  expect(html).not.toContain('Teléfono / Phone');
  expect(html).toContain('Ciudad / City');
  expect(html).toContain('Doha');
  expect(saludoFormalizar('Essam Yaseen', 'es-en')).toContain('Wompi solo aplica');
  expect(saludoFormalizar('Essam Yaseen', 'es-en')).toContain('(COP) only');
});

describe('líneas con el precio por validar', () => {
  const TEXTOS = {
    es: {
      linea: 'Precio por validar, no incluido en este pago. Lo recibirás en otro presupuesto.',
      total: 'El total incluye solo los productos con precio.',
    },
    en: {
      linea:
        'Price to be confirmed, not included in this payment. You will receive it in a separate quote.',
      total: 'The total covers only the priced products.',
    },
  };
  const conPrecio = base.lineas[0]!;
  const cama = { ...conPrecio, nombre: 'Cama <b>', precio_unitario: 0, subtotal: 0 };

  it.each(['es', 'en'] as const)('%s: muestra el aviso en la línea y junto al total', idioma => {
    const lineas = [conPrecio, { ...cama, precio_pendiente: true }];
    const html = htmlResumenFormalizar({ ...base, idioma, lineas }, money);
    expect(html).toContain(TEXTOS[idioma].linea);
    expect(html).not.toContain('USD 0');
    expect(html).toContain('Cama &lt;b&gt;');
    expect(html).toContain('<td>USD 10</td>');
    expect(html.indexOf(TEXTOS[idioma].total)).toBeGreaterThan(html.indexOf('formalizar__total'));
    expect(html).not.toContain(TEXTOS[idioma === 'es' ? 'en' : 'es'].linea);
  });

  it('oferta bilingüe: avisa en los dos idiomas', () => {
    const lineas = [{ ...cama, precio_pendiente: true }];
    const html = htmlResumenFormalizar({ ...base, idioma: 'es-en', lineas }, money);
    for (const { linea, total } of Object.values(TEXTOS)) {
      expect(html).toContain(linea);
      expect(html).toContain(total);
    }
  });

  it.each(['es', 'en'] as const)('%s: sin pendientes o sin el campo, igual que hoy', idioma => {
    const sinCampo = htmlResumenFormalizar({ ...base, idioma, lineas: [conPrecio, cama] }, money);
    const enFalso = [conPrecio, cama].map(linea => ({ ...linea, precio_pendiente: false }));
    expect(htmlResumenFormalizar({ ...base, idioma, lineas: enFalso }, money)).toBe(sinCampo);
    // Un precio 0 no se interpreta como pendiente.
    expect(sinCampo).toContain('USD 0');
    expect(sinCampo).not.toContain(TEXTOS[idioma].linea);
    expect(sinCampo).not.toContain(TEXTOS[idioma].total);
  });
});

describe('datos bancarios', () => {
  it('separa etiqueta y valor, y deja las instrucciones como texto', () => {
    const html = htmlDatosBancarios(
      'Banco: Banco Ejemplo\nNumero de cuenta: 000 000\nEnvía el comprobante: es obligatorio para validar el pago.\nGracias'
    );
    expect(html).toContain('<dt>Banco:</dt><dd>Banco Ejemplo</dd>');
    expect(html).toContain('<dt>Numero de cuenta:</dt><dd>000 000</dd>');
    expect(html).toContain('<p class="formalizar__bank-nota">Gracias</p>');
  });

  it('no pierde líneas sin etiqueta y escapa el HTML', () => {
    expect(htmlDatosBancarios('Titular: <b>X</b>')).toContain('&lt;b&gt;X&lt;/b&gt;');
    expect(htmlDatosBancarios('Solo texto')).toBe(
      '<p class="formalizar__bank-nota">Solo texto</p>'
    );
    expect(htmlDatosBancarios('')).toBe('');
  });
});
