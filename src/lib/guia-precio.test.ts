import { describe, expect, it } from 'vitest';
import { textoDocumentacionInvima, textoPrecioGuia } from './guia-precio';

describe('guías de modelos y precio', () => {
  it('sin precio dice bajo cotización y no promete plazo', () => {
    expect(textoPrecioGuia(null, 'COP', 'es')).toBe('Bajo cotización');
    expect(textoPrecioGuia(0, 'COP', 'es')).toBe('Bajo cotización');
    expect(textoPrecioGuia(1500000, 'COP', 'es')).toContain('IVA 19 %');
    expect(textoPrecioGuia(1500000, 'COP', 'es')).not.toMatch(/día|entrega/i);
  });

  it('no publica número de registro ni afirma registro vigente', () => {
    const frases = [
      textoDocumentacionInvima('monitor-de-paciente-ref-s12-biolight', 'es'),
      textoDocumentacionInvima('monitor-modular-de-paciente-ref-pm-200m-advanced', 'es'),
      textoDocumentacionInvima('autoclave-horizontal-ref-5075-tuttnauer', 'es'),
    ];
    for (const frase of frases) {
      expect(frase).not.toMatch(/registro INVIMA vigente|registrado ante INVIMA/i);
      expect(frase).not.toMatch(/\d{4}DM-/);
    }
    expect(textoDocumentacionInvima('monitor-de-paciente-ref-s12-biolight', 'es')).toBe(
      'Biolight S12. La documentación regulatoria INVIMA de la referencia se confirma en la cotización.'
    );
    expect(textoDocumentacionInvima('monitor-modular-de-paciente-ref-pm-200m-advanced', 'es')).toBe(
      'Advanced PM-200M. La documentación regulatoria INVIMA de la referencia se confirma en la cotización.'
    );
  });
});
