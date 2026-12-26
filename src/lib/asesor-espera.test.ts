import { describe, expect, it } from 'vitest';

import en from '../i18n/en.json';
import es from '../i18n/es.json';
import {
  ASESOR_WEB_ACK_DELAY_MS,
  ASESOR_WEB_PROGRESS_AFTER_MS,
  mensajeAcuseWeb,
  mensajeProgresoWeb,
  textoEsperaWeb,
} from './asesor-espera';
import { WHATSAPP_HOLDING_AFTER_MS, WHATSAPP_HOLDING_MIN_GAP_MS } from './whatsapp-espera';

describe('espera del chat web IMEIA', () => {
  it('acusa de inmediato, muy por debajo de 3 s y sin reutilizar la cadencia de WhatsApp', () => {
    expect(ASESOR_WEB_ACK_DELAY_MS).toBe(0);
    expect(ASESOR_WEB_ACK_DELAY_MS).toBeLessThan(1_000);
    expect(ASESOR_WEB_PROGRESS_AFTER_MS).toBeGreaterThanOrEqual(25_000);
    expect(ASESOR_WEB_PROGRESS_AFTER_MS).toBeLessThanOrEqual(30_000);
    expect(WHATSAPP_HOLDING_AFTER_MS).toBe(60_000);
    expect(WHATSAPP_HOLDING_MIN_GAP_MS).toBe(180_000);
  });

  it('muestra un acuse claro en español e inglés, no un ellipsis', () => {
    expect(mensajeAcuseWeb('es')).toBe(
      'Recibido, estoy revisando nuestro catálogo para responderte…'
    );
    expect(mensajeAcuseWeb('en')).toBe("Got it, I'm checking our catalog to answer you…");
    expect(mensajeAcuseWeb('es')).not.toBe('…');
    expect(es.asesor.acuse_espera).toBe(mensajeAcuseWeb('es'));
    expect(en.asesor.acuse_espera).toBe(mensajeAcuseWeb('en'));
    expect(es.asesor.espera_progreso).toBe(mensajeProgresoWeb('es'));
    expect(en.asesor.espera_progreso).toBe(mensajeProgresoWeb('en'));
  });

  it('mantiene el acuse al enviar y actualiza el aviso si la respuesta tarda más de 25–30 s', () => {
    expect(textoEsperaWeb('es', 0)).toBe(mensajeAcuseWeb('es'));
    expect(textoEsperaWeb('es', 2_999)).toBe(mensajeAcuseWeb('es'));
    expect(textoEsperaWeb('en', ASESOR_WEB_PROGRESS_AFTER_MS - 1)).toBe(mensajeAcuseWeb('en'));
    expect(textoEsperaWeb('es', ASESOR_WEB_PROGRESS_AFTER_MS)).toBe(mensajeProgresoWeb('es'));
    expect(textoEsperaWeb('en', 45_000)).toBe(mensajeProgresoWeb('en'));
    expect(mensajeProgresoWeb('es')).not.toBe(mensajeAcuseWeb('es'));
    expect(mensajeProgresoWeb('en')).not.toBe(mensajeAcuseWeb('en'));
  });
});
