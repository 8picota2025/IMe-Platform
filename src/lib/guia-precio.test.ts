import { describe, expect, it } from 'vitest';
import {
  FRASE_DESFIBRILADOR,
  FRASE_ECG_12C,
  textoDocumentacionInvima,
  textoPrecioGuia,
} from './guia-precio';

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
      textoDocumentacionInvima('electrocardiografo-ref-ecg-12c-advanced', 'es'),
      textoDocumentacionInvima('desfibrilador-bifasico-con-monitor', 'es'),
      textoDocumentacionInvima('autoclave-horizontal-ref-5075-tuttnauer', 'es'),
    ];
    for (const frase of frases) {
      expect(frase).not.toMatch(/registro INVIMA vigente|registrado ante INVIMA/i);
      expect(frase).not.toMatch(/\d{4}DM-/);
    }
    expect(textoDocumentacionInvima('monitor-de-paciente-ref-s12-biolight', 'es')).toBe(
      'Biolight S12. La documentación regulatoria INVIMA de la referencia se confirma en la cotización.'
    );
    expect(textoDocumentacionInvima('electrocardiografo-ref-ecg-12c-advanced', 'es')).toBe(
      FRASE_ECG_12C.es
    );
    expect(textoDocumentacionInvima('desfibrilador-bifasico-con-monitor', 'es')).toBe(
      FRASE_DESFIBRILADOR.es
    );
    expect(FRASE_DESFIBRILADOR.es).not.toMatch(/Saikang|Biolight|Advanced|Zoll|Philips/i);
  });
});
