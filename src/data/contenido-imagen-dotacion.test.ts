import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { slugsDotacion } from './dotacion-consultorio';
import { getLocalizedPath } from '../i18n/utils';

const productos = JSON.parse(
  readFileSync(new URL('./mock-productos.json', import.meta.url), 'utf8')
) as Array<{ slug: string; activo: boolean }>;

const activos = new Set(productos.filter(producto => producto.activo).map(producto => producto.slug));

describe('lista de dotación IPS', () => {
  it('solo enlaza slugs activos y no enlaza oxímetro', () => {
    for (const slug of slugsDotacion()) {
      expect(activos.has(slug), slug).toBe(true);
      expect(slug).not.toMatch(/oximet/i);
    }
    const fuente = readFileSync(
      new URL('../components/DotacionChecklist.astro', import.meta.url),
      'utf8'
    );
    expect(fuente).toContain('Agregar a cotización');
    expect(fuente).toContain('Cotizar la lista completa');
    expect(fuente).toContain('Resolución 3100 de 2019');
    expect(fuente).toContain('IVA 19 %');
    expect(fuente).toContain('Entrega en menos de 10 días hábiles');
    expect(fuente).not.toMatch(/href=.*oximet/i);
  });

  it('el hreflang de la lista nueva cierra en ambos idiomas', () => {
    expect(getLocalizedPath('/es/dotacion-consultorio-ips/', 'en')).toBe(
      '/en/clinic-equipment-checklist/'
    );
    expect(getLocalizedPath('/en/clinic-equipment-checklist/', 'es')).toBe(
      '/es/dotacion-consultorio-ips/'
    );
  });
});
