/**
 * Pago de cotizaciones de extremo a extremo con red simulada: PostgREST en
 * memoria, Wompi, Stripe y Siigo de mentira. Ejecuta las funciones reales.
 */
import { createClient } from '@supabase/supabase-js';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import type * as Politica from './politica-precios-pendientes';

const URL_BASE = 'https://proyecto.supabase.test';
const CLAVE = 'clave-de-prueba';
const ENTORNO: Record<string, string> = {
  SUPABASE_URL: URL_BASE,
  SITE_URL: 'https://sitio.test',
  MAILER_INTERNAL: 'equipo@ime.test',
  SIIGO_USERNAME: 'u',
  SIIGO_PARTNER_ID: 'ime',
  SIIGO_DOCUMENT_TYPE_ID: '1',
  SIIGO_SELLER_ID: '1',
  SIIGO_PAYMENT_TYPE_ID: '1',
  SIIGO_ACCOUNT_GROUP_ID: '1',
  SIIGO_TAX_MAP: '{"19":1,"0":2}',
};
/** Toda clave o secreto vale lo mismo: aquí nada sale a la red. */
const variable = (clave: string) =>
  ENTORNO[clave] ??
  (/^(SUPABASE|WOMPI|STRIPE|SIIGO|MAILER_API)_.*(KEY|SECRET)$/.test(clave) ? CLAVE : undefined);

// El original importa supabase-js con `npm:`, que Node no resuelve.
vi.mock('../../supabase/functions/_shared/supabase-server.ts', () => ({
  getServerSupabase: () =>
    createClient(URL_BASE, 'clave', { auth: { persistSession: false, autoRefreshToken: false } }),
}));

vi.mock('../../supabase/functions/_shared/render-quote-pdf.ts', () => ({
  renderQuotePdf: async () => new Uint8Array([1]),
}));
const politica = vi.hoisted(() => ({ valor: 'permitir' }));
vi.mock('./politica-precios-pendientes.ts', async importar => {
  const real = await importar<typeof Politica>();
  return {
    ...real,
    admitePreciosPendientes: () =>
      real.admitePreciosPendientes(politica.valor as Politica.PoliticaPreciosPendientes),
  };
});

// ── PostgREST en memoria ─────────────────────────────────────
type Fila = Record<string, unknown>;
let bd: Record<string, Fila[]>;
const UNICOS: Record<string, string[][]> = {
  pedidos: [['id'], ['referencia_pasarela']],
  eventos_pago: [['proveedor_pago', 'event_id']],
  facturas_electronicas: [['pedido_id']],
  clientes: [['email']],
  pedido_eventos: [['id']],
};
let reloj = 0;
const ahora = () => new Date(Date.now() + reloj++).toISOString();
const json = (cuerpo: unknown, status = 200) =>
  new Response(cuerpo === null ? null : JSON.stringify(cuerpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

function cumple(fila: Fila, columna: string, expr: string): boolean {
  if (expr.startsWith('not.')) return !cumple(fila, columna, expr.slice(4));
  const punto = expr.indexOf('.');
  const op = expr.slice(0, punto);
  const valor = expr.slice(punto + 1);
  const [campo = '', clave] = columna.split('->>');
  const actual = (clave ? (fila[campo] as Fila | null)?.[clave] : fila[campo]) ?? null;
  if (op === 'is') return valor === 'null' ? actual === null : String(actual) === valor;
  if (actual === null) return false;
  if (op === 'eq') return String(actual) === valor;
  if (op === 'neq') return String(actual) !== valor;
  if (op === 'in') {
    const lista = valor.slice(1, -1).split(',');
    return lista.map(v => v.replace(/^"|"$/g, '')).includes(String(actual));
  }
  throw new Error(`filtro no simulado: ${columna}=${expr}`);
}

async function postgrest(tabla: string, req: Request, url: URL): Promise<Response> {
  const filas = (bd[tabla] ??= []);
  const filtros = [...url.searchParams].filter(
    ([k]) => !['select', 'on_conflict', 'columns', 'limit', 'order', 'offset'].includes(k)
  );
  const coinciden = () => filas.filter(f => filtros.every(([k, v]) => cumple(f, k, v)));
  const objeto = (req.headers.get('accept') ?? '').includes('pgrst.object');
  const responder = (res: Fila[], status = 200) => {
    const copia = structuredClone(res);
    if (!objeto) return json(copia, status);
    return copia.length === 1
      ? json(copia[0], status)
      : json({ code: 'PGRST116', details: `Results contain ${copia.length} rows` }, 406);
  };
  const representa = (req.headers.get('prefer') ?? '').includes('return=representation');

  if (req.method === 'GET') {
    const limite = Number(url.searchParams.get('limit') ?? Infinity);
    return responder(coinciden().slice(0, limite));
  }
  if (req.method === 'DELETE') {
    const fuera = coinciden();
    bd[tabla] = filas.filter(f => !fuera.includes(f));
    return representa ? responder(fuera) : json(null, 204);
  }
  const cuerpo = await req.json();
  if (req.method === 'PATCH') {
    const tocadas = coinciden();
    for (const f of tocadas) Object.assign(f, structuredClone(cuerpo), { updated_at: ahora() });
    return representa ? responder(tocadas) : json(null, 204);
  }
  const nuevas: Fila[] = [];
  const conflicto = url.searchParams.get('on_conflict')?.split(',');
  for (const nueva of (Array.isArray(cuerpo) ? cuerpo : [cuerpo]) as Fila[]) {
    const igual = (cols: string[]) =>
      filas.find(f => cols.every(c => nueva[c] != null && f[c] === nueva[c]));
    const previa = conflicto ? igual(conflicto) : undefined;
    if (previa) {
      Object.assign(previa, nueva, { updated_at: ahora() });
      nuevas.push(previa);
      continue;
    }
    if ((UNICOS[tabla] ?? []).some(cols => igual(cols))) {
      return json({ code: '23505', message: 'duplicate key' }, 409);
    }
    const fila = { id: crypto.randomUUID(), updated_at: ahora(), ...structuredClone(nueva) };
    filas.push(fila);
    nuevas.push(fila);
  }
  return representa ? responder(nuevas, 201) : json(null, 201);
}

// ── Pasarelas y Siigo ────────────────────────────────────────
/** Transacciones por referencia; 'caida' simula que Wompi no responde. */
let wompi: Record<string, Array<Fila & { status: string }>> | 'caida';
let sesiones: Record<
  string,
  { status: string; payment_status: string; importe: number; pedido: string; articulos: number[] }
>;
let facturasSiigo: number;
let siigoFalla: boolean;
let emisionesAutomaticas: string[];
/** Respuesta de Siigo al crear la factura. */
let siigoResponde: Fila;
let correos: Array<{ to: string; subject: string; clave: string }>;
let avisosCliente: string[];
let consumos: number;
/** Devuelve una respuesta para simular el fallo de una petición concreta. */
let falla: ((metodo: string, ruta: string) => boolean) | null;
/** Se ejecuta justo antes de atender una petición: simula algo que ocurre a la vez. */
let antes: ((metodo: string, ruta: string) => void) | null;
/** Falla solo la enésima petición que coincida (1 = la primera). */
function fallarEn(metodo: string, texto: string, n = 1) {
  let vistas = 0;
  falla = (m, ruta) => m === metodo && ruta.includes(texto) && ++vistas === n;
}

async function redSimulada(entrada: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const req = new Request(entrada, init);
  const url = new URL(req.url);
  antes?.(req.method, decodeURIComponent(url.pathname + url.search));
  if (falla?.(req.method, decodeURIComponent(url.pathname + url.search))) {
    return json({ code: 'XX000', message: 'fallo simulado' }, 500);
  }
  if (url.hostname === 'api.resend.com') {
    const { to, subject } = (await req.json()) as { to: string | string[]; subject: string };
    const clave = req.headers.get('idempotency-key') ?? '';
    if (clave && correos.some(c => c.clave === clave)) return json({ id: 'repetido' });
    correos.push({ to: [to].flat().join(), subject, clave });
    return json({ id: 'correo' });
  }
  if (url.origin === URL_BASE) {
    if (url.pathname === '/functions/v1/notificar-cliente') {
      const aviso = (await req.json()) as { a_estado: string };
      avisosCliente.push(aviso.a_estado);
      return json({ ok: true });
    }
    if (url.pathname === '/rest/v1/rpc/consumir_stock_reservas_pedido') {
      consumos += 1;
      return json(1);
    }
    if (url.pathname.endsWith('/rpc/ensure_cotizacion_numero')) return json('IME-Q-2026-0001');
    if (url.pathname.endsWith('/rpc/claim_cotizacion_send')) return json([{ pdf_revision: 1 }]);
    if (url.pathname.startsWith('/rest/v1/rpc/')) return json([]);
    if (url.pathname === '/auth/v1/user') return json({ id: ASESOR, email: 'asesor@ime.test' });
    if (url.pathname.startsWith('/rest/v1/')) {
      return await postgrest(url.pathname.slice('/rest/v1/'.length), req, url);
    }
    if (url.pathname === '/functions/v1/emitir-factura-dian') {
      emisionesAutomaticas.push(((await req.json()) as { pedido_id: string }).pedido_id);
      return json({ ok: true });
    }
    if (url.pathname.startsWith('/storage/v1/')) return json({ Key: 'x', Id: 'x' });
    return json({}, 401);
  }
  if (url.hostname.includes('wompi')) {
    if (wompi === 'caida') return json({ error: {} }, 503);
    const reference = url.searchParams.get('reference') ?? '';
    const base = { reference, currency: 'COP', amount_in_cents: 119_000 };
    return json({ data: (wompi[reference] ?? []).map(t => ({ ...base, ...t })) });
  }
  if (url.hostname === 'api.stripe.com') {
    if (req.method === 'POST') {
      const datos = new URLSearchParams(await req.text());
      const id = `cs_test_${Object.keys(sesiones).length + 1}`;
      let importe = 0;
      const articulos: number[] = [];
      for (let i = 0; datos.has(`line_items[${i}][quantity]`); i += 1) {
        const unidad = Number(datos.get(`line_items[${i}][price_data][unit_amount]`));
        articulos.push(unidad);
        importe += Number(datos.get(`line_items[${i}][quantity]`)) * unidad;
      }
      const pedido = datos.get('client_reference_id') ?? '';
      sesiones[id] = { status: 'open', payment_status: 'unpaid', importe, pedido, articulos };
      return json({ id, url: `https://checkout.stripe.com/c/pay/${id}` });
    }
    const id = url.pathname.split('/').pop() ?? '';
    const sesion = sesiones[id];
    if (!sesion) return json({}, 404);
    const { importe, pedido, status, payment_status } = sesion;
    return json({
      id,
      status,
      payment_status,
      amount_total: importe,
      currency: 'usd',
      client_reference_id: pedido,
    });
  }
  if (url.hostname.includes('siigo')) {
    if (url.pathname.endsWith('/auth')) return json({ access_token: 't' });
    if (url.pathname.endsWith('/invoices')) {
      facturasSiigo += 1;
      await new Promise(r => setTimeout(r, 5));
      if (siigoFalla) return json({}, 504);
      return json(siigoResponde);
    }
    return json({ results: [{ id: '1', code: 'P', identification: '900' }] });
  }
  return json({});
}

// ── Funciones reales ─────────────────────────────────────────
type Handler = (req: Request) => Promise<Response>;
const funciones: Record<string, Handler> = {};
beforeAll(async () => {
  vi.stubGlobal('fetch', redSimulada);
  for (const nivel of ['log', 'info', 'warn', 'error'] as const) {
    vi.spyOn(console, nivel).mockImplementation(() => undefined);
  }
  for (const nombre of [
    'crear-pago',
    'formalizar-cotizacion',
    'webhook-wompi',
    'webhook-stripe',
    'consultar-pedido',
    'emitir-factura-dian',
    'convertir-cotizacion-pedido',
    'comercial-cotizacion',
    'enviar-cotizacion',
    'webhook-bold',
    'validar-transferencia',
  ]) {
    vi.stubGlobal('Deno', {
      env: { get: variable },
      serve: (h: Handler) => {
        funciones[nombre] = h;
      },
    });
    const ruta = new URL(`../../supabase/functions/${nombre}/index.ts`, import.meta.url).pathname;
    await import(/* @vite-ignore */ ruta);
  }
}, 60_000);
afterAll(async () => {
  // Telemetría y CRM van sin esperar: que terminen antes de retirar los dobles.
  await new Promise(r => setTimeout(r, 50));
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const assertEquals = (real: unknown, esperado: unknown, detalle?: string) =>
  expect(real, detalle).toEqual(esperado);
const assertNotEquals = (real: unknown, otro: unknown) => expect(real).not.toEqual(otro);
const assert = (valor: unknown) => expect(valor).toBeTruthy();

async function llamar(nombre: string, cuerpo: unknown, headers: Record<string, string> = {}) {
  const res = await funciones[nombre]!(
    new Request(`${URL_BASE}/functions/v1/${nombre}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(cuerpo),
    })
  );
  const datos = (await res.json()) as Fila & { error?: { code?: string } };
  return { status: res.status, datos, code: datos.error?.code };
}

const hex = async (texto: string) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto)))]
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

const COT = 'a0000000-0000-4000-8000-000000000001';
const TOKEN = 'token-de-prueba';
const ASESOR = 'b0000000-0000-4000-8000-000000000001';
const acceso = { cotizacion_id: COT, token: TOKEN };

async function sembrar(cotizacion: Fila = {}, productos: Fila[] = []) {
  wompi = {};
  sesiones = {};
  facturasSiigo = 0;
  siigoFalla = false;
  emisionesAutomaticas = [];
  siigoResponde = { id: 's1', name: 'FV-1', stamp: { status: 'Accepted', cufe: 'c1' } };
  correos = [];
  avisosCliente = [];
  consumos = 0;
  falla = null;
  antes = null;
  politica.valor = 'permitir';
  bd = {
    admin_profiles: [
      { user_id: ASESOR, email: 'asesor@ime.test', rol: 'ventas', activo: true, nombre: 'Asesor' },
    ],
    productos,
    solicitudes_cotizacion: [
      {
        id: COT,
        numero: 'IME-Q-2026-0001',
        estado: 'enviada',
        pedido_id: null,
        nombre: 'Ana Prueba',
        email: 'compras@hospital.test',
        telefono: '+573001112233',
        condiciones: 'Pago anticipado',
        mercado: 'CO',
        moneda: 'COP',
        impuestos_incluidos: false,
        precio_total_ofertado: 1190,
        productos: [
          { slug: 'cama', nombre: 'Cama', cantidad: 1, precio_unitario: 1000, moneda: 'COP' },
        ],
        formalizacion_token_hash: await hex(TOKEN),
        formalizacion_token_expira_at: '2999-01-01T00:00:00Z',
        ...cotizacion,
      },
    ],
  };
}
const cot = () => bd.solicitudes_cotizacion![0]!;
const pedidos = () => bd.pedidos ?? [];
const pedido = (id: unknown) => pedidos().find(p => p.id === id)!;
const eventos = (tipo: string) => (bd.pedido_eventos ?? []).filter(e => e.tipo === tipo);

const iniciar = () =>
  llamar('formalizar-cotizacion', {
    ...acceso,
    action: 'iniciar_pago_wompi',
    consentimiento_datos: true,
  });
const transferir = (extra: Fila = {}) =>
  llamar('formalizar-cotizacion', {
    ...acceso,
    action: 'registrar_transferencia',
    consentimiento_datos: true,
    comprobante_base64: btoa('pdf'),
    comprobante_mime: 'application/pdf',
    ...extra,
  });
const pagarCarrito = (extra: Fila = {}) =>
  llamar('crear-pago', {
    cotizacion_id: COT,
    formalizacion_token: acceso.token,
    cliente: {
      nombre: 'Ana',
      apellido: 'Prueba',
      email: 'compras@hospital.test',
      telefono: '+573001112233',
    },
    mercado: 'CO',
    consentimiento_datos: true,
    ...extra,
  });

async function webhook(
  referencia: unknown,
  status: string,
  tx = `tx-${referencia}`,
  funcion = 'webhook-wompi'
) {
  const transaction = { id: tx, reference: referencia, status };
  return await llamar(funcion, {
    event: 'transaction.updated',
    data: { transaction },
    timestamp: 1,
    signature: {
      properties: ['transaction.id', 'transaction.status'],
      checksum: await hex(`${tx}${status}1${CLAVE}`),
    },
  });
}
/** Deja la transacción en Wompi y envía su webhook. */
async function pagar(referencia: unknown, status = 'APPROVED') {
  if (wompi === 'caida') wompi = {};
  wompi[String(referencia)] = [{ status }];
  return await webhook(referencia, status);
}

async function webhookStripe(sesion: string, pedidoId: unknown) {
  const cuerpo = {
    id: `evt_${sesion}`,
    type: 'checkout.session.completed',
    data: { object: { id: sesion, client_reference_id: pedidoId } },
  };
  const t = Math.floor(Date.now() / 1000);
  const texto = (v: string) => new TextEncoder().encode(v);
  const clave = await crypto.subtle.importKey(
    'raw',
    texto(CLAVE),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const firma = await crypto.subtle.sign('HMAC', clave, texto(`${t}.${JSON.stringify(cuerpo)}`));
  const v1 = [...new Uint8Array(firma)].map(b => b.toString(16).padStart(2, '0')).join('');
  return await llamar('webhook-stripe', cuerpo, { 'stripe-signature': `t=${t},v1=${v1}` });
}

const caso = it;

// ── Fallo temporal de verificación ───────────────────────────
caso('Wompi caído: 503, pedido intacto y el reenvío confirma una sola vez', async () => {
  await sembrar();
  const { datos } = await iniciar();
  wompi = 'caida';
  assertEquals((await webhook(datos.pedido_id, 'APPROVED')).status, 503);
  assertEquals(pedido(datos.pedido_id).estado, 'pendiente');
  assertEquals(bd.eventos_pago![0]!.procesado, false);

  assertEquals((await pagar(datos.pedido_id)).status, 200);
  assertEquals(pedido(datos.pedido_id).estado, 'pagado');
  assertEquals(bd.eventos_pago![0]!.procesado, true);
  await pagar(datos.pedido_id);
  await webhook(datos.pedido_id, 'APPROVED', 'otra-tx');
  assertEquals(eventos('pago_confirmado').length, 1);
});

caso('PENDING no cierra el evento: la aprobación posterior entra', async () => {
  await sembrar();
  const { datos } = await iniciar();
  await pagar(datos.pedido_id, 'PENDING');
  assertEquals(pedido(datos.pedido_id).estado, 'pendiente');
  await pagar(datos.pedido_id);
  assertEquals(pedido(datos.pedido_id).estado, 'pagado');
});

caso('un reenvío no devuelve a pagado un pedido ya enviado', async () => {
  await sembrar();
  const { datos } = await iniciar();
  pedido(datos.pedido_id).estado = 'enviado';
  await pagar(datos.pedido_id);
  assertEquals(pedido(datos.pedido_id).estado, 'enviado');
  assertEquals(eventos('pago_confirmado').length, 0);
});

caso('consultar-pedido no guarda el fallo y rescata error_verificacion', async () => {
  await sembrar();
  const { datos } = await iniciar();
  const consultar = () => llamar('consultar-pedido', { referencia: datos.pedido_id });
  wompi = 'caida';
  assertEquals((await consultar()).status, 200);
  assertEquals(pedido(datos.pedido_id).estado, 'pendiente');
  pedido(datos.pedido_id).estado = 'error_verificacion';
  wompi = { [String(datos.pedido_id)]: [{ status: 'APPROVED' }] };
  await consultar();
  assertEquals(pedido(datos.pedido_id).estado, 'pagado');
  assertEquals(cot().estado, 'convertida');
});

// ── Importe de la oferta ─────────────────────────────────────
caso('crear-pago cobra el total con IVA de la oferta, sin envío ni catálogo', async () => {
  await sembrar({}, [{ id: 'p1', slug: 'cama', precio_regular: 5, activo: true }]);
  bd.tarifas_envio = [{ activo: true, departamentos: [], tarifa: 500, gratis_desde: null }];
  const { status, datos } = await pagarCarrito();
  assertEquals(status, 200, JSON.stringify(datos));
  const p = pedidos()[0]!;
  assertEquals([p.total, p.envio_total, p.moneda], [1190, 0, 'COP']);
  assert(String(datos.checkout_url).includes('amount-in-cents=119000'));
});

caso('oferta exenta en USD: Stripe cobra el total exacto', async () => {
  await sembrar({
    mercado: 'INTL',
    moneda: 'USD',
    precio_total_ofertado: 99.99,
    productos: [
      {
        slug: 'x',
        nombre: 'X',
        cantidad: 3,
        precio_unitario: 33.33,
        moneda: 'USD',
        tratamiento_iva: 'exento',
      },
    ],
  });
  // El mercado del formulario no decide: manda la oferta.
  assertEquals((await pagarCarrito({ mercado: 'CO' })).status, 200);
  assertEquals(pedidos()[0]!.proveedor_pago, 'stripe');
  assertEquals(sesiones['cs_test_1']!.importe, 9999);
  // Repetir devuelve la misma sesión.
  const otra = await pagarCarrito();
  assert(String(otra.datos.checkout_url).endsWith('cs_test_1'));
  assertEquals([pedidos().length, Object.keys(sesiones).length], [1, 1]);
});

caso('total que no coincide con el enviado: no cobra y remite al asesor', async () => {
  await sembrar({ precio_total_ofertado: 1000 });
  const { status, code, datos } = await pagarCarrito();
  assertEquals([status, code], [422, 'OFERTA_TOTAL_NO_COINCIDE']);
  assert(/asesor/.test(JSON.stringify(datos)));
  assertEquals(pedidos().length, 0);
});

caso('cotización marcada NO ENVIAR: crear-pago no cobra', async () => {
  await sembrar({ notas_internas: 'NO ENVIAR' });
  assertEquals((await pagarCarrito()).status, 409);
  assertEquals(pedidos().length, 0);
});

caso('enlace vencido: no cobra', async () => {
  await sembrar({ formalizacion_token_expira_at: '2020-01-01T00:00:00Z' });
  assertEquals((await pagarCarrito()).code, 'TOKEN_EXPIRADO');
  assertEquals((await iniciar()).code, 'TOKEN_EXPIRADO');
});

// ── Reintento desde el mismo enlace ──────────────────────────
caso('abandonar no quema el enlace; la cotización se convierte al aprobarse', async () => {
  await sembrar();
  const primero = await iniciar();
  assertEquals(cot().estado, 'enviada');
  assertEquals((await llamar('formalizar-cotizacion', acceso)).status, 200);
  const segundo = await iniciar();
  assertEquals(segundo.datos.pedido_id, primero.datos.pedido_id);
  await pagar(primero.datos.pedido_id);
  assertEquals([cot().estado, cot().pedido_id], ['convertida', primero.datos.pedido_id]);
  assertNotEquals((await iniciar()).status, 200);
  assertNotEquals((await transferir()).status, 200);
});

caso('tarjeta rechazada: pedido nuevo; aprobación tardía del primero lo cancela', async () => {
  await sembrar();
  const uno = (await iniciar()).datos.pedido_id;
  await pagar(uno, 'DECLINED');
  const dos = (await iniciar()).datos.pedido_id;
  assertNotEquals(dos, uno);
  wompi = { [String(uno)]: [{ status: 'DECLINED' }, { status: 'APPROVED' }] };
  await webhook(uno, 'APPROVED', 'tx-tardia');
  assertEquals([pedido(uno).estado, pedido(dos).estado], ['pagado', 'cancelado']);
  assertEquals([cot().estado, cot().pedido_id], ['convertida', uno]);

  // Y si el segundo también se paga, queda registrado como posible doble pago.
  await pagar(dos);
  assertEquals(pedido(dos).estado, 'pagado');
  assertEquals(cot().pedido_id, uno);
  assertEquals(eventos('pago_duplicado_por_revisar').length, 1);
  assertEquals(eventos('pago_confirmado').length, 1);
});

caso('dos inicios a la vez dejan un solo pedido vivo', async () => {
  await sembrar();
  const r = await Promise.all([iniciar(), iniciar(), iniciar()]);
  const ok = r.filter(x => x.status === 200);
  assert(ok.length >= 1);
  assertEquals(new Set(ok.map(x => x.datos.pedido_id)).size, 1);
  assertEquals(pedidos().length, 1);
  assertEquals(cot().pedido_id, pedidos()[0]!.id);
});

caso('dos aprobaciones a la vez: una liquida y la otra queda por revisar', async () => {
  await sembrar();
  const uno = (await iniciar()).datos.pedido_id;
  await pagar(uno, 'DECLINED');
  const dos = (await iniciar()).datos.pedido_id;
  wompi = { [String(uno)]: [{ status: 'APPROVED' }], [String(dos)]: [{ status: 'APPROVED' }] };
  const r = await Promise.all([webhook(uno, 'APPROVED', 'a'), webhook(dos, 'APPROVED', 'b')]);
  for (const x of r) {
    if (x.status !== 200) assertEquals(x.status, 500);
  }
  await webhook(uno, 'APPROVED', 'a');
  await webhook(dos, 'APPROVED', 'b');
  assertEquals([pedido(uno).estado, pedido(dos).estado], ['pagado', 'pagado']);
  assertEquals(eventos('pago_confirmado').length, 1);
  assertEquals(eventos('pago_duplicado_por_revisar').length, 1);
});

caso('pago aprobado sin webhook: el reintento no cobra y lo confirma', async () => {
  await sembrar();
  const uno = (await iniciar()).datos.pedido_id;
  wompi = { [String(uno)]: [{ status: 'APPROVED' }] };
  assertEquals((await iniciar()).code, 'PAGO_YA_RECIBIDO');
  assertEquals(pedido(uno).estado, 'pagado');
});

caso('pago en curso o Wompi caído: no se abre otro cobro', async () => {
  await sembrar();
  const uno = (await iniciar()).datos.pedido_id;
  wompi = { [String(uno)]: [{ status: 'PENDING' }] };
  assertEquals((await iniciar()).code, 'PAGO_EN_PROCESO');
  assertEquals((await transferir()).code, 'PAGO_EN_PROCESO');
  wompi = 'caida';
  assertEquals((await iniciar()).status, 503);
  assertEquals(pedidos().length, 1);
});

caso('transferencia tras un pago abandonado: cierra el intento en línea', async () => {
  await sembrar();
  const uno = (await iniciar()).datos.pedido_id;
  const { status, datos } = await transferir();
  assertEquals(status, 200, JSON.stringify(datos));
  assertEquals(pedido(uno).estado, 'cancelado');
  assertEquals([cot().estado, cot().pedido_id], ['convertida', datos.pedido_id]);
  await pagar(uno);
  assertEquals(eventos('pago_duplicado_por_revisar').length, 1);
});

caso('cobro firmado con el número IME-Q se recupera y liquida', async () => {
  await sembrar();
  await pagar('IME-Q-2026-0001');
  assertEquals(pedidos().length, 1);
  assertEquals([pedidos()[0]!.estado, pedidos()[0]!.total], ['pagado', 1190]);
  assertEquals(cot().estado, 'convertida');
});

// ── Disponibilidad ───────────────────────────────────────────
caso('producto no disponible: ningún camino cobra', async () => {
  await sembrar({}, [{ id: 'p1', slug: 'cama', activo: true, disponible: false }]);
  const vista = await llamar('formalizar-cotizacion', acceso);
  for (const r of [vista, await iniciar(), await transferir(), await pagarCarrito()]) {
    assertEquals([r.status, r.code], [422, 'PRODUCTO_NO_DISPONIBLE_TEMPORAL']);
  }
  assertEquals(pedidos().length, 0);
});

caso('producto sin publicar (activo=false) se puede pagar', async () => {
  await sembrar({}, [{ id: 'p1', slug: 'cama', activo: false, disponible: true }]);
  assertEquals((await iniciar()).status, 200);
});

// ── Factura electrónica ──────────────────────────────────────
const FISCAL = {
  solicitar_factura_electronica: true,
  tipo_documento: 'NIT',
  numero_documento: '900123456',
  tipo_persona: 'juridica',
  razon_social: 'Hospital Prueba',
  email_facturacion: 'facturas@hospital.test',
  direccion_facturacion: {
    direccion: 'Calle 1',
    ciudad: 'Bogota',
    departamento: 'Bogota D.C.',
    codigo_postal: '110111',
  },
};
const emitir = (id: unknown, extra: Fila = {}) =>
  llamar(
    'emitir-factura-dian',
    { pedido_id: id, force_live: true, ...extra },
    { Authorization: `Bearer ${CLAVE}` }
  );

caso('factura: no sin pago, automática al pagar y una sola con llamadas a la vez', async () => {
  await sembrar();
  const creado = await pagarCarrito({ fiscal: FISCAL });
  assertEquals(creado.status, 200, JSON.stringify(creado.datos));
  const id = pedidos()[0]!.id;
  const totales = (pedido(id).metadata as { dian_draft: { totales: Fila } }).dian_draft.totales;
  assertEquals(totales.total, 1190);

  assertEquals((await emitir(id)).code, 'PEDIDO_NO_PAGADO');
  await pagar(id);
  assertEquals(emisionesAutomaticas, [id]);

  const r = await Promise.all([emitir(id), emitir(id), emitir(id)]);
  assertEquals(r.filter(x => x.status === 200).length, 1, JSON.stringify(r));
  assertEquals(facturasSiigo, 1);
  const repetida = await emitir(id, { confirmar_reemision: true });
  assertEquals([repetida.datos.ya_emitida, repetida.datos.numero_factura], [true, 'FV-1']);
  assertEquals(facturasSiigo, 1);
});

caso('factura: resultado incierto de Siigo exige confirmar', async () => {
  await sembrar();
  await pagarCarrito({ fiscal: FISCAL });
  const id = pedidos()[0]!.id;
  await pagar(id);
  siigoFalla = true;
  assertEquals((await emitir(id)).status, 500);
  siigoFalla = false;
  assertEquals((await emitir(id)).code, 'REEMISION_REQUIERE_CONFIRMACION');
  assertEquals(facturasSiigo, 1);
  assertEquals((await emitir(id, { confirmar_reemision: true })).datos.estado, 'emitida');
});

// ── Efectos reanudables ──────────────────────────────────────
const alertas = () => correos.filter(c => c.subject.includes('REVISAR'));
const ventas = () => correos.filter(c => !c.subject.includes('REVISAR'));

it.each([
  ['la lectura del pedido', 'GET', 'pedidos?select=id,cliente_id,total'],
  ['el registro del pago', 'POST', 'pedido_eventos'],
  ['el stock', 'POST', 'rpc/consumir_stock'],
  ['la factura', 'POST', 'functions/v1/emitir-factura-dian'],
  ['el aviso al cliente', 'POST', 'functions/v1/notificar-cliente'],
])('si falla %s, el reenvío completa los efectos una sola vez', async (_, metodo, texto) => {
  await sembrar();
  await pagarCarrito({ fiscal: FISCAL });
  const id = pedidos()[0]!.id;
  avisosCliente = [];
  fallarEn(metodo, texto);
  assertNotEquals((await pagar(id)).status, 200);
  assertEquals(pedido(id).estado, 'pagado');
  assertEquals(bd.eventos_pago![0]!.procesado, false);

  assertEquals((await pagar(id)).status, 200);
  await pagar(id);
  await webhook(id, 'APPROVED', 'otra-tx');
  assertEquals(bd.eventos_pago![0]!.procesado, true);
  assertEquals(eventos('pago_confirmado').length, 1);
  assertEquals(emisionesAutomaticas, [id]);
  assertEquals(consumos, 1);
  assertEquals(ventas().length, 1);
  assertEquals(avisosCliente, ['pagado']);
  assertEquals(bd.clientes![0]!.total_pedidos, 1);
});

it('consultar-pedido también completa los efectos pendientes', async () => {
  await sembrar();
  const id = (await iniciar()).datos.pedido_id;
  fallarEn('POST', 'rpc/consumir_stock');
  await pagar(id);
  const r = await llamar('consultar-pedido', { referencia: id });
  assertEquals([r.status, r.datos.estado], [200, 'pagado']);
  assertEquals([consumos, eventos('pago_confirmado').length, ventas().length], [1, 1, 1]);
});

it('webhook y consulta a la vez no repiten efectos', async () => {
  await sembrar();
  const id = (await iniciar()).datos.pedido_id;
  wompi = { [String(id)]: [{ status: 'APPROVED' }] };
  await Promise.all([
    webhook(id, 'APPROVED'),
    llamar('consultar-pedido', { referencia: id }),
    llamar('consultar-pedido', { referencia: id }),
  ]);
  await webhook(id, 'APPROVED');
  assertEquals([consumos, eventos('pago_confirmado').length, ventas().length], [1, 1, 1]);
  assertEquals(avisosCliente, ['pagado']);
});

it('un pago anterior a este cambio no repite efectos', async () => {
  await sembrar();
  const id = (await iniciar()).datos.pedido_id;
  pedido(id).estado = 'pagado';
  await pagar(id);
  await llamar('consultar-pedido', { referencia: id });
  assertEquals([consumos, correos.length], [0, 0]);
});

// ── Pedido cancelado ─────────────────────────────────────────
it.each([true, false])(
  'confirmado y luego cancelado: el reenvío no lo revive (%s)',
  async nuevo => {
    await sembrar();
    const id = (await iniciar()).datos.pedido_id;
    wompi = { [String(id)]: [{ status: 'APPROVED' }] };
    await llamar('consultar-pedido', { referencia: id });
    assertEquals(pedido(id).estado, 'pagado');
    pedido(id).estado = 'cancelado';
    // Pedido confirmado con el código anterior: solo queda el evento.
    if (!nuevo) pedido(id).metadata = {};
    assertEquals((await webhook(id, 'APPROVED')).status, 200);
    assertEquals(pedido(id).estado, 'cancelado');
    assertEquals([consumos, eventos('pago_confirmado').length, ventas().length], [1, 1, 1]);
  }
);

it('primera aprobación sobre un pedido cancelado: registra y avisa, no despacha', async () => {
  await sembrar();
  await pagarCarrito({ fiscal: FISCAL });
  const id = pedidos()[0]!.id;
  avisosCliente = [];
  pedido(id).estado = 'cancelado';
  await pagar(id);
  await pagar(id);
  assertEquals(pedido(id).estado, 'pagado');
  assertEquals(eventos('pago_por_revisar').length, 1);
  assertEquals([emisionesAutomaticas.length, avisosCliente.length, consumos], [0, 0, 0]);
  assertEquals([alertas().length, ventas().length], [1, 0]);
  assertNotEquals((await iniciar()).status, 200);
});

// ── Recuperación IME-Q ───────────────────────────────────────
it.each([
  ['buscar la cotización', 'GET', 'solicitudes_cotizacion?select=*&numero'],
  ['crear el pedido', 'POST', 'rest/v1/pedidos'],
])('IME-Q pagado: un fallo al %s pide reenvío y luego se recupera', async (_, metodo, texto) => {
  await sembrar();
  fallarEn(metodo, texto);
  assertEquals((await pagar('IME-Q-2026-0001')).status, 503);
  assertEquals((await pagar('IME-Q-2026-0001')).status, 200);
  assertEquals(
    pedidos().map(p => p.estado),
    ['pagado']
  );
  assertEquals(cot().estado, 'convertida');
});

it('IME-Q pagado sobre una cotización ya cobrada: crea el pedido y avisa', async () => {
  await sembrar();
  const uno = (await iniciar()).datos.pedido_id;
  await pagar(uno);
  await pagar('IME-Q-2026-0001');
  assertEquals(pedidos().length, 2);
  assertEquals(eventos('pago_duplicado_por_revisar').length, 1);
  assertEquals([cot().pedido_id, alertas().length], [uno, 1]);
});

it('IME-Q pagado sin cotización: avisa al equipo', async () => {
  await sembrar();
  assertEquals((await pagar('IME-Q-2026-9999')).status, 200);
  assertEquals([pedidos().length, alertas().length], [0, 1]);
});

// ── Anulación en la pasarela ─────────────────────────────────
it('VOIDED tras APPROVED: avisa una vez y no toca el pedido', async () => {
  await sembrar();
  const id = (await iniciar()).datos.pedido_id;
  await pagar(id);
  assertEquals((await pagar(id, 'VOIDED')).status, 200);
  await pagar(id, 'VOIDED');
  assertEquals(pedido(id).estado, 'pagado');
  assertEquals([eventos('pago_anulado_por_revisar').length, alertas().length], [1, 1]);
});

it('un evento guardado con el id antiguo se sigue reconociendo', async () => {
  await sembrar();
  const id = (await iniciar()).datos.pedido_id;
  bd.eventos_pago = [
    {
      proveedor_pago: 'wompi',
      event_id: `transaction.updated:tx-${id}`,
      procesado: true,
      payload: { data: { transaction: { status: 'APPROVED' } } },
    },
  ];
  assertEquals((await pagar(id)).datos.duplicate, true);
  pedido(id).estado = 'pagado';
  await pagar(id, 'VOIDED');
  assertEquals(alertas().length, 1);
});

// ── Importe, moneda y referencia del cobro ───────────────────
it.each([
  ['importe menor', { amount_in_cents: 100 }],
  ['importe mayor', { amount_in_cents: 119_100 }],
  ['otra moneda', { currency: 'USD' }],
  ['otra referencia', { reference: 'otro-pedido' }],
])('cobro con %s: no confirma, no factura y avisa una vez', async (_, cambio) => {
  await sembrar();
  await pagarCarrito({ fiscal: FISCAL });
  const id = pedidos()[0]!.id;
  avisosCliente = [];
  wompi = { [String(id)]: [{ status: 'APPROVED', ...cambio }] };
  assertEquals((await webhook(id, 'APPROVED')).status, 200);
  const consulta = await llamar('consultar-pedido', { referencia: id });
  assertEquals(consulta.datos.estado, 'pendiente');
  assertEquals(pedido(id).estado, 'error_verificacion');
  assertEquals(eventos('pago_importe_por_revisar').length, 1);
  assertEquals([emisionesAutomaticas.length, consumos, avisosCliente.length], [0, 0, 0]);
  assertEquals([alertas().length, ventas().length], [1, 0]);
  assertEquals((await emitir(id)).code, 'PEDIDO_NO_PAGADO');
  assertEquals((await iniciar()).code, 'PAGO_YA_RECIBIDO');
});

// ── Factura: filas y respuestas dudosas ──────────────────────
it('volver a iniciar el pago no pisa una factura emitida', async () => {
  await sembrar();
  await pagarCarrito({ fiscal: FISCAL });
  Object.assign(bd.facturas_electronicas![0]!, { estado: 'emitida', numero_factura: 'FV-9' });
  await pagarCarrito({ fiscal: FISCAL });
  assertEquals(
    bd.facturas_electronicas!.map(f => f.estado),
    ['emitida']
  );
});

it.each([
  ['un 200 sin identificador', {}],
  ['un rechazo de la DIAN', { id: 's1', name: 'FV-1', stamp: { status: 'Rejected' } }],
])('%s no se reemite sin confirmar', async (_, respuesta) => {
  await sembrar();
  await pagarCarrito({ fiscal: FISCAL });
  const id = pedidos()[0]!.id;
  await pagar(id);
  siigoResponde = respuesta;
  await emitir(id);
  assertNotEquals(bd.facturas_electronicas![0]!.estado, 'emitida');
  assertEquals((await emitir(id)).code, 'REEMISION_REQUIERE_CONFIRMACION');
  assertEquals(facturasSiigo, 1);
});

it.each([
  ['exacto', 0, 'pagado', 1],
  ['distinto', -500, 'error_verificacion', 0],
])('Stripe con importe %s', async (_, ajuste, estado, confirmaciones) => {
  await sembrar({
    moneda: 'USD',
    mercado: 'INTL',
    precio_total_ofertado: 100,
    productos: [
      {
        slug: 'x',
        nombre: 'X',
        cantidad: 1,
        precio_unitario: 100,
        moneda: 'USD',
        tratamiento_iva: 'exento',
      },
    ],
  });
  await pagarCarrito();
  const id = pedidos()[0]!.id;
  const sesion = sesiones['cs_test_1']!;
  sesion.status = 'complete';
  sesion.payment_status = 'paid';
  sesion.importe += ajuste;
  fallarEn('POST', confirmaciones ? 'rpc/consumir_stock' : 'pedido_eventos');
  assertEquals((await webhookStripe('cs_test_1', id)).status, 503);
  assertEquals((await webhookStripe('cs_test_1', id)).status, 200);
  await webhookStripe('cs_test_1', id);
  assertEquals(pedido(id).estado, estado);
  assertEquals([consumos, eventos('pago_confirmado').length], [confirmaciones, confirmaciones]);
  assertEquals(alertas().length, confirmaciones ? 0 : 1);
});

// ── El total acordado manda en todos los caminos ─────────────
const servicio = { Authorization: `Bearer ${CLAVE}` };
const convertir = () => llamar('convertir-cotizacion-pedido', { cotizacion_id: COT }, servicio);
const vistaPrevia = () => llamar('formalizar-cotizacion', { ...acceso, action: 'preview' });
const mensaje = (r: { datos: Fila }) => String((r.datos.error as Fila | undefined)?.message);
const ficha = (extra: Fila) => ({
  id: 'p1',
  slug: 'cama',
  activo: true,
  disponible: true,
  ...extra,
});

it('cambio de IVA tras el envío: ni la vista previa, ni la transferencia, ni el CMS recalculan', async () => {
  await sembrar({}, [ficha({ tarifa_iva_pct: 0 })]);
  for (const camino of [vistaPrevia, transferir, iniciar, pagarCarrito, convertir]) {
    const r = await camino();
    assertEquals([r.status, r.code], [422, 'OFERTA_TOTAL_NO_COINCIDE']);
  }
  expect(mensaje(await convertir())).toMatch(/1190.*1000.*reenvia/i);
  assertEquals(pedidos().length, 0);
  assertEquals([cot().precio_total_ofertado, cot().estado], [1190, 'enviada']);
});

it('sin cambios, vista previa, transferencia y conversión usan el total acordado', async () => {
  for (const camino of [transferir, convertir]) {
    await sembrar({}, [ficha({ tarifa_iva_pct: 19 })]);
    assertEquals(((await vistaPrevia()).datos.cotizacion as Fila).total, 1190);
    const r = await camino();
    assertEquals([r.status, r.datos.total], [200, 1190], JSON.stringify(r.datos));
    assertEquals([pedidos()[0]!.total, cot().precio_total_ofertado], [1190, 1190]);
    assertEquals(cot().estado, 'convertida');
  }
});

// ── Doble pago ───────────────────────────────────────────────
/** Pago confirmado por un webhook anterior a este cambio: solo toca el pedido. */
const pagadoSinLiquidar = (id: unknown) => (pedido(id).estado = 'pagado');

it.each([
  ['Wompi', iniciar],
  ['transferencia', transferir],
])(
  '%s: si el intento anterior se paga justo antes de reclamar, no abre otro cobro',
  async (_, abrir) => {
    await sembrar();
    const uno = (await iniciar()).datos.pedido_id;
    pedido(uno).estado = 'rechazado';
    wompi = { [String(uno)]: [{ status: 'DECLINED' }] };
    antes = (metodo, ruta) => {
      if (metodo === 'PATCH' && ruta.includes('/solicitudes_cotizacion')) pagadoSinLiquidar(uno);
    };
    assertEquals((await abrir()).code, 'PAGO_YA_RECIBIDO');
    antes = null;
    // El segundo llegó a publicarse en la cotización: se cancela, no se borra.
    assertEquals(
      pedidos().map(p => p.estado),
      ['pagado', 'cancelado']
    );
    assertEquals([cot().estado, cot().pedido_id], ['convertida', uno]);
  }
);

it('segundo pago con otro pedido ya pagado: queda por revisar aunque no se hubiera liquidado', async () => {
  await sembrar();
  const uno = (await iniciar()).datos.pedido_id;
  await pagar(uno, 'DECLINED');
  const dos = (await iniciar()).datos.pedido_id;
  pagadoSinLiquidar(uno);
  await pagar(dos);
  assertEquals(
    eventos('pago_duplicado_por_revisar').map(e => e.pedido_id),
    [dos]
  );
  assertEquals([alertas().length, ventas().length], [1, 0]);
  assertEquals([cot().estado, cot().pedido_id], ['convertida', uno]);
});

it('otro pedido se paga mientras se confirma este: se detecta tras reclamar', async () => {
  await sembrar();
  const uno = (await iniciar()).datos.pedido_id;
  await pagar(uno, 'DECLINED');
  const dos = (await iniciar()).datos.pedido_id;
  antes = (metodo, ruta) => {
    if (metodo === 'PATCH' && ruta.includes(`/pedidos?id=eq.${String(dos)}`))
      pagadoSinLiquidar(uno);
  };
  await pagar(dos);
  antes = null;
  await pagar(dos);
  assertEquals(
    eventos('pago_duplicado_por_revisar').map(e => e.pedido_id),
    [dos]
  );
  assertEquals([alertas().length, ventas().length, consumos], [1, 0, 0]);
});

it('una confirmación completa no se reetiqueta al consultarla', async () => {
  await sembrar();
  const uno = (await iniciar()).datos.pedido_id;
  await pagar(uno);
  bd.pedidos!.push({ ...structuredClone(pedido(uno)), id: 'otro', metadata: {} });
  await llamar('consultar-pedido', { referencia: uno });
  expect(pedido(uno).metadata).toMatchObject({ pago_confirmacion: { revision: null } });
});

// ── Despliegue mixto ─────────────────────────────────────────
it.each([
  ['abrir el enlace', vistaPrevia, 'PAGO_YA_RECIBIDO'],
  ['reintentar', iniciar, 'PAGO_YA_RECIBIDO'],
  ['pagar por carrito', pagarCarrito, 'PAGO_YA_RECIBIDO'],
  ['convertir en el CMS', convertir, 'PAGO_YA_RECIBIDO'],
  ['consultar', () => llamar('consultar-pedido', { referencia: pedidos()[0]!.id }), undefined],
])('pagado con el webhook antiguo: %s liquida la cotización', async (_, accion, code) => {
  await sembrar();
  const uno = (await iniciar()).datos.pedido_id;
  pagadoSinLiquidar(uno);
  assertEquals(cot().estado, 'enviada');
  assertEquals((await accion()).code, code);
  assertEquals([cot().estado, cot().pedido_id, pedidos().length], ['convertida', uno, 1]);
});

it('dos pedidos pagados con el webhook antiguo: al abrir se avisa una sola vez', async () => {
  await sembrar();
  const uno = (await iniciar()).datos.pedido_id;
  await pagar(uno, 'DECLINED');
  const dos = (await iniciar()).datos.pedido_id;
  pagadoSinLiquidar(uno);
  pagadoSinLiquidar(dos);
  await vistaPrevia();
  await vistaPrevia();
  assertEquals([eventos('pago_duplicado_por_revisar').length, alertas().length], [1, 1]);
});

// ── Oferta editada y no reenviada ────────────────────────────
const asesor = { Authorization: 'Bearer sesion-del-asesor' };
const guardar = (extra: Fila = {}) =>
  llamar(
    'comercial-cotizacion',
    {
      id: COT,
      nombre: 'Ana Prueba',
      email: 'compras@hospital.test',
      telefono: '+573001112233',
      moneda: 'COP',
      condiciones: 'Pago anticipado',
      productos: cot().productos,
      ...extra,
    },
    asesor
  );
const enviarOferta = (extra: Fila = {}) =>
  llamar('enviar-cotizacion', { cotizacion_id: COT, ...extra }, servicio);
const tokenEnviado = () =>
  new URL(String((cot().metadata as Fila).formalizacion_url)).searchParams.get('t')!;
const linea = { slug: 'cama', nombre: 'Cama', cantidad: 1, precio_unitario: 1000, moneda: 'COP' };

it.each([
  ['precio', { productos: [{ ...linea, precio_unitario: 2000 }] }],
  ['cantidad', { productos: [{ ...linea, cantidad: 2 }] }],
  ['líneas', { productos: [linea, { ...linea, slug: 'b', nombre: 'B' }] }],
  ['IVA de línea', { productos: [{ ...linea, tratamiento_iva: 'exento' }] }],
  ['IVA incluido', { impuestos_incluidos: true }],
  ['moneda', { moneda: 'USD' }],
])('editar %s anula el enlace hasta reenviar; otro asesor puede editar', async (_, cambio) => {
  await sembrar({ estado: 'respondida', created_by: 'otro-asesor' });
  const r = await guardar(cambio);
  assertEquals(r.status, 200, JSON.stringify(r.datos));
  assertEquals((await vistaPrevia()).status, 401);
  assertEquals((await iniciar()).status, 401);
  assertEquals(pedidos().length, 0);
});

it('editar datos que no son importes conserva el enlace', async () => {
  await sembrar({ estado: 'respondida' });
  assertEquals((await guardar({ condiciones: 'Otra', ciudad: 'Cali' })).status, 200);
  assertEquals((await vistaPrevia()).status, 200);
});

it('oferta cambiada por otra vía tras el envío: el enlace no cobra hasta reenviar', async () => {
  await sembrar();
  const envio = await enviarOferta();
  assertEquals(envio.status, 200, JSON.stringify(envio.datos));
  acceso.token = tokenEnviado();
  try {
    assertEquals((await vistaPrevia()).status, 200);
    // El CMS de administración escribe la fila directamente.
    Object.assign(cot(), {
      estado: 'respondida',
      productos: [{ ...linea, precio_unitario: 2000 }],
      precio_total_ofertado: 2380,
    });
    for (const camino of [vistaPrevia, iniciar, transferir, pagarCarrito, convertir]) {
      assertEquals((await camino()).code, 'OFERTA_SIN_REENVIAR');
    }
    assertEquals(pedidos().length, 0);
    assertEquals((await enviarOferta()).status, 200);
    acceso.token = tokenEnviado();
    assertEquals(((await vistaPrevia()).datos.cotizacion as Fila).total, 2380);
  } finally {
    acceso.token = TOKEN;
  }
});

it('la oferta se edita mientras el cliente inicia el pago: no se cobra el precio nuevo', async () => {
  await sembrar({ estado: 'respondida' });
  antes = (metodo, ruta) => {
    if (metodo !== 'POST' || !ruta.endsWith('/pedidos')) return;
    Object.assign(cot(), {
      formalizacion_token_hash: null,
      productos: [{ ...linea, precio_unitario: 2000 }],
      precio_total_ofertado: 2380,
    });
  };
  assertNotEquals((await iniciar()).status, 200);
  assertEquals([pedidos().length, cot().pedido_id], [0, null]);
});

// ── Precios pendientes: una sola política ────────────────────
const pendiente = {
  ...linea,
  slug: 'b',
  nombre: 'B',
  cantidad: 2,
  precio_unitario: 0,
  precio_pendiente_validar: true,
};
const NO_INCLUIDAS = [{ slug: 'b', nombre: 'B', cantidad: 2 }];
const caminosDeCobro: Array<[string, typeof iniciar]> = [
  ['el enlace', iniciar],
  ['la transferencia', transferir],
  ['el CMS', convertir],
  ['crear-pago', pagarCarrito],
];

it.each(caminosDeCobro)(
  'oferta COP con una línea pendiente por %s: cobra lo que tiene precio y anota el resto',
  async (_, cobrar) => {
    // La ficha de la línea pendiente está agotada: no se vende ahora, no bloquea.
    await sembrar({ productos: [pendiente, linea] }, [
      ficha({ tarifa_iva_pct: 19 }),
      ficha({ id: 'p2', slug: 'b', disponible: false }),
    ]);
    const r = await cobrar();
    assertEquals(r.status, 200, JSON.stringify(r.datos));
    const p = pedidos()[0]!;
    assertEquals([p.total, p.moneda], [1190, 'COP']);
    assertEquals(
      (p.items as Fila[]).map(i => [i.slug, i.precio_unitario]),
      [['cama', 1000]]
    );
    assertEquals((p.metadata as Fila).lineas_no_incluidas, NO_INCLUIDAS);
  }
);

it.each(['transferencia', 'crear-pago'])(
  'oferta con línea pendiente sin ficha por %s: la factura lleva solo lo cobrado',
  async via => {
    await sembrar(
      { impuestos_incluidos: true, precio_total_ofertado: 1000, productos: [linea, pendiente] },
      [ficha({ tarifa_iva_pct: 19 })]
    );
    const r =
      via === 'crear-pago'
        ? await pagarCarrito({ fiscal: FISCAL })
        : await transferir({ fiscal: FISCAL });
    assertEquals(r.status, 200, JSON.stringify(r.datos));
    const draft = (pedidos()[0]!.metadata as Fila).dian_draft as { lineas: Fila[]; totales: Fila };
    assertEquals([draft.lineas.length, draft.totales.total], [1, 1000]);
  }
);

it('oferta USD con una línea pendiente: Stripe recibe solo las líneas con precio', async () => {
  await sembrar({
    mercado: 'INTL',
    moneda: 'USD',
    precio_total_ofertado: 250.5,
    productos: [
      { ...linea, moneda: 'USD', precio_unitario: 200.5, tratamiento_iva: 'exento' },
      { ...pendiente, moneda: 'USD' },
      {
        ...linea,
        slug: 'c',
        nombre: 'C',
        moneda: 'USD',
        precio_unitario: 50,
        tratamiento_iva: 'exento',
      },
    ],
  });
  const r = await pagarCarrito();
  assertEquals(r.status, 200, JSON.stringify(r.datos));
  assertEquals(
    [sesiones['cs_test_1']!.articulos, sesiones['cs_test_1']!.importe],
    [[20050, 5000], 25050]
  );
  const p = pedidos()[0]!;
  assertEquals([p.total, p.moneda, p.proveedor_pago], [250.5, 'USD', 'stripe']);
  assertEquals(
    (p.items as Fila[]).map(i => i.slug),
    ['cama', 'c']
  );
  assertEquals((p.metadata as Fila).lineas_no_incluidas, NO_INCLUIDAS);

  Object.assign(sesiones['cs_test_1']!, { status: 'complete', payment_status: 'paid' });
  assertEquals((await webhookStripe('cs_test_1', p.id)).status, 200);
  assertEquals([pedido(p.id).estado, alertas().length], ['pagado', 0]);
});

it.each(['COP', 'USD'])('todas las líneas pendientes en %s: ningún camino cobra', async moneda => {
  for (const total of [0, 1190]) {
    await sembrar(
      {
        moneda,
        mercado: moneda === 'USD' ? 'INTL' : 'CO',
        precio_total_ofertado: total,
        productos: [{ ...pendiente, moneda }],
      },
      [ficha({ slug: 'b' })]
    );
    for (const camino of [vistaPrevia, iniciar, transferir, convertir, pagarCarrito]) {
      assertEquals((await camino()).status, 422);
    }
    assertEquals([pedidos().length, Object.keys(sesiones).length], [0, 0]);
  }
});

it('política «nunca»: ningún camino cobra una oferta con líneas pendientes', async () => {
  await sembrar({ productos: [linea, pendiente] }, [ficha({}), ficha({ id: 'p2', slug: 'b' })]);
  politica.valor = 'nunca';
  for (const camino of [vistaPrevia, iniciar, transferir, convertir, pagarCarrito]) {
    const r = await camino();
    assertEquals([r.status, r.code], [422, 'OFERTA_CON_PRECIOS_PENDIENTES']);
  }
  assertEquals(pedidos().length, 0);
});

it('IME-Q pagado con una línea pendiente: el pedido recuperado no la incluye', async () => {
  await sembrar({ productos: [linea, pendiente] });
  await pagar('IME-Q-2026-0001');
  const p = pedidos()[0]!;
  assertEquals([p.estado, p.total, (p.items as Fila[]).length], ['pagado', 1190, 1]);
  assertEquals((p.metadata as Fila).lineas_no_incluidas, NO_INCLUIDAS);
});

it('pedido cancelado: remite al asesor, no dice que ya fue formalizada', async () => {
  await sembrar();
  const uno = (await iniciar()).datos.pedido_id;
  pedido(uno).estado = 'cancelado';
  for (const camino of [vistaPrevia, iniciar, pagarCarrito]) {
    const r = await camino();
    assertEquals(r.status, 409);
    expect(mensaje(r)).toMatch(/cancelad.*asesor comercial/);
    expect(mensaje(r)).not.toMatch(/formalizada/);
  }
  expect(mensaje(await convertir())).toMatch(/cancelado/);
});

it('vista previa: marca solo las líneas con precio pendiente y cobra las demás', async () => {
  await sembrar({
    productos: [
      linea,
      { ...linea, slug: 'b', nombre: 'B', precio_unitario: 0, precio_pendiente_validar: true },
    ],
  });
  const cotizacion = (await vistaPrevia()).datos.cotizacion as Fila;
  assertEquals(
    (cotizacion.lineas as Fila[]).map(l => [l.slug, l.precio_pendiente]),
    [
      ['cama', false],
      ['b', true],
    ]
  );
  assertEquals(cotizacion.total, 1190);
});

// ── Pedido publicado y retirado ──────────────────────────────
/** Consulta que repite `reclamarCotizacion` cuando ya ha ganado la cotización. */
const RECOMPROBACION = 'id=neq.';

it.each([
  ['el enlace', iniciar],
  ['la conversión', convertir],
  ['la transferencia', transferir],
])(
  '%s: si falla la comprobación tras reclamar, se cancela el pedido y se puede reintentar',
  async (_, abrir) => {
    await sembrar({}, [ficha({ tarifa_iva_pct: 19 })]);
    fallarEn('GET', RECOMPROBACION);
    const r = await abrir();
    assertEquals(r.status, 503);
    expect(mensaje(r)).toMatch(/intenta de nuevo/i);
    assertEquals([pedidos().length, pedidos()[0]!.estado], [1, 'cancelado']);
    assertEquals([cot().estado, cot().pedido_id], ['enviada', null]);
    const otra = await abrir();
    assertEquals(otra.status, 200, JSON.stringify(otra.datos));
    assertEquals(cot().pedido_id, otra.datos.pedido_id);
  }
);

it.each([
  ['iniciar', true, iniciar],
  ['iniciar', false, iniciar],
  ['convertir', true, convertir],
  ['convertir', false, convertir],
])(
  '%s: el pago tardío de un checkout que ya tenía otra pestaña avisa (otro pagado: %s)',
  async (_, hayOtroPagado, abrir) => {
    await sembrar({}, [ficha({ tarifa_iva_pct: 19 })]);
    const uno = (await iniciar()).datos.pedido_id;
    await pagar(uno, 'DECLINED');
    // El CMS solo convierte cotizaciones sin pedido enlazado.
    if (abrir === convertir) cot().pedido_id = null;
    const enlazado = hayOtroPagado ? uno : cot().pedido_id;
    const otraPestana: unknown[] = [];
    antes = (metodo, ruta) => {
      if (metodo !== 'GET' || !ruta.includes(RECOMPROBACION)) return;
      otraPestana.push(cot().pedido_id);
      if (hayOtroPagado) pagadoSinLiquidar(uno);
    };
    if (!hayOtroPagado) fallarEn('GET', RECOMPROBACION);
    assertNotEquals((await abrir()).status, 200);
    antes = null;
    const dos = otraPestana[0];
    assertNotEquals(dos, uno);
    assertEquals([pedido(dos).estado, cot().pedido_id], ['cancelado', enlazado]);
    assertEquals((await pagar(dos)).datos.pedido, undefined);
    assertEquals([pedido(dos).estado, alertas().length, ventas().length], ['pagado', 1, 0]);
  }
);

it.each([
  ['el enlace', iniciar],
  ['la conversión', convertir],
])('%s: si tampoco se puede devolver la cotización, el enlace sigue cobrando', async (_, abrir) => {
  await sembrar({}, [ficha({ tarifa_iva_pct: 19 })]);
  falla = (metodo, ruta) =>
    (metodo === 'GET' && ruta.includes(RECOMPROBACION)) ||
    (metodo === 'PATCH' && /solicitudes_cotizacion.*pedido_id=eq/.test(ruta));
  assertEquals((await abrir()).status, 503);
  falla = null;
  const r = await iniciar();
  assertEquals(r.status, 200, JSON.stringify(r.datos));
  assertEquals([pedidos().length, pedido(r.datos.pedido_id).estado], [1, 'pendiente']);
});

it('el cliente inicia el pago mientras el asesor guarda: 409 y la oferta no cambia', async () => {
  await sembrar({ estado: 'respondida' });
  antes = (metodo, ruta) => {
    if (metodo === 'PATCH' && ruta.includes('/solicitudes_cotizacion')) cot().pedido_id = 'p-1';
  };
  const r = await guardar({ productos: [{ ...linea, precio_unitario: 2000 }] });
  assertEquals([r.status, r.code], [409, 'COTIZACION_INMUTABLE']);
  expect(mensaje(r)).toMatch(/pago/);
  assertEquals((cot().productos as Fila[])[0]!.precio_unitario, 1000);
});

// ── Datos de factura guardados durante la confirmación ───────
const guardarBorrador = (id: unknown) =>
  Object.assign(pedido(id), {
    metadata: { ...(pedido(id).metadata as Fila), dian_draft: { nuevo: true } },
    updated_at: ahora(),
  });
/** Ejecuta la acción antes de la enésima escritura del pedido. */
function alEscribir(id: unknown, n: number, accion: () => void) {
  let vistas = 0;
  antes = (metodo, ruta) => {
    if (metodo === 'PATCH' && ruta.includes(`/pedidos?id=eq.${String(id)}`) && ++vistas === n) {
      accion();
    }
  };
}

it('un dian_draft guardado entre la lectura y el reclamo no se pierde', async () => {
  await sembrar();
  const id = (await iniciar()).datos.pedido_id;
  alEscribir(id, 1, () => guardarBorrador(id));
  assertEquals((await pagar(id)).status, 200);
  expect(pedido(id).metadata).toMatchObject({
    dian_draft: { nuevo: true },
    pago_confirmacion: { revision: null },
  });
  assertEquals([consumos, ventas().length], [1, 1]);
});

it('un dian_draft guardado al marcar el doble pago tampoco se pierde', async () => {
  await sembrar();
  const uno = (await iniciar()).datos.pedido_id;
  await pagar(uno, 'DECLINED');
  const dos = (await iniciar()).datos.pedido_id;
  alEscribir(dos, 1, () => {
    pagadoSinLiquidar(uno);
    alEscribir(dos, 1, () => guardarBorrador(dos));
  });
  await pagar(dos);
  expect(pedido(dos).metadata).toMatchObject({
    dian_draft: { nuevo: true },
    pago_confirmacion: { revision: 'duplicado', pedido_vigente: uno },
  });
});

// ── Validación de transferencias ─────────────────────────────
const validar = (id: unknown) => llamar('validar-transferencia', { pedido_id: id }, asesor);

it.each([
  ['la lectura del pedido', 'GET', 'pedidos?select=id,cliente_id,total'],
  ['el inicio de los efectos', 'POST', 'pedido_eventos'],
  ['el stock', 'POST', 'rpc/consumir_stock'],
])(
  'transferencia: si falla %s, validar otra vez completa solo lo que falta',
  async (_, metodo, texto) => {
    await sembrar();
    const id = (await transferir()).datos.pedido_id;
    correos = [];
    fallarEn(metodo, texto);
    const primera = await validar(id);
    assertEquals([primera.status, primera.datos.efectos], [200, 'pendiente']);

    const segunda = await validar(id);
    assertEquals([segunda.status, segunda.datos.efectos], [200, 'completo']);
    assertEquals(segunda.datos.ya_validada, true);
    expect(segunda.datos.mensaje).toMatch(/completaron/);

    const tercera = await validar(id);
    assertEquals([tercera.status, tercera.datos.efectos], [200, 'completo']);
    expect(tercera.datos.mensaje).toMatch(/nada pendiente/i);
    assertEquals([consumos, eventos('transferencia_validada').length, ventas().length], [1, 1, 1]);
    assertEquals(avisosCliente, ['pagado']);
  }
);

it('transferencia validada antes de este cambio: no repite efectos', async () => {
  await sembrar();
  const id = (await transferir()).datos.pedido_id;
  correos = [];
  pedido(id).estado = 'pagado';
  assertEquals((await validar(id)).code, 'ESTADO_INVALIDO');
  assertEquals([consumos, correos.length, avisosCliente.length], [0, 0, 0]);
});

it('transferencia validada y luego cancelada: no reanuda efectos', async () => {
  await sembrar();
  const id = (await transferir()).datos.pedido_id;
  fallarEn('POST', 'rpc/consumir_stock');
  await validar(id);
  pedido(id).estado = 'cancelado';
  assertEquals((await validar(id)).code, 'ESTADO_INVALIDO');
  assertEquals(consumos, 0);
});

it('un dian_draft guardado mientras se valida la transferencia no se pierde', async () => {
  await sembrar();
  const id = (await transferir()).datos.pedido_id;
  alEscribir(id, 1, () => guardarBorrador(id));
  assertEquals((await validar(id)).status, 200);
  expect(pedido(id)).toMatchObject({ estado: 'pagado', metadata: { dian_draft: { nuevo: true } } });
});

// ── webhook-bold ─────────────────────────────────────────────
async function pagarBold(referencia: unknown, status = 'APPROVED', tx = `tx-${referencia}`) {
  wompi = { [String(referencia)]: [{ status }] };
  return await webhook(referencia, status, tx, 'webhook-bold');
}

it('webhook-bold reconoce un evento guardado con el id antiguo', async () => {
  await sembrar();
  const id = (await iniciar()).datos.pedido_id;
  bd.eventos_pago = [
    {
      proveedor_pago: 'wompi',
      event_id: `transaction.updated:tx-${id}`,
      procesado: true,
      payload: { data: { transaction: { status: 'APPROVED' } } },
    },
  ];
  pedido(id).estado = 'entregado';
  assertEquals((await pagarBold(id)).datos.duplicate, true);
  assertEquals([pedido(id).estado, bd.eventos_pago!.length], ['entregado', 1]);
  assertEquals([consumos, correos.length, avisosCliente.length], [0, 0, 0]);
});

it.each(['pagado', 'procesando', 'preparando', 'enviado', 'entregado', 'retrasado', 'reembolsado'])(
  'webhook-bold no mueve un pedido %s',
  async estado => {
    for (const status of ['APPROVED', 'DECLINED', 'VOIDED']) {
      await sembrar();
      const id = (await iniciar()).datos.pedido_id;
      pedido(id).estado = estado;
      assertEquals((await pagarBold(id, status, `nueva-${status}`)).status, 200);
      assertEquals(pedido(id).estado, estado);
      assertEquals([consumos, avisosCliente.length, ventas().length], [0, 0, 0]);
    }
  }
);

it('webhook-bold: aprueba una vez, reanuda lo que falte y guarda los rechazos', async () => {
  await sembrar();
  const id = (await iniciar()).datos.pedido_id;
  fallarEn('POST', 'rpc/consumir_stock');
  assertEquals((await pagarBold(id)).status, 503);
  assertEquals((await pagarBold(id)).status, 200);
  await pagarBold(id, 'APPROVED', 'otra');
  await pagar(id);
  assertEquals([pedido(id).estado, consumos, ventas().length], ['pagado', 1, 1]);
  assertEquals(avisosCliente, ['pagado']);
  assertEquals(cot().estado, 'convertida');

  await sembrar();
  const otro = (await iniciar()).datos.pedido_id;
  await pagarBold(otro, 'DECLINED');
  assertEquals([pedido(otro).estado, avisosCliente], ['rechazado', ['rechazado']]);
});

it('webhook-bold sin pedido: deja el evento abierto para que Wompi avise', async () => {
  await sembrar();
  assertEquals((await pagarBold('IME-Q-2026-9999')).datos.pedido, 'no encontrado');
  assertEquals(bd.eventos_pago![0]!.procesado, false);
  await pagar('IME-Q-2026-9999');
  assertEquals(alertas().length, 1);
});
