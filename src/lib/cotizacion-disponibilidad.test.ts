import { describe, expect, it } from 'vitest';
import { lineasNoDisponibles } from './cotizacion-disponibilidad';

const fichas = new Map([
  ['cama', { activo: true, disponible: true }],
  ['agotada', { activo: true, disponible: false }],
  ['borrador', { activo: false, disponible: true }],
  ['sin-dato', {}],
]);
const linea = (slug: string, nombre = slug) => ({ slug, nombre });

describe('lineasNoDisponibles', () => {
  it('señala solo lo que el proveedor marcó como no disponible', () => {
    expect(
      lineasNoDisponibles([linea('cama'), linea('agotada', 'Silla X'), linea('sin-dato')], fichas)
    ).toEqual(['Silla X']);
  });

  it('un producto sin publicar se puede cotizar: el asesor lo crea inactivo', () => {
    expect(lineasNoDisponibles([linea('borrador')], fichas)).toEqual([]);
  });

  it('una línea libre, sin ficha de catálogo, no se bloquea', () => {
    expect(lineasNoDisponibles([linea('no-existe'), linea('')], fichas)).toEqual([]);
  });
});
