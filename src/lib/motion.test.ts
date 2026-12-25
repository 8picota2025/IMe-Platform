import { afterEach, describe, expect, it, vi } from 'vitest';
import { abrirDrawer, cerrarDrawer } from './motion';

const elemento = (transform: string) =>
  ({ style: { transform, opacity: '0' } }) as unknown as HTMLElement;

const conMovimientoReducido = (matches: boolean) =>
  vi.stubGlobal('window', { matchMedia: () => ({ matches }) });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock('gsap');
  vi.restoreAllMocks();
});

describe('paneles laterales (carrito y cotización)', () => {
  it('coloca el panel en pantalla con movimiento reducido', async () => {
    conMovimientoReducido(true);
    const panel = elemento('translate(100%, 0px)');
    const fondo = elemento('');
    await abrirDrawer(panel, fondo);
    // '' no basta: devolvería el control al translateX(100%) del CSS.
    expect(panel.style.transform).toBe('none');
    expect(fondo.style.opacity).toBe('');
  });

  it('coloca el panel en pantalla si GSAP no carga', async () => {
    conMovimientoReducido(false);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.doMock('gsap', () => {
      throw new Error('sin red');
    });
    const panel = elemento('');
    await abrirDrawer(panel, null);
    expect(panel.style.transform).toBe('none');
  });

  it('cierra al momento con movimiento reducido', async () => {
    conMovimientoReducido(true);
    const alTerminar = vi.fn();
    await cerrarDrawer(elemento('none'), null, alTerminar);
    expect(alTerminar).toHaveBeenCalledOnce();
  });
});
