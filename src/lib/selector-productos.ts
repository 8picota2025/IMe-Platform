/**
 * Selector de productos del formulario de contacto: solo permite elegir equipos del
 * catálogo publicado. El servidor vuelve a comprobarlo (`filtro-solicitudes.ts`).
 */

export interface ProductoElegible {
  slug: string;
  nombre: string;
  texto_busqueda?: string;
}

export interface SelectorProductos {
  elegidos(): Array<{ slug: string; nombre: string; cantidad: number }>;
  /** Marca los productos cuyo nombre coincide exactamente (enlaces del asesor). */
  preseleccionar(nombres: readonly string[]): Promise<void>;
  /** false si queda texto escrito sin elegir un producto; muestra el aviso. */
  validar(): boolean;
  limpiar(): void;
}

const MAX_ELEGIDOS = 20;
const MAX_RESULTADOS = 8;

const plano = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Todos los términos deben aparecer; primero las coincidencias en el nombre. */
export function buscarProductos(
  catalogo: readonly ProductoElegible[],
  consulta: string,
  maximo = MAX_RESULTADOS
): ProductoElegible[] {
  const terminos = plano(consulta).split(' ').filter(Boolean);
  if (terminos.join('').length < 2) return [];
  const contiene = (texto: string) => terminos.every(t => texto.includes(t));
  const porNombre: ProductoElegible[] = [];
  const porTexto: ProductoElegible[] = [];
  for (const p of catalogo) {
    const nombre = plano(p.nombre);
    if (contiene(nombre)) porNombre.push(p);
    else if (contiene(`${nombre} ${plano(p.texto_busqueda ?? '')}`)) porTexto.push(p);
  }
  return [...porNombre, ...porTexto].slice(0, maximo);
}

export function buscarPorNombre(
  catalogo: readonly ProductoElegible[],
  nombre: string
): ProductoElegible | null {
  const buscado = plano(nombre);
  return (buscado && catalogo.find(p => plano(p.nombre) === buscado)) || null;
}

function esElegible(valor: unknown): valor is ProductoElegible {
  const p = valor as Partial<ProductoElegible> | null;
  return typeof p?.slug === 'string' && typeof p.nombre === 'string';
}

export function iniciarSelectorProductos(form: HTMLFormElement | null): SelectorProductos | null {
  const raiz = form?.querySelector<HTMLElement>('[data-selector-productos]');
  const campo = raiz?.querySelector<HTMLInputElement>('[data-selector-busqueda]');
  const lista = raiz?.querySelector<HTMLUListElement>('[data-selector-resultados]');
  const marcados = raiz?.querySelector<HTMLUListElement>('[data-selector-elegidos]');
  const aviso = raiz?.querySelector<HTMLElement>('[data-selector-aviso]');
  if (!raiz || !campo || !lista || !marcados || !aviso) return null;

  const en = raiz.dataset['locale'] === 'en';
  const elegidos = new Map<string, ProductoElegible>();
  let pendiente: Promise<ProductoElegible[]> | null = null;

  /** Lanza si el catálogo no carga, para no confundirlo con «sin resultados». */
  function cargar(): Promise<ProductoElegible[]> {
    pendiente ??= fetch(`/data/catalogo-index.${en ? 'en' : 'es'}.json`)
      .then(async res => {
        if (!res.ok) throw new Error(`catalogo ${res.status}`);
        const datos = (await res.json()) as unknown;
        return Array.isArray(datos) ? datos.filter(esElegible) : [];
      })
      .catch((error: unknown) => {
        pendiente = null;
        throw error;
      });
    return pendiente;
  }

  function avisar(texto: string, error = false) {
    aviso!.textContent = texto;
    aviso!.classList.toggle('es-error', error);
    if (error) campo!.setAttribute('aria-invalid', 'true');
    else campo!.removeAttribute('aria-invalid');
  }

  function cerrar() {
    lista!.replaceChildren();
    lista!.hidden = true;
  }

  function pintarElegidos() {
    marcados!.hidden = elegidos.size === 0;
    marcados!.replaceChildren(
      ...[...elegidos.values()].map(p => {
        const li = document.createElement('li');
        const nombre = document.createElement('span');
        nombre.textContent = p.nombre;
        const quitar = document.createElement('button');
        quitar.type = 'button';
        quitar.textContent = '×';
        quitar.setAttribute('aria-label', `${en ? 'Remove' : 'Quitar'} ${p.nombre}`);
        quitar.addEventListener('click', () => {
          elegidos.delete(p.slug);
          pintarElegidos();
          campo!.focus();
        });
        li.append(nombre, quitar);
        return li;
      })
    );
  }

  function elegir(p: ProductoElegible) {
    if (elegidos.size >= MAX_ELEGIDOS) {
      avisar(en ? `Maximum ${MAX_ELEGIDOS} products.` : `Máximo ${MAX_ELEGIDOS} productos.`, true);
      return;
    }
    elegidos.set(p.slug, p);
    pintarElegidos();
    campo!.value = '';
    cerrar();
    avisar(en ? `Added: ${p.nombre}` : `Añadido: ${p.nombre}`);
    campo!.focus();
  }

  async function buscar() {
    const consulta = campo!.value;
    if (consulta.trim().length < 2) {
      cerrar();
      avisar('');
      return;
    }
    let catalogo: ProductoElegible[];
    try {
      catalogo = await cargar();
    } catch {
      cerrar();
      avisar(
        en
          ? 'The catalog could not be loaded. Clear this field and tell us in the message.'
          : 'No se pudo cargar el catálogo. Vacía este campo y cuéntanoslo en el mensaje.',
        true
      );
      return;
    }
    if (consulta !== campo!.value) return; // Ya se escribió otra cosa.
    const resultados = buscarProductos(catalogo, consulta);
    lista!.replaceChildren(
      ...resultados.map(p => {
        const li = document.createElement('li');
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.textContent = p.nombre;
        boton.addEventListener('click', () => elegir(p));
        li.append(boton);
        return li;
      })
    );
    lista!.hidden = resultados.length === 0;
    if (resultados.length === 0) {
      avisar(en ? 'No catalog products match.' : 'Ningún producto del catálogo coincide.');
    } else {
      avisar(
        en
          ? `${resultados.length} shown. Choose one to add it.`
          : `${resultados.length} en la lista. Elige uno para añadirlo.`
      );
    }
  }

  campo.addEventListener('focus', () => void cargar().catch(() => undefined), { once: true });
  campo.addEventListener('input', () => void buscar());
  campo.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      // Enter elige el primero; nunca envía el formulario a medias.
      event.preventDefault();
      lista.querySelector('button')?.click();
    } else if (event.key === 'Escape') cerrar();
  });

  return {
    elegidos: () =>
      [...elegidos.values()].map(({ slug, nombre }) => ({ slug, nombre, cantidad: 1 })),
    async preseleccionar(nombres) {
      const catalogo = await cargar().catch(() => []);
      for (const nombre of nombres.slice(0, MAX_ELEGIDOS)) {
        const p = buscarPorNombre(catalogo, nombre);
        if (p) elegidos.set(p.slug, p);
      }
      pintarElegidos();
    },
    validar() {
      if (!campo.value.trim()) return true;
      avisar(
        en
          ? 'Choose a product from the list, or clear this field and tell us in the message.'
          : 'Elige un producto de la lista, o vacía este campo y cuéntanoslo en el mensaje.',
        true
      );
      campo.focus();
      return false;
    },
    limpiar() {
      elegidos.clear();
      pintarElegidos();
      cerrar();
      avisar('');
    },
  };
}
