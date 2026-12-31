import { describe, expect, it } from 'vitest';
import { copyLandingInvima } from './invima-landing-copy-resolver';

describe('landing comercial INVIMA', () => {
  it('ES y EN enlazan las guías de su idioma y no prometen aprobación', () => {
    const es = copyLandingInvima('es');
    const en = copyLandingInvima('en');
    expect(es.guides.map(item => item.href)).toEqual(
      expect.arrayContaining([
        '/es/conocimiento/clasificacion-riesgo-dispositivos-medicos/',
        '/es/conocimiento/renovacion-modificacion-registro-invima/',
      ])
    );
    expect(en.guides.map(item => item.href)).toEqual(
      expect.arrayContaining([
        '/en/medical-device-classification-colombia/',
        '/en/knowledge/invima-registration-renewal-modification/',
        '/en/knowledge/topic/invima-regulation/',
      ])
    );
    expect(es.faqs.some(item => item.a.includes('No. I-ME prepara'))).toBe(true);
    expect(
      en.faqs.some(item => /does not promise approval|do not promise approval/i.test(item.a))
    ).toBe(true);
    const blob = JSON.stringify({ es, en });
    expect(blob).not.toMatch(/Envigado|Equitronic|Northern|Monnal|Crius|\bT75\b/i);
    expect(blob).not.toMatch(/100\s*%|aprobación garantizada|guaranteed approval/i);
  });
});
