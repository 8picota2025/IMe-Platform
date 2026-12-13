import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const raiz = join(import.meta.dirname, '..', 'supabase');
const fuentes = readdirSync(join(raiz, 'functions'), { recursive: true })
  .map(String)
  .filter(f => f.endsWith('.ts') && !f.endsWith('test.ts'));

describe('auth de Edge Functions', () => {
  it('solo service-auth.ts interpreta el role de un JWT', () => {
    const infractores = fuentes.filter(f => {
      if (f.endsWith('service-auth.ts')) return false;
      const codigo = readFileSync(join(raiz, 'functions', f), 'utf8');
      return (
        /jwtRole|startsWith\('sb_secret_/.test(codigo) || /atob\([^;]*replace\(\/-\/g/.test(codigo)
      );
    });
    expect(fuentes.length).toBeGreaterThan(40);
    expect(infractores).toEqual([]);
  });

  it('validar-transferencia exige JWT verificado en el gateway', () => {
    const config = readFileSync(join(raiz, 'config.toml'), 'utf8');
    expect(config).toMatch(/\[functions\.validar-transferencia\]\s*\nverify_jwt = true/);
  });
});
