import { describe, expect, it } from 'vitest';
import { mapQuoteRow } from './quote-api';

describe('mapQuoteRow', () => {
  it('mapea fila mínima de producción (sin numero/created_by)', () => {
    const quote = mapQuoteRow({
      id: '11111111-1111-4111-8111-111111111111',
      estado: 'nueva',
      nombre: 'Ana',
      email: 'ana@clinic.co',
      telefono: '300',
      moneda: 'COP',
      productos: [
        {
          slug: 'demo',
          nombre: 'Equipo demo',
          cantidad: 1,
          precio_unitario: 0,
          subtotal: 0,
          moneda: 'COP',
        },
      ],
      condiciones: '',
      campaign: 'pwa-comercial',
      landing_path: '/comercial',
    });
    expect(quote.editable).toBe(true);
    expect(quote.origen).toBe('pwa');
    expect(quote.numero).toBeNull();
    expect(quote.incompleta).toBe(true);
    expect(quote.cuenta_recaudo).toBeNull();
    expect(quote.condicion_pago).toBeNull();
    expect(quote.nota_correo).toBeNull();
  });

  it('mapea la nota visible del correo y no usa notas internas', () => {
    const quote = mapQuoteRow({
      id: '44444444-4444-4444-8444-444444444444',
      estado: 'nueva',
      nombre: 'Ana',
      email: 'ana@clinic.co',
      telefono: '300',
      moneda: 'COP',
      productos: [],
      condiciones: 'Entrega',
      nota_correo: 'Los repuestos irán después.',
      notas_internas: 'Llamar al proveedor',
    });
    expect(quote.nota_correo).toBe('Los repuestos irán después.');
    expect(quote).not.toHaveProperty('notas_internas');
  });

  it('sin total guardado muestra el total con IVA, no el neto', () => {
    const fila = {
      id: '55555555-5555-4555-8555-555555555555',
      moneda: 'COP',
      productos: [
        { slug: 'a', nombre: 'A', cantidad: 2, precio_unitario: 100_000, tratamiento_iva: '19' },
        { slug: 'b', nombre: 'B', cantidad: 1, precio_unitario: 100_000, tratamiento_iva: '5' },
        { slug: 'c', nombre: 'C', cantidad: 1, precio_unitario: null },
      ],
    };
    expect(mapQuoteRow(fila).precio_total_ofertado).toBe(343_000);
    expect(mapQuoteRow({ ...fila, impuestos_incluidos: true }).precio_total_ofertado).toBe(300_000);
    expect(mapQuoteRow({ ...fila, precio_total_ofertado: 5 }).precio_total_ofertado).toBe(5);
  });

  it('recupera numero, PDF y error desde metadata en esquema legado', () => {
    const quote = mapQuoteRow({
      id: '22222222-2222-4222-8222-222222222222',
      estado: 'respondida',
      nombre: 'Luis',
      email: 'luis@clinic.co',
      telefono: '301',
      moneda: 'COP',
      productos: [],
      metadata: {
        numero_presupuesto: 'IME-Q-2026-000042',
        pdf_storage_path: '22222222-2222-4222-8222-222222222222/1.pdf',
        pdf_revision: 1,
        quote_send_error: 'MAILER_API_KEY no configurada',
      },
    });
    expect(quote.numero).toBe('IME-Q-2026-000042');
    expect(quote.pdf_storage_path).toContain('/1.pdf');
    expect(quote.pdf_revision).toBe(1);
    expect(quote.send_error).toContain('MAILER_API_KEY');
  });

  it('guarda la cuenta de recaudo y la condición de pago', () => {
    const quote = mapQuoteRow({
      id: '33333333-3333-4333-8333-333333333333',
      estado: 'nueva',
      nombre: 'Ana',
      email: 'ana@clinic.co',
      telefono: '300',
      moneda: 'USD',
      cuenta_recaudo: 'davivienda_sa',
      condicion_pago: '35% / 35% / 30%',
      productos: [],
      condiciones: 'Entrega',
    });
    expect(quote.cuenta_recaudo).toBe('davivienda_sa');
    expect(quote.condicion_pago).toBe('35% / 35% / 30%');
    expect(quote.moneda).toBe('USD');
  });
});
