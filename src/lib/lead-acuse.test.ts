import { describe, expect, it } from 'vitest';
import {
  captchaVerificado,
  debeEnviarAcuseCliente,
  nombreParaAcuse,
  nombreParaAcuseEvento,
  productosParaAcuse,
  variablesAcuseCliente,
  variablesAcuseCotizacion,
} from './lead-acuse';

const PLANTILLAS = {
  es: '<h2>Hola {{cliente_nombre}}</h2><p>Recibimos tu solicitud de presupuesto y te contactaremos en breve.</p><p><strong>Referencia:</strong> {{referencia}}</p><p><strong>Resumen solicitado:</strong></p><ul>{{items_html}}</ul><p><strong>Mensaje recibido:</strong></p><pre>{{mensaje}}</pre><p>Equipo I-ME</p>',
  en: '<h2>Hello {{cliente_nombre}}</h2><p>We received your quote request.</p><p><strong>Reference:</strong> {{referencia}}</p><p><strong>Request summary:</strong></p><ul>{{items_html}}</ul><p><strong>Message received:</strong></p><pre>{{mensaje}}</pre><p>I-ME Team</p>',
};
const render = (tpl: string, vars: Record<string, string>) =>
  tpl.replace(/\{\{(\w+)\}\}/g, (_, k: string) => vars[k] ?? '');

const base = { referencia: 'ref-1', nombre: 'Ana Pérez', campaign: 'esterilizacion', fecha: 'hoy' };

describe('nombreParaAcuse', () => {
  it.each([
    ['Ana Pérez', 'Ana Pérez'],
    ['  Ana   Pérez ', 'Ana Pérez'],
    ['Dr. Juan Pérez', 'Dr. Juan Pérez'],
    ['Dra.María Ñúñez', 'Dra. María Ñúñez'],
    ['Ing Luis Gómez Ruiz', 'Ing Luis Gómez'],
    ["Siobhán O'Neill", "Siobhán O'Neill"],
    ['Jean-Luc D’Arcy', 'Jean-Luc D’Arcy'],
    ['José María de la Cruz y Gómez', 'José María'],
    ['María del Carmen Ruiz', 'María'],
    ['Ana Pérez (Compras)', 'Ana Pérez'],
    ['Pérez, Juan', 'Pérez'],
    ['Pérez & Cía', 'Pérez'],
    ['Pérez - Compras', 'Pérez'],
    ['Clínica Norte S.A.S.', 'Clínica Norte'],
    ['Su cuenta vence hoy llame ya', 'Su cuenta'],
    ['Maximiliano Wolfeschlegelsteinhausen', 'Maximiliano'],
  ])('«%s» → «%s»', (nombre, saludo) => {
    expect(nombreParaAcuse(nombre)).toBe(saludo);
  });

  it.each([
    ['URL', 'Visita https://ejemplo.test'],
    ['URL tras un separador', 'Ana Pérez (https://ejemplo.test)'],
    ['dominio sin esquema', 'Ana ejemplo.test'],
    ['dominio tras un tratamiento', 'Dr.ejemplo.test'],
    ['dominio de una letra', 'Ana t.co'],
    ['dominio al final', 'Ana Pérez Gómez Ruiz, ejemplo.test'],
    ['punto de ancho completo', 'Ana Pérez Gómez ejemplo．test'],
    ['HTML', '<b>Ana</b>'],
    ['correo', 'Ana Pérez (ana@ejemplo.test)'],
    ['dígitos', 'Ana Pérez Gómez 3001234567'],
    ['salto de línea', 'Ana Pérez\nLlame ya'],
    ['tabulador', 'Ana\tPérez'],
    ['separador de línea Unicode', 'Ana\u2028Pérez'],
    ['caracteres invisibles', 'Ana\u202ePérez'],
    ['palabra desmedida', 'a'.repeat(31)],
    ['sólo tratamiento', 'Dr.'],
    ['sólo partículas', 'de la'],
    ['sólo signos', '(Compras)'],
    ['vacío', '   '],
    ['nulo', null],
  ])('sin nombre: %s', (_caso, nombre) => {
    expect(nombreParaAcuse(nombre)).toBe('');
  });
});

describe('debeEnviarAcuseCliente', () => {
  it('sólo con captcha verificado y correo', () => {
    expect(debeEnviarAcuseCliente({ email: 'a@b.co', metadata: { turnstile: 'verified' } })).toBe(
      true
    );
    expect(debeEnviarAcuseCliente({ email: null, metadata: { turnstile: 'verified' } })).toBe(
      false
    );
  });

  it.each([
    'optional_pdf_descarga',
    'optional_herramienta',
    'optional_proyectos',
    'not_configured',
  ])('sin acuse con captcha %s', turnstile => {
    expect(debeEnviarAcuseCliente({ email: 'a@b.co', metadata: { turnstile } })).toBe(false);
  });

  it('metadata ausente equivale a no verificado', () => {
    expect(captchaVerificado(null)).toBe(false);
  });
});

describe('variablesAcuseCliente', () => {
  it.each(['es', 'en'] as const)('la plantilla %s se lee completa y sin huecos', locale => {
    const html = render(PLANTILLAS[locale], variablesAcuseCliente({ ...base, locale }));
    expect(html).toContain('Ana Pérez');
    expect(html).toContain('ref-1');
    expect(html).toContain('esterilizacion');
    expect(html).toContain(
      locale === 'en' ? 'Your message was recorded' : 'Tu mensaje quedó registrado'
    );
    expect(html).not.toMatch(/<pre><\/pre>|<ul><\/ul>|\{\{/);
  });

  it('la campaña INVIMA lleva un resumen fijo', () => {
    const vars = variablesAcuseCliente({ ...base, campaign: 'invima_conocimiento', locale: 'es' });
    expect(vars.items_html).toBe('<li>Pre-diagnóstico INVIMA</li>');
  });

  it('un nombre no apto deja el saludo sin nombre', () => {
    const vars = variablesAcuseCliente({ ...base, nombre: 'ver ejemplo.test', locale: 'es' });
    const html = render(PLANTILLAS.es, vars);
    expect(html).toMatch(/<h2>Hola\s?<\/h2>/);
    expect(html).not.toMatch(/ {2}|Hola\s*,/);
  });

  it('los datos de contacto y empresa quedan vacíos aunque la plantilla los pida', () => {
    const vars = variablesAcuseCliente({ ...base, locale: 'es' });
    expect(render('{{empresa}}{{telefono}}{{cliente_email}}', vars)).toBe('');
  });
});

describe('nombreParaAcuseEvento', () => {
  it('saluda por el nombre sólo si el captcha se verificó', () => {
    expect(nombreParaAcuseEvento('Ana Pérez', { turnstile: 'verified' })).toBe('Ana Pérez');
    expect(nombreParaAcuseEvento('Ana Pérez', { turnstile: 'optional_evento' })).toBe('');
  });
});

describe('acuse de cotización', () => {
  const catalogo = new Map([
    ['x1', { sku: 'SKU-X1', especificaciones: [{ clave: 'Modelo', valor: 'MOD-X1' }, null] }],
  ]);
  const linea = { slug: 'x1', nombre: 'Cama X1', cantidad: 2, subtotal: 10 };

  it.each([
    ['sku-x1', 'SKU-X1'],
    [' MOD-X1 ', 'MOD-X1'],
    ['ver ejemplo.test', undefined],
  ])('modelo «%s» → %s', (modelo, esperado) => {
    const [r] = productosParaAcuse([{ ...linea, modelo }], catalogo, 'es');
    expect(r?.modelo).toBe(esperado);
    expect(r).toMatchObject({ nombre: 'Cama X1', cantidad: 2, subtotal: 10 });
  });

  it('deriva la ficha del slug y acota la moneda', () => {
    const url = 'https://i-me.com.co/?q=texto';
    const [r] = productosParaAcuse([{ ...linea, url, moneda: 'x.test' }], catalogo, 'en');
    expect(r?.url).toBe('https://i-me.com.co/en/products/x1/');
    expect(r?.moneda).toBe('COP');
  });

  it.each(['es', 'en'] as const)('la plantilla %s conserva referencia y productos', locale => {
    const html = render(
      PLANTILLAS[locale],
      variablesAcuseCotizacion({
        referencia: 'ref-1',
        nombre: 'Ana Pérez',
        locale,
        itemsHtml: '<li>2 x Cama X1</li>',
        total: '10',
        moneda: 'USD',
        fecha: 'hoy',
      })
    );
    for (const parte of ['Ana Pérez', 'ref-1', '2 x Cama X1']) expect(html).toContain(parte);
    expect(html).not.toMatch(/<pre><\/pre>|\{\{/);
  });
});
