import { describe, expect, it } from 'vitest';
import { leerCredencialesFormalizar } from './formalizar-page';

describe('leerCredencialesFormalizar', () => {
  it('reads id and t from the query string', () => {
    expect(leerCredencialesFormalizar('?id=abc-123&t=tok_1')).toEqual({
      id: 'abc-123',
      token: 'tok_1',
    });
  });

  it('accepts the amp;t key from HTML-entity email paste', () => {
    expect(leerCredencialesFormalizar('id=q1&amp;t=secret')).toEqual({
      id: 'q1',
      token: 'secret',
    });
  });

  it('trims and returns empty strings when missing', () => {
    expect(leerCredencialesFormalizar('')).toEqual({ id: '', token: '' });
    expect(leerCredencialesFormalizar('?id=%20&t=%20x%20')).toEqual({ id: '', token: 'x' });
  });
});
