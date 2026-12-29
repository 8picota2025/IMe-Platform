import { describe, expect, it } from 'vitest';
import { getInvimaFabricantesCopy } from './invima-fabricantes-landing';

describe('invima-fabricantes-landing', () => {
  it('el pilar enlaza las guías de clasificación y plazos, y publica la sección de titular', () => {
    const es = getInvimaFabricantesCopy('es');
    const en = getInvimaFabricantesCopy('en');
    expect(es.relatedGuides.map(item => item.href)).toEqual(
      expect.arrayContaining([
        '/es/conocimiento/clasificacion-riesgo-dispositivos-medicos/',
        '/es/conocimiento/renovacion-modificacion-registro-invima/',
      ])
    );
    expect(en.relatedGuides.map(item => item.href)).toEqual(
      expect.arrayContaining([
        '/en/medical-device-classification-colombia/',
        '/en/invima-registration-timelines-renewals/',
      ])
    );
    expect(en.holderTitle).toBe('Registration holder and importer');
    expect(en.holderCta).toBe('Request a regulatory assessment');
    expect(es.holderBody[0]).toContain('artículo 20, literales c y j');
    expect(es.holderBody[0]).toContain('artículo 25, literales c y f');
    expect(en.holderBody[0]).toContain('article 20, literals c and j');
    expect(es.holderBody.join(' ')).not.toMatch(/apoderado/i);
    expect(en.holderBody.join(' ')).not.toMatch(/attorney|legal representative in Colombia/i);
    expect(es.holderBody.join(' ')).not.toMatch(/2020EBC|2023DM|2021DM/);
  });
});
