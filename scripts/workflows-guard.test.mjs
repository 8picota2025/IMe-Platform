import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const DIR = new URL('../.github/workflows/', import.meta.url);
const workflows = readdirSync(DIR)
  .filter(name => name.endsWith('.yml'))
  .map(name => ({ name, text: readFileSync(new URL(name, DIR), 'utf8') }));
const get = name => workflows.find(w => w.name === name).text;

describe('workflows de despliegue', () => {
  it('toda subida con FTP-Deploy-Action va por FTPS y con destino que existe', () => {
    for (const { name, text } of workflows) {
      const usos = text.split('SamKirkland/FTP-Deploy-Action@').slice(1);
      for (const uso of usos) {
        expect(uso, name).toMatch(/^[0-9a-f]{40}\b/);
        expect(uso, name).toContain('protocol: ftps');
        expect(uso, name).not.toContain('HOSTINGER_PREPROD_PATH');
      }
    }
  });

  it('ningún script FTP cae a texto plano ni desactiva la verificación', () => {
    for (const { name, text } of workflows) {
      expect(text, name).not.toMatch(/ftplib\.FTP\(/);
      expect(text, name).not.toContain('ssl:verify-certificate no');
      if (/\blftp\b/.test(text)) expect(text, name).toContain('ftp:ssl-force true');
    }
  });

  it('producción prueba antes de migrar y migra antes de publicar', () => {
    const prod = get('deploy-prod.yml');
    const pos = ['npm run test', 'supabase db push', 'npm run build', 'FTP-Deploy-Action'].map(s =>
      prod.indexOf(s)
    );
    expect(pos.every(p => p > 0)).toBe(true);
    expect([...pos].sort((a, b) => a - b)).toEqual(pos);
  });

  it('un cambio en src/lib redespliega las Edge Functions, sin cancelar a medias', () => {
    const fn = get('deploy-supabase-functions.yml');
    expect(fn).toContain("- 'src/lib/**'");
    expect(fn).toContain('cancel-in-progress: false');
    expect(fn.indexOf('npm run test:edge')).toBeLessThan(fn.indexOf('supabase secrets set'));
    expect(fn.indexOf('npm run test:edge')).toBeGreaterThan(0);
  });

  it('las vistas previas de bots exigen la etiqueta "preview"', () => {
    const preview = get('deploy-preview.yml');
    expect(preview).toContain("github.event.pull_request.user.type != 'Bot'");
    expect(preview).toContain("contains(github.event.pull_request.labels.*.name, 'preview')");
  });
});
