import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { programarSentry } from './sentry-diferido';

class VentanaFalsa extends EventTarget {}
const esperar = () => new Promise(resolve => setTimeout(resolve, 0));

function evento(tipo: string, datos: Record<string, unknown>): Event {
  return Object.assign(new Event(tipo), datos);
}

describe('Sentry en diferido', () => {
  let ventana: VentanaFalsa;
  const iniciarSentry = vi.fn();

  beforeEach(() => {
    ventana = new VentanaFalsa();
    iniciarSentry.mockReset();
    vi.stubGlobal('window', ventana);
    vi.stubGlobal('document', { readyState: 'loading' });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('no descarga nada hasta que la página ha cargado', async () => {
    const cargar = vi.fn(async () => ({ iniciarSentry }));
    programarSentry('dsn', cargar);
    await esperar();
    expect(cargar).not.toHaveBeenCalled();
  });

  it('un error temprano adelanta la descarga y se envía al arrancar', async () => {
    const cargar = vi.fn(async () => ({ iniciarSentry }));
    programarSentry('dsn', cargar);
    const error = new Error('temprano');
    const rechazo = new Error('promesa');
    ventana.dispatchEvent(evento('error', { error, message: 'temprano' }));
    ventana.dispatchEvent(evento('unhandledrejection', { reason: rechazo }));
    await esperar();
    expect(cargar).toHaveBeenCalledTimes(1);
    expect(iniciarSentry).toHaveBeenCalledWith('dsn', [
      { error, tipo: 'onerror' },
      { error: rechazo, tipo: 'onunhandledrejection' },
    ]);
  });

  it('si la descarga falla, el siguiente error reintenta y no pierde el primero', async () => {
    const cargar = vi
      .fn()
      .mockRejectedValueOnce(new Error('sin red'))
      .mockResolvedValue({ iniciarSentry });
    programarSentry('dsn', cargar);
    ventana.dispatchEvent(evento('error', { error: 'uno', message: 'uno' }));
    await esperar();
    ventana.dispatchEvent(evento('error', { error: 'dos', message: 'dos' }));
    await esperar();
    expect(iniciarSentry.mock.calls[0]?.[1]).toHaveLength(2);
  });
});
