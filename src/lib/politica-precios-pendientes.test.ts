import { expect, it } from 'vitest';
import {
  admitePreciosPendientes,
  POLITICA_PRECIOS_PENDIENTES,
} from './politica-precios-pendientes';

it.each([
  ['solo_enlace', true, false],
  ['nunca', false, false],
] as const)('política %s', (politica, enlace, carrito) => {
  expect(admitePreciosPendientes('enlace', politica)).toBe(enlace);
  expect(admitePreciosPendientes('carrito', politica)).toBe(carrito);
});

it('sin argumento aplica la política vigente', () => {
  expect(admitePreciosPendientes('enlace')).toBe(
    admitePreciosPendientes('enlace', POLITICA_PRECIOS_PENDIENTES)
  );
});
