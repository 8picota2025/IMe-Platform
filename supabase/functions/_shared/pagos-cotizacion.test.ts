/**
 * Pago de cotizaciones de extremo a extremo con red simulada: PostgREST en
 * memoria, Wompi, Stripe y Siigo de mentira. Ejecuta las funciones reales.
 */
import { assert, assertEquals, assertNotEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';

const URL_BASE = 'https://proyecto.supabase.test';
const EVENTS_SECRET = 'eventos-de-prueba';
for (const [clave, valor] of Object.entries({
  SUPABASE_URL: URL_BASE,
  SUPABASE_SERVICE_ROLE_KEY: 'clave-de-servicio-de-prueba',
  SITE_URL: 'https://sitio.test',
  WOMPI_PUBLIC_KEY: 'pub_test_prueba',
  WOMPI_PRIVATE_KEY: 'prv_test_prueba',
  WOMPI_INTEGRITY_SECRET: 'integridad-de-prueba',
  WOMPI_EVENTS_SECRET: EVENTS_SECRET,
  STRIPE_SECRET_KEY: 'sk_test_prueba',
  SIIGO_USERNAME: 'u',
  SIIGO_ACCESS_KEY: 'k',
  SIIGO_PARTNER_ID: 'ime',
  SIIGO_DOCUMENT_TYPE_ID: '1',
  SIIGO_SELLER_ID: '1',
  SIIGO_PAYMENT_TYPE_ID: '1',
  SIIGO_ACCOUNT_GROUP_ID: '1',
  SIIGO_TAX_MAP: '{"19":1,"0":2}',
})) {
  Deno.env.set(clave, valor);
}

// ── PostgREST en memoria ─────────────────────────────────────
type Fila = Record<string, unknown>;
let bd: Record<string, Fila[]>;
const UNICOS: Record<string, string[][]> = {
  pedidos: [['id'], ['referencia_pasarela']],
  eventos_pago: [['proveedor_pago', 'event_id']],
  facturas_electronicas: [['pedido_id']],
  clientes: [['email']],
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
  const actual = fila[columna] ?? null;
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
let wompi: Record<string, Array<{ status: string }>> | 'caida';
let sesiones: Record<string, { status: string; payment_status: string; importe: number }>;
let facturasSiigo: number;
let siigoFalla: boolean;
let emisionesAutomaticas: string[];

globalThis.fetch = (async (entrada: RequestInfo | URL, init?: RequestInit) => {
  const req = new Request(entrada, init);
  const url = new URL(req.url);
  if (url.origin === URL_BASE) {
    if (url.pathname.startsWith('/rest/v1/rpc/')) return json([]);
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
    return json({ data: wompi[url.searchParams.get('reference') ?? ''] ?? [] });
  }
  if (url.hostname === 'api.stripe.com') {
    if (req.method === 'POST') {
      const datos = new URLSearchParams(await req.text());
      const id = `cs_test_${Object.keys(sesiones).length + 1}`;
      let importe = 0;
      for (let i = 0; datos.has(`line_items[${i}][quantity]`); i += 1) {
        importe +=
          Number(datos.get(`line_items[${i}][quantity]`)) *
          Number(datos.get(`line_items[${i}][price_data][unit_amount]`));
      }
      sesiones[id] = { status: 'open', payment_status: 'unpaid', importe };
      return json({ id, url: `https://checkout.stripe.com/c/pay/${id}` });
    }
    const id = url.pathname.split('/').pop() ?? '';
    return sesiones[id] ? json({ id, ...sesiones[id] }) : json({}, 404);
  }
  if (url.hostname.includes('siigo')) {
    if (url.pathname.endsWith('/auth')) return json({ access_token: 't' });
    if (url.pathname.endsWith('/invoices')) {
      facturasSiigo += 1;
      await new Promise(r => setTimeout(r, 5));
      if (siigoFalla) return json({}, 504);
      return json({ id: 's1', name: 'FV-1', stamp: { status: 'Accepted', cufe: 'c1' } });
    }
    return json({ results: [{ id: '1', code: 'P', identification: '900' }] });
  }
  return json({});
}) as typeof fetch;

// ── Funciones reales ─────────────────────────────────────────
type Handler = (req: Request) => Promise<Response>;
const funciones: Record<string, Handler> = {};
async function cargar(nombre: string, importar: () => Promise<unknown>) {
  Deno.serve = ((h: Handler) => {
    funciones[nombre] = h;
  }) as unknown as typeof Deno.serve;
  await importar();
}
// Rutas literales: con ellas basta --allow-env, como en CI.
await cargar('crear-pago', () => import('../crear-pago/index.ts'));
await cargar('formalizar-cotizacion', () => import('../formalizar-cotizacion/index.ts'));
await cargar('webhook-wompi', () => import('../webhook-wompi/index.ts'));
await cargar('consultar-pedido', () => import('../consultar-pedido/index.ts'));
await cargar('emitir-factura-dian', () => import('../emitir-factura-dian/index.ts'));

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
const acceso = { cotizacion_id: COT, token: TOKEN };

async function sembrar(cotizacion: Fila = {}, productos: Fila[] = []) {
  wompi = {};
  sesiones = {};
  facturasSiigo = 0;
  siigoFalla = false;
  emisionesAutomaticas = [];
  bd = {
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
const transferir = () =>
  llamar('formalizar-cotizacion', {
    ...acceso,
    action: 'registrar_transferencia',
    consentimiento_datos: true,
    comprobante_base64: btoa('pdf'),
    comprobante_mime: 'application/pdf',
  });
const pagarCarrito = (extra: Fila = {}) =>
  llamar('crear-pago', {
    cotizacion_id: COT,
    formalizacion_token: TOKEN,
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

async function webhook(referencia: unknown, status: string, tx = `tx-${referencia}`) {
  const transaction = { id: tx, reference: referencia, status };
  return await llamar('webhook-wompi', {
    event: 'transaction.updated',
    data: { transaction },
    timestamp: 1,
    signature: {
      properties: ['transaction.id', 'transaction.status'],
      checksum: await hex(`${tx}${status}1${EVENTS_SECRET}`),
    },
  });
}
/** Deja la transacción en Wompi y envía su webhook. */
async function pagar(referencia: unknown, status = 'APPROVED') {
  if (wompi === 'caida') wompi = {};
  wompi[String(referencia)] = [{ status }];
  return await webhook(referencia, status);
}

function caso(nombre: string, fn: () => Promise<void>) {
  Deno.test({ name: nombre, sanitizeOps: false, sanitizeResources: false, fn });
}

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
    { Authorization: 'Bearer clave-de-servicio-de-prueba' }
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
