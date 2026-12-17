import { describe, expect, it } from 'vitest';
import {
  patronesSinCarroSiEsterilizador,
  tipoSaikangPorFuente,
} from './lib/saikang-clasificacion.mjs';

describe('clasificación Saikang SDL-D0450', () => {
  it('no trata «tabletop sterilizer» como tablet ni como carro informático', () => {
    const source = 'sdl-d0450 tabletop sterilizer esterilizador de mesa';
    expect(tipoSaikangPorFuente(source)).toBe('Esterilizador de mesa');
    expect(/tablet/.test('tabletop')).toBe(true);
    expect(/\btablet\b/.test('tabletop')).toBe(false);
  });

  it('sigue reconociendo un tablet que sí es carro informático', () => {
    expect(tipoSaikangPorFuente('clinical tablet workstation')).toBe('Carro informático clínico');
  });

  it('no aplica el perfil de carro clínico a un esterilizador', () => {
    const patrones = ['cama|bed', 'carro|trolley|cart', 'monitor|patient monitor'];
    expect(patronesSinCarroSiEsterilizador('Tabletop Sterilizer SDL-D0450', patrones)).toEqual([
      'cama|bed',
      'monitor|patient monitor',
    ]);
    expect(patronesSinCarroSiEsterilizador('Carro de anestesia SK-AT', patrones)).toEqual(patrones);
  });
});
