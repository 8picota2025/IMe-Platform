import { describe, expect, it } from 'vitest';
import {
  checkoutPathForDocument,
  readPdpCartItem,
  readPdpQuantity,
} from './pdp-commerce-clicks';

describe('checkoutPathForDocument', () => {
  it('routes English locales to /en/checkout/', () => {
    expect(checkoutPathForDocument('en')).toBe('/en/checkout/');
    expect(checkoutPathForDocument('en-US')).toBe('/en/checkout/');
  });

  it('routes Spanish and unknown locales to /es/checkout/', () => {
    expect(checkoutPathForDocument('es')).toBe('/es/checkout/');
    expect(checkoutPathForDocument('es-CO')).toBe('/es/checkout/');
    expect(checkoutPathForDocument('')).toBe('/es/checkout/');
  });
});

describe('readPdpCartItem', () => {
  it('reads slug, name, price and stock from data attributes', () => {
    const btn = {
      dataset: {
        addCarrito: 'pulse',
        nombre: 'Pulse Ox',
        precio: '60829',
        moneda: 'COP',
        stock: '4',
      },
    } as unknown as HTMLElement;
    expect(readPdpCartItem(btn)).toEqual({
      slug: 'pulse',
      nombre: 'Pulse Ox',
      precio: 60829,
      moneda: 'COP',
      stock: 4,
    });
  });

  it('rejects incomplete or non-numeric price payloads', () => {
    expect(readPdpCartItem(null)).toBeNull();
    expect(
      readPdpCartItem({
        dataset: { addCarrito: 'x', nombre: 'X', precio: 'nope' },
      } as unknown as HTMLElement)
    ).toBeNull();
    expect(
      readPdpCartItem({
        dataset: { addCarrito: '', nombre: 'X', precio: '10' },
      } as unknown as HTMLElement)
    ).toBeNull();
  });
});

describe('readPdpQuantity', () => {
  it('reads the visible stepper output and clamps bad values', () => {
    const root = {
      querySelector: () => ({ value: '3', textContent: '3' }),
    } as unknown as ParentNode;
    expect(readPdpQuantity(root)).toBe(3);

    const empty = {
      querySelector: () => ({ value: '0', textContent: '0' }),
    } as unknown as ParentNode;
    expect(readPdpQuantity(empty)).toBe(1);

    const missing = { querySelector: () => null } as unknown as ParentNode;
    expect(readPdpQuantity(missing)).toBe(1);
  });
});
