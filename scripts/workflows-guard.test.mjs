import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const DIR = new URL('../.github/workflows/', import.meta.url);
const workflows = readdirSync(DIR)
  .filter(name => /\.ya?ml$/.test(name))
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
      const conexiones = text.match(/open ftp:\/\/|lftp (--env-password )?-u /g) ?? [];
      const forzadas = text.match(/ftp:ssl-force true/g) ?? [];
      expect(forzadas.length, name).toBe(conexiones.length);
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

  it('los tests no reciben el token de Supabase', () => {
    const fn = get('deploy-supabase-functions.yml');
    expect(fn.indexOf('secrets.SUPABASE_ACCESS_TOKEN')).toBeGreaterThan(
      fn.indexOf('npm run test:edge')
    );
  });

  it('las vistas previas exigen la etiqueta "preview", y en bots solo al ponerla', () => {
    const preview = get('deploy-preview.yml').replace(/\s+/g, ' ');
    expect(preview).toContain(
      "(github.event.action == 'labeled' && github.event.label.name == 'preview') || (github.event.action != 'labeled' && github.event.pull_request.user.type != 'Bot' && contains(github.event.pull_request.labels.*.name, 'preview'))"
    );
    expect(preview).toContain("github.event.pull_request.state == 'open'");
    expect(preview).not.toContain('pull_request_review');
  });

  it('todo lo que escribe en Hostinger comparte una cola que no cancela', () => {
    const conFtp = workflows.filter(w => w.text.includes('secrets.HOSTINGER_FTP_PASSWORD'));
    expect(conFtp.length).toBeGreaterThanOrEqual(4);
    for (const { name, text } of conFtp) {
      expect(text, name).toMatch(
        /group: hostinger-ftp\n\s+queue: max\n\s+cancel-in-progress: false\n/
      );
    }
  });

  it('producción repite la subida una vez y falla si vuelve a cortarse', () => {
    const [, primera, segunda, ...mas] = get('deploy-prod.yml').split(
      'SamKirkland/FTP-Deploy-Action@'
    );
    expect(mas).toHaveLength(0);
    const opciones = uso =>
      uso
        .split(/\n\s*\n/)[0]
        .split('\n')
        .filter(linea => !linea.trim().startsWith('#'));
    expect(opciones(segunda)).toEqual(opciones(primera));
    expect(get('deploy-prod.yml').match(/continue-on-error: true/g)).toHaveLength(2); // subida e IndexNow
    expect(primera).toContain("if: steps.subida.outcome == 'failure'");
  });
});
