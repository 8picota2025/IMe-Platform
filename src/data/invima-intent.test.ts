import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getInvimaFabricantesCopy } from './invima-fabricantes-landing';
import { snippetConocimiento } from './conocimiento-snippets';
import {
  INVIMA_CHECKLIST_EN,
  INVIMA_CHECKLIST_ES,
  INVIMA_EN_PATHS,
  INVIMA_REGISTRATION_EN,
  INVIMA_TOPIC_EN,
  INVIMA_TOPIC_ES,
} from './invima-seo';

describe('intenciones INVIMA EN', () => {
  const guide = snippetConocimiento('registro-sanitario-invima-equipos-biomedicos', 'en')!;
  const checklist = snippetConocimiento('checklist-invima-compra-equipos-medicos', 'en')!;
  const service = getInvimaFabricantesCopy('en');
  const pages = [
    {
      path: INVIMA_EN_PATHS.hub,
      title: INVIMA_TOPIC_EN.title,
      h1: INVIMA_TOPIC_EN.h1,
      description: INVIMA_TOPIC_EN.description,
    },
    {
      path: INVIMA_EN_PATHS.guide,
      title: guide.title,
      h1: guide.h1,
      description: guide.description,
    },
    {
      path: INVIMA_EN_PATHS.service,
      title: service.title,
      h1: service.h1,
      description: service.description,
    },
    {
      path: INVIMA_EN_PATHS.checklist,
      title: checklist.title,
      h1: checklist.h1,
      description: checklist.description,
    },
  ];

  it('deja una canónica propia y un title, H1 y meta distintos', () => {
    expect(new Set(pages.map(page => page.path)).size).toBe(4);
    expect(new Set(pages.map(page => page.title)).size).toBe(4);
    expect(new Set(pages.map(page => page.h1)).size).toBe(4);
    expect(new Set(pages.map(page => page.description)).size).toBe(4);
    for (const page of pages) {
      expect(page.title.length).toBeLessThanOrEqual(60);
      expect(page.description.length).toBeLessThanOrEqual(155);
      expect(page.description).not.toMatch(/\d{4,}/);
    }
    expect(service.title).toBe(INVIMA_REGISTRATION_EN.title);
    expect(checklist.title).toBe(INVIMA_CHECKLIST_EN.title);
  });

  it('responde arriba sin tarifas, plazos ni números de registro nuevos', () => {
    for (const answer of [INVIMA_TOPIC_ES.answer, INVIMA_TOPIC_EN.answer]) {
      const words = answer.split(/\s+/).length;
      expect(words).toBeGreaterThanOrEqual(40);
      expect(words).toBeLessThanOrEqual(70);
      expect(answer).not.toMatch(/\d{4,}/);
    }
    expect(INVIMA_TOPIC_ES.answer.toLowerCase()).toContain('la aprobación no se garantiza');
    expect(INVIMA_TOPIC_EN.answer.toLowerCase()).toContain('approval is not guaranteed');
    expect(INVIMA_CHECKLIST_ES.description.toLowerCase()).toContain('comprador');
  });

  it('la migración de artículos repite los H2 de los borradores', () => {
    const sql = readFileSync(
      new URL(
        '../../supabase/migrations/20261210143000_invima_respuestas_directas.sql',
        import.meta.url
      ),
      'utf8'
    );
    const guideMd = readFileSync(
      new URL(
        './conocimiento-borradores/registro-sanitario-invima-equipos-biomedicos.md',
        import.meta.url
      ),
      'utf8'
    );
    const checklistMd = readFileSync(
      new URL(
        './conocimiento-borradores/checklist-invima-compra-equipos-medicos.md',
        import.meta.url
      ),
      'utf8'
    );
    for (const heading of [
      '¿Cómo se clasifica el riesgo de un dispositivo médico en Colombia?',
      'How is a medical device’s risk class set in Colombia?',
      '¿Qué número de registro debo pedir por modelo?',
      'What registration number should I request for each model?',
    ]) {
      expect(guideMd + checklistMd).toContain(heading);
      expect(sql).toContain(heading);
    }
    expect(sql).toContain('TODO_CLIENTE');
    expect(sql.toLowerCase()).not.toMatch(/usd\s*\d|cop\s*\d|\$\s*\d{2,}/);
  });
});
