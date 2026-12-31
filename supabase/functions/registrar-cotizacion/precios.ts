/** Consultas de precio de registrar-cotizacion. Nunca lanzan: sin precio, la solicitud sigue. */
import type { getServerSupabase } from '../_shared/supabase-server.ts';
import { bearerToken } from '../_shared/service-auth.ts';
import type {
  EstadoB2b,
  ListaPrecioB2b,
  ProductoPrecio,
} from '../../../src/lib/precios-cotizacion.ts';

type Supabase = ReturnType<typeof getServerSupabase>;

export interface PreciosConsultados {
  catalogo: Map<string, ProductoPrecio> | null;
  lista: ListaPrecioB2b | null;
  b2b: EstadoB2b;
}

const USUARIOS_POR_PAGINA = 1000;
const MAX_PAGINAS = 10;
/** La solicitud se guarda después: una consulta lenta no puede retenerla. */
const LIMITE_MS = 3000;

/**
 * ¿`email` pertenece a una cuenta con el correo confirmado? Vale la sesión de esa persona
 * (como en crear-pago) o, sin sesión, que Auth lo tenga confirmado: el precio sólo viaja en
 * el correo a esa dirección, no en la respuesta. Ante cualquier fallo, no.
 */
async function correoConfirmado(
  supabase: Supabase,
  authHeader: string | null,
  email: string
): Promise<boolean> {
  const esSuyo = (u: { email?: string; email_confirmed_at?: string } | null | undefined) =>
    Boolean(u?.email_confirmed_at) && u?.email?.trim().toLowerCase() === email;

  const token = bearerToken(authHeader);
  if (token) {
    const { data, error } = await supabase.auth.getUser(token);
    if (!error && esSuyo(data.user)) return true;
  }
  for (let page = 1; page <= MAX_PAGINAS; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: USUARIOS_POR_PAGINA,
    });
    if (error) return false;
    if (data.users.some(esSuyo)) return true;
    if (data.users.length < USUARIOS_POR_PAGINA) return false;
  }
  return false;
}

async function consultarLista(
  supabase: Supabase,
  authHeader: string | null,
  emailSolicitud: string
): Promise<Pick<PreciosConsultados, 'lista' | 'b2b'>> {
  const email = emailSolicitud.trim().toLowerCase();
  const cliente = await supabase
    .from('clientes')
    .select('lista_precio_id')
    .eq('email', email)
    .maybeSingle();
  if (cliente.error) throw new Error(cliente.error.message);
  const listaId = (cliente.data as { lista_precio_id?: string | null } | null)?.lista_precio_id;
  if (!listaId) return { lista: null, b2b: 'ninguno' };

  const [lista, items] = await Promise.all([
    supabase.from('listas_precio').select('descuento_pct, activo').eq('id', listaId).maybeSingle(),
    supabase.from('lista_precio_items').select('producto_id, precio').eq('lista_id', listaId),
  ]);
  const error = lista.error ?? items.error;
  if (error) throw new Error(error.message);
  const fila = lista.data as { descuento_pct?: number | string; activo?: boolean } | null;
  if (!fila?.activo) return { lista: null, b2b: 'ninguno' };
  if (!(await correoConfirmado(supabase, authHeader, email))) {
    return { lista: null, b2b: 'sin_acreditar' };
  }

  const precios = new Map<string, number>();
  for (const item of (items.data ?? []) as Array<{ producto_id: string; precio: unknown }>) {
    const valor = Number(item.precio);
    if (valor > 0) precios.set(item.producto_id, valor);
  }
  return {
    lista: { descuentoPct: Number(fila.descuento_pct ?? 0), precios },
    b2b: 'aplicado',
  };
}

export async function consultarPrecios(
  supabase: Supabase,
  slugs: string[],
  authHeader: string | null,
  email: string
): Promise<PreciosConsultados> {
  if (slugs.length === 0) return { catalogo: new Map(), lista: null, b2b: 'ninguno' };
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  const limite = new Promise<never>((_, rechazar) => {
    temporizador = setTimeout(() => rechazar(new Error('sin respuesta a tiempo')), LIMITE_MS);
  });
  try {
    const consultas = Promise.all([
      supabase
        .from('productos')
        .select(
          'id, slug, moneda, precio_regular, precio_oferta, oferta_inicio, oferta_fin, tarifa_iva_pct, excluido_iva'
        )
        .in('slug', slugs)
        .eq('activo', true),
      consultarLista(supabase, authHeader, email),
    ]);
    const [productos, acuerdo] = await Promise.race([consultas, limite]);
    if (productos.error) throw new Error(productos.error.message);
    const filas = (productos.data ?? []) as Array<ProductoPrecio & { slug: string }>;
    return { catalogo: new Map(filas.map(p => [p.slug, p])), ...acuerdo };
  } catch (err) {
    console.error(
      'registrar-cotizacion: error consultando precios',
      err instanceof Error ? err.message : err
    );
    return { catalogo: null, lista: null, b2b: 'ninguno' };
  } finally {
    clearTimeout(temporizador);
  }
}
