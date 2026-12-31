import { describe, expect, it } from 'vitest';
import { getLocalizedPath } from './utils';

describe('getLocalizedPath · Centro de Conocimiento', () => {
  it('traduce las páginas de tema en los dos sentidos', () => {
    expect(getLocalizedPath('/en/knowledge/topic/monitoreo-uci/', 'es')).toBe(
      '/es/conocimiento/tema/monitoreo-uci/'
    );
    expect(getLocalizedPath('/es/conocimiento/tema/monitoreo-uci', 'en')).toBe(
      '/en/knowledge/topic/monitoreo-uci/'
    );
  });

  it('un artículo mantiene su slug', () => {
    expect(getLocalizedPath('/es/conocimiento/guia-monitores/', 'en')).toBe(
      '/en/knowledge/guia-monitores/'
    );
  });

  it('los slugs EN de las guías INVIMA pasan a inglés', () => {
    expect(
      getLocalizedPath('/es/conocimiento/registro-sanitario-invima-equipos-biomedicos/', 'en')
    ).toBe('/en/knowledge/invima-registration-biomedical-equipment/');
    expect(getLocalizedPath('/en/knowledge/invima-checklist-buying-medical-equipment/', 'es')).toBe(
      '/es/conocimiento/checklist-invima-compra-equipos-medicos/'
    );
    expect(getLocalizedPath('/en/knowledge/topic/invima-regulation/', 'es')).toBe(
      '/es/conocimiento/tema/invima-regulacion/'
    );
  });

  it('publicar ↔ publish sigue funcionando', () => {
    expect(getLocalizedPath('/en/knowledge/publish', 'es')).toBe('/es/conocimiento/publicar/');
  });
});

describe('getLocalizedPath · secciones que empiezan por es o en', () => {
  it('no recorta esterilizacion al traducir el pie', () => {
    expect(getLocalizedPath('/esterilizacion', 'en')).toBe('/en/sterilization/');
    expect(getLocalizedPath('/esterilizacion', 'es')).toBe('/es/esterilizacion/');
    expect(getLocalizedPath('/es/esterilizacion/autoclaves-hospitalarios/', 'en')).toBe(
      '/en/sterilization/autoclaves-hospitalarios/'
    );
  });
});

describe('getLocalizedPath · carrito, cuenta, pago y cotización', () => {
  it('carrito ↔ cart (antes daba /en/carrito/ y /es/cart/, ambas 404)', () => {
    expect(getLocalizedPath('/es/carrito/', 'en')).toBe('/en/cart/');
    expect(getLocalizedPath('/en/cart/', 'es')).toBe('/es/carrito/');
  });

  it('cuenta ↔ account', () => {
    expect(getLocalizedPath('/es/cuenta/', 'en')).toBe('/en/account/');
    expect(getLocalizedPath('/en/account/', 'es')).toBe('/es/cuenta/');
  });

  it('las páginas de resultado de pago traducen sección y slug', () => {
    expect(getLocalizedPath('/es/pago/exito/', 'en')).toBe('/en/payment/success/');
    expect(getLocalizedPath('/en/payment/failure/', 'es')).toBe('/es/pago/fallo/');
    expect(getLocalizedPath('/es/pago/pendiente/', 'en')).toBe('/en/payment/pending/');
    expect(getLocalizedPath('/en/payment/result/', 'es')).toBe('/es/pago/resultado/');
  });

  it('cotizacion/formalizar ↔ quote/formalize', () => {
    expect(getLocalizedPath('/es/cotizacion/formalizar/', 'en')).toBe('/en/quote/formalize/');
    expect(getLocalizedPath('/en/quote/formalize/', 'es')).toBe('/es/cotizacion/formalizar/');
  });
});

describe('getLocalizedPath · subpáginas INVIMA del clúster', () => {
  it('clasificación EN ↔ conocimiento ES', () => {
    expect(getLocalizedPath('/en/medical-device-classification-colombia/', 'es')).toBe(
      '/es/conocimiento/clasificacion-riesgo-dispositivos-medicos/'
    );
    expect(
      getLocalizedPath('/es/conocimiento/clasificacion-riesgo-dispositivos-medicos', 'en')
    ).toBe('/en/medical-device-classification-colombia/');
  });

  it('plazos EN ↔ renovación ES', () => {
    expect(getLocalizedPath('/en/knowledge/invima-registration-renewal-modification/', 'es')).toBe(
      '/es/conocimiento/renovacion-modificacion-registro-invima/'
    );
    expect(
      getLocalizedPath('/es/conocimiento/renovacion-modificacion-registro-invima/', 'en')
    ).toBe('/en/knowledge/invima-registration-renewal-modification/');
  });
});

describe('getLocalizedPath · landing INVIMA fabricantes', () => {
  it('registro-sanitario-invima-fabricantes ↔ medical-device-registration-colombia', () => {
    expect(getLocalizedPath('/es/registro-sanitario-invima-fabricantes/', 'en')).toBe(
      '/en/medical-device-registration-colombia/'
    );
    expect(getLocalizedPath('/en/medical-device-registration-colombia/', 'es')).toBe(
      '/es/registro-sanitario-invima-fabricantes/'
    );
  });
});
