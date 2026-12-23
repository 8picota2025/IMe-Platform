import { expect, it } from 'vitest';
import {
  admitePreciosPendientes,
  POLITICA_PRECIOS_PENDIENTES,
} from './politica-precios-pendientes';

it.each([
  ['permitir', true],
  ['nunca', false],
] as const)('política %s', (politica, admite) => {
  expect(admitePreciosPendientes(politica)).toBe(admite);
});

it('la política vigente no bloquea el pago (decisión del propietario, 2026-12-22)', () => {
  expect(POLITICA_PRECIOS_PENDIENTES).toBe('permitir');
  expect(admitePreciosPendientes()).toBe(true);
});
