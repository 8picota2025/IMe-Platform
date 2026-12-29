import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getModalidad, MODALIDADES_IMAGEN } from './modalidades';
import { slugsDotacion } from './dotacion-consultorio';
import { GARANTIA_PROPIETARIO } from './identidad-publica';
import { PROMO_IMAGEN_PADBOT_EN, PROMO_IMAGEN_PADBOT_ES } from './promo-imagen-padbot';
import { getCityLanding } from './city-landings';
import { getLocalizedPath } from '../i18n/utils';

const productos = JSON.parse(
  readFileSync(new URL('./mock-productos.json', import.meta.url), 'utf8')
) as Array<{ slug: string; activo: boolean; especificaciones?: Array<{ clave: string; valor: string }> }>;

const activos = new Set(productos.filter(producto => producto.activo).map(producto => producto.slug));

describe('contenido de imagen, dotación y Medellín', () => {
  it('publica la Resolución 1811 con fuentes oficiales y el CTA de proyecto', () => {
    const pagina = getModalidad(MODALIDADES_IMAGEN, 'rayos-x-digital');
    const texto = JSON.stringify(pagina);
    expect(texto).toContain('Resolución 1811 de 2025');
    expect(texto).toContain('6 de marzo de 2026');
    expect(texto).toContain('53.234');
    expect(pagina?.ctaPrimario_es).toBe('Solicite cotización de proyecto');
    expect(pagina?.notaCta_es).toMatch(/solo a solicitud/);
    expect(pagina?.enlaces?.some(enlace => enlace.href_es.includes('sala-rayos-x-licencia-colombia'))).toBe(
      true
    );
    expect(pagina?.mostrarGarantia).toBe(true);
    expect(pagina?.mostrarGarantiaAnticipo).toBe(true);
  });

  it('copia en la mamografía solo datos de la ficha DM166', () => {
    const pagina = getModalidad(MODALIDADES_IMAGEN, 'mamografia-digital');
    const dm166 = productos.find(
      producto => producto.slug === 'mamografo-digital-dm166-series-ref-dm166-angell'
    );
    expect(pagina?.tablaFichaSlug).toBe('mamografo-digital-dm166-series-ref-dm166-angell');
    expect(pagina?.ctaPrimario_es).toBe('Solicite cotización de proyecto');
    expect(pagina?.notaCta_es).toMatch(/videollamada técnica/i);
    expect(dm166?.especificaciones?.some(fila => fila.clave === 'Tomosíntesis DBT')).toBe(true);
    expect(dm166?.especificaciones?.some(fila => fila.valor.includes('840 mm'))).toBe(true);
  });

  it('no promete un modelo PadBot ni los dos robots', () => {
    for (const texto of [PROMO_IMAGEN_PADBOT_ES, PROMO_IMAGEN_PADBOT_EN]) {
      expect(texto).toMatch(/PadBot/);
      expect(texto).not.toMatch(/P2|X3|ambos|both/i);
    }
  });

  it('usa el texto exacto de garantía de fábrica', () => {
    expect(GARANTIA_PROPIETARIO.es).toBe(
      'La garantía de fábrica cubre reparación o reposición durante el primer año después de la compra. Además, ofrecemos servicio de reparación durante un mínimo de cinco años después de terminada la garantía.'
    );
  });

  it('la lista de dotación solo enlaza slugs activos y no enlaza oxímetro', () => {
    for (const slug of slugsDotacion()) {
      expect(activos.has(slug), slug).toBe(true);
      expect(slug).not.toMatch(/oximet/i);
    }
    const fuente = readFileSync(new URL('../components/DotacionChecklist.astro', import.meta.url), 'utf8');
    expect(fuente).toContain('Agregar a cotización');
    expect(fuente).toContain('Cotizar la lista completa');
    expect(fuente).toContain('Resolución 3100 de 2019');
    expect(fuente).not.toMatch(/href=.*oximet/i);
  });

  it('Medellín apunta a venta de equipos médicos y el hreflang de la lista nueva cierra', () => {
    const city = getCityLanding('medellin');
    expect(city?.title_es).toMatch(/Equipos médicos Medellín/);
    expect(city?.title_es).toMatch(/Venta de equipos médicos/);
    expect(city?.body_es.join(' ')).toContain('CR 43 A 1 50');
    expect(city?.body_es.join(' ')).toContain('+57 313 724 7353');
    expect(getLocalizedPath('/es/dotacion-consultorio-ips/', 'en')).toBe(
      '/en/clinic-equipment-checklist/'
    );
    expect(getLocalizedPath('/en/clinic-equipment-checklist/', 'es')).toBe(
      '/es/dotacion-consultorio-ips/'
    );
  });
});
