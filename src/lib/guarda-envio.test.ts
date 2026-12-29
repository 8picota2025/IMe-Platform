import { describe, it, expect } from 'vitest';
import {
  contieneNoEnviar,
  verificarEnvioPermitido,
} from '../../supabase/functions/_shared/guarda-envio.ts';

describe('guarda-envio', () => {
  it('detecta NO ENVIAR con tildes, mayúsculas y separadores', () => {
    for (const t of [
      'no enviar',
      'NO ENVÍAR',
      'No-enviar aún',
      'NO_ENVIAR',
      'NO ENVIA',
      'NO ENVIARLA',
      'NO ENVIARLO',
    ])
      expect(contieneNoEnviar(t)).toBe(true);
    expect(contieneNoEnviar('enviar al cliente')).toBe(false);
  });

  it('no confunde notas de envío parcial con la marca NO ENVIAR', () => {
    // nota_correo / condiciones naturales: el kill switch SQL debe usar el mismo
    // anclaje de palabra; un prefijo ENVIA bloqueaba "enviaremos" tras el correo.
    for (const t of [
      'No enviaremos los repuestos en esta cotización; van en una segunda.',
      'No envían el monitor aún',
      'no enviare mañana',
      'NO ENVIADO',
      'reenviaremos la factura',
    ])
      expect(contieneNoEnviar(t)).toBe(false);
    expect(
      verificarEnvioPermitido({
        condiciones: 'ok',
        nota_correo: 'No enviaremos los repuestos en esta cotización; van en una segunda.',
      }).ok
    ).toBe(true);
  });

  it('permite enviar sin aprobación y sigue bloqueando NO ENVIAR', () => {
    expect(verificarEnvioPermitido({ condiciones: 'ok' }).ok).toBe(true);
    const marcado = verificarEnvioPermitido({
      condiciones: 'NO ENVIAR',
      aprobado_por: 'shoky',
      aprobado_at: '2026-10-31',
    });
    expect(marcado.ok).toBe(false);
    if (!marcado.ok) expect(marcado.code).toBe('NO_ENVIAR_MARCADO');
    expect(
      verificarEnvioPermitido({
        condiciones: 'ok',
        aprobado_por: 'shoky',
        aprobado_at: '2026-10-31',
      }).ok
    ).toBe(true);
  });
  it('bloquea NO ENVIAR también en la nota del correo', () => {
    expect(verificarEnvioPermitido({ condiciones: 'ok', nota_correo: 'NO ENVIAR' }).ok).toBe(false);
  });
});
