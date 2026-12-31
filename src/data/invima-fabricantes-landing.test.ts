import { describe, expect, it } from 'vitest';
import { copyLandingInvima } from './invima-landing-copy-resolver';

describe('landing comercial INVIMA', () => {
  it('ES y EN enlazan las guías de su idioma y no prometen aprobación', () => {
    const es = copyLandingInvima('es');
    const en = copyLandingInvima('en');
    expect(es.guides.map(item => item.href)).toEqual([
      '/es/conocimiento/registro-sanitario-invima-equipos-biomedicos/',
      '/es/conocimiento/clasificacion-riesgo-dispositivos-medicos/',
    ]);
    expect(en.guides.map(item => item.href)).toEqual([
      '/en/knowledge/invima-registration-biomedical-equipment/',
      '/en/medical-device-classification-colombia/',
    ]);
    expect(es.guides[0]?.title).toBe('Guía: verificar el registro INVIMA de un equipo');
    expect(en.guides[0]?.title).toBe("Guide: how to verify a device's INVIMA registration");
    expect(es.guides.map(item => item.title).join(' ')).not.toMatch(
      /Registro sanitario INVIMA de equipos biomédicos/
    );
    expect(en.guides.map(item => item.title).join(' ')).not.toMatch(
      /INVIMA registration for biomedical equipment/
    );
    expect(es.faqs.length).toBeGreaterThanOrEqual(6);
    expect(es.faqs.length).toBeLessThanOrEqual(8);
    expect(en.faqs.length).toBeGreaterThanOrEqual(6);
    expect(en.faqs.length).toBeLessThanOrEqual(8);
    expect(
      es.faqs.some(item => item.a.includes('INVIMA expide el registro a nombre del titular'))
    ).toBe(true);
    const blob = JSON.stringify({ es, en });
    expect(blob).not.toMatch(/Envigado|Equitronic|Northern|Monnal|Crius|\bT75\b/i);
    expect(blob).not.toMatch(/100\s*%|aprobación garantizada|guaranteed approval/i);
  });
});
