import { describe, expect, it } from 'vitest';
import { huellaOferta, ofertaCambioTrasEnvio } from './oferta-huella';

const linea = { slug: 'cama', nombre: 'Cama', cantidad: 1, precio_unitario: 1000, moneda: 'COP' };
const oferta = {
  productos: [linea],
  moneda: 'COP',
  impuestos_incluidos: false,
  precio_total_ofertado: 1190,
};

describe('huellaOferta', () => {
  it('no depende de la forma en que se guarda ni de textos que no se cobran', async () => {
    const igual = {
      ...oferta,
      impuestos_incluidos: null,
      precio_total_ofertado: '1190.00',
      productos: [{ ...linea, subtotal: 1000, notas: 'x', nombre: 'Cama eléctrica' }],
    };
    expect(await huellaOferta(igual)).toBe(await huellaOferta(oferta));
  });

  it.each([
    { productos: [{ ...linea, precio_unitario: 1001 }] },
    { productos: [{ ...linea, cantidad: 2 }] },
    { productos: [{ ...linea, tratamiento_iva: 'exento' }] },
    { productos: [linea, linea] },
    { moneda: 'USD' },
    { impuestos_incluidos: true },
    { precio_total_ofertado: 1190.01 },
  ])('cambia con %j', async cambio => {
    expect(await huellaOferta({ ...oferta, ...cambio })).not.toBe(await huellaOferta(oferta));
  });

  it('sin huella guardada no acusa cambio', async () => {
    expect(await ofertaCambioTrasEnvio(oferta)).toBe(false);
    const metadata = { oferta_enviada_huella: await huellaOferta(oferta) };
    expect(await ofertaCambioTrasEnvio({ ...oferta, metadata })).toBe(false);
    expect(await ofertaCambioTrasEnvio({ ...oferta, precio_total_ofertado: 1, metadata })).toBe(
      true
    );
  });
});
