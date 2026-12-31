/**
 * Panel de autocompletado del buscador guiado.
 * El índice y el filtro del listado viven en catalogo-cliente; aquí solo
 * se pinta el desplegable y se navega con teclado.
 */
import { t, type Locale } from '../i18n/utils';
import type { CatalogoIndexItem } from './catalogo';
import { normalizarTexto } from './normalizar-texto';
import {
  buscarGuiado,
  partesResaltadas,
  tokensConsulta,
  type ResultadoBuscador,
} from './buscador-guiado';
import { getAccionComercial } from './comercial';
import { buildWhatsAppHref } from './contacto-oficial';
import { fichaSinMencionPrecio } from './ficha-sin-precio';
import { formatMoneda, tienePrecioPublico } from './format';

const PLACEHOLDER = '/assets/img-placeholder.svg';
const DEBOUNCE_MS = 140;

export interface BuscadorGuiadoHandle {
  close: () => void;
  cleanup: () => void;
}

function productoHref(locale: Locale, slug: string): string {
  const segmento = locale === 'en' ? 'products' : 'productos';
  return `/${locale}/${segmento}/${slug}/`;
}

function svg(paths: string[]): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const icono = document.createElementNS(ns, 'svg');
  icono.setAttribute('viewBox', '0 0 24 24');
  icono.setAttribute('width', '18');
  icono.setAttribute('height', '18');
  icono.setAttribute('fill', 'none');
  icono.setAttribute('stroke', 'currentColor');
  icono.setAttribute('stroke-width', '2');
  icono.setAttribute('stroke-linecap', 'round');
  icono.setAttribute('stroke-linejoin', 'round');
  icono.setAttribute('aria-hidden', 'true');
  for (const d of paths) {
    const trazo = document.createElementNS(ns, 'path');
    trazo.setAttribute('d', d);
    icono.append(trazo);
  }
  return icono;
}

function iconoLupa(): SVGSVGElement {
  const icono = svg(['M20 20l-3.5-3.5']);
  const circulo = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circulo.setAttribute('cx', '11');
  circulo.setAttribute('cy', '11');
  circulo.setAttribute('r', '7');
  icono.prepend(circulo);
  return icono;
}

function iconoPin(): SVGSVGElement {
  const icono = svg(['M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z']);
  const circulo = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circulo.setAttribute('cx', '12');
  circulo.setAttribute('cy', '10');
  circulo.setAttribute('r', '2.2');
  icono.append(circulo);
  return icono;
}

function textoResaltado(nodo: HTMLElement, texto: string, query: string): void {
  nodo.replaceChildren();
  for (const parte of partesResaltadas(texto, query)) {
    if (!parte.marca) {
      nodo.append(parte.texto);
      continue;
    }
    const marca = document.createElement('mark');
    marca.textContent = parte.texto;
    nodo.append(marca);
  }
}

function opcion(id: string, accion: string): HTMLButtonElement {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'buscador-guiado__opcion';
  boton.id = id;
  boton.role = 'option';
  boton.dataset['buscadorOpcion'] = '';
  boton.dataset['accion'] = accion;
  return boton;
}

function precioDe(item: CatalogoIndexItem, locale: Locale): string {
  if (fichaSinMencionPrecio(item.slug)) return t(locale, 'producto.catalogo_consulta_precio');
  if (!tienePrecioPublico(item.precio)) return t(locale, 'producto.precio_solicitud_corto');
  return (
    formatMoneda(item.precio, item.moneda, locale) ?? t(locale, 'producto.precio_solicitud_corto')
  );
}

function ctaProducto(item: CatalogoIndexItem, locale: Locale, href: string): HTMLElement {
  const accion = getAccionComercial(
    {
      precio: item.precio ?? null,
      disponible: item.disponible,
      stock: item.stock,
      fulfillment_mode: item.fulfillment_mode,
    },
    locale
  );
  const imagen = item.imagen_principal || PLACEHOLDER;
  if (accion.tipo === 'consultar') {
    const enlace = document.createElement('a');
    enlace.className = 'buscador-guiado__cotizar';
    enlace.href = buildWhatsAppHref(`${t(locale, 'catalogo.guiado_cotizar')}: ${item.nombre}`);
    enlace.target = '_blank';
    enlace.rel = 'noopener noreferrer';
    enlace.textContent = t(locale, 'catalogo.guiado_cotizar');
    return enlace;
  }
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'buscador-guiado__cotizar';
  if (accion.tipo === 'carrito' && tienePrecioPublico(item.precio)) {
    boton.dataset['addCarrito'] = item.slug;
    boton.dataset['nombre'] = item.nombre;
    boton.dataset['precio'] = String(item.precio);
    boton.dataset['moneda'] = item.moneda || 'COP';
    boton.dataset['stock'] = item.stock == null ? '' : String(item.stock);
    boton.dataset['labelAgregar'] = t(locale, 'catalogo.guiado_anadir');
    boton.dataset['labelAgregado'] = t(locale, 'carrito.agregado');
    boton.textContent = t(locale, 'catalogo.guiado_anadir');
    return boton;
  }
  boton.dataset['addCotizacion'] = item.slug;
  boton.dataset['nombre'] = item.nombre;
  boton.dataset['imagen'] = imagen;
  boton.dataset['url'] = href;
  if (item.marca) boton.dataset['marca'] = item.marca;
  boton.dataset['labelAgregar'] = t(locale, 'catalogo.guiado_cotizar');
  boton.dataset['labelAgregado'] = t(locale, 'cotizacion_equipos.agregado');
  boton.textContent = t(locale, 'catalogo.guiado_cotizar');
  return boton;
}

function filaProducto(
  item: CatalogoIndexItem,
  locale: Locale,
  query: string,
  id: string
): HTMLElement {
  const href = productoHref(locale, item.slug);
  const fila = document.createElement('div');
  fila.className = 'buscador-guiado__fila';
  fila.id = id;
  fila.role = 'option';
  fila.dataset['buscadorOpcion'] = '';
  fila.dataset['accion'] = 'producto';
  fila.dataset['href'] = href;

  const enlace = document.createElement('a');
  enlace.className = 'buscador-guiado__producto';
  enlace.href = href;

  const foto = document.createElement('img');
  foto.className = 'buscador-guiado__foto';
  foto.src = item.imagen_principal || PLACEHOLDER;
  foto.alt = '';
  foto.width = 56;
  foto.height = 56;
  foto.loading = 'lazy';
  foto.decoding = 'async';
  let fotoRota = false;
  foto.addEventListener('error', () => {
    if (fotoRota) return;
    fotoRota = true;
    foto.src = PLACEHOLDER;
  });

  const textos = document.createElement('span');
  textos.className = 'buscador-guiado__textos';
  const nombre = document.createElement('span');
  nombre.className = 'buscador-guiado__nombre';
  textoResaltado(nombre, item.nombre, query);
  const categoria = document.createElement('span');
  categoria.className = 'buscador-guiado__categoria';
  const tipo = item.tipo?.nombre ?? '';
  const mismaCategoria =
    tipo !== '' && normalizarTexto(tipo) === normalizarTexto(item.familia.nombre);
  categoria.textContent =
    tipo && !mismaCategoria ? `${item.familia.nombre} · ${tipo}` : item.familia.nombre;
  textos.append(nombre, categoria);
  enlace.append(foto, textos);

  const precio = document.createElement('span');
  precio.className = 'buscador-guiado__precio';
  precio.textContent = precioDe(item, locale);

  fila.append(enlace, precio, ctaProducto(item, locale, href));
  return fila;
}

function pintar(resultados: HTMLElement, data: ResultadoBuscador, locale: Locale): void {
  resultados.replaceChildren();
  const grid = document.createElement('div');
  grid.className = 'buscador-guiado__grid';

  const productos = document.createElement('div');
  productos.className = 'buscador-guiado__col';
  const cabeza = document.createElement('div');
  cabeza.className = 'buscador-guiado__cabeza';
  const etiqueta = document.createElement('p');
  etiqueta.className = 'buscador-guiado__kicker';
  etiqueta.textContent = t(locale, 'catalogo.guiado_productos');
  cabeza.append(etiqueta);
  if (data.total > 0) {
    const ver = opcion('buscador-opcion-ver', 'resultados');
    ver.classList.add('buscador-guiado__ver');
    ver.textContent =
      data.total === 1
        ? t(locale, 'catalogo.guiado_ver_uno')
        : t(locale, 'catalogo.guiado_ver').replace('{n}', String(data.total));
    ver.append(' →');
    cabeza.append(ver);
  }
  productos.append(cabeza);
  if (data.productos.length === 0) {
    const vacio = document.createElement('p');
    vacio.className = 'buscador-guiado__vacio';
    vacio.textContent = t(locale, 'catalogo.guiado_sin');
    productos.append(vacio);
  } else {
    data.productos.forEach((item, index) => {
      productos.append(filaProducto(item, locale, data.consulta, `buscador-opcion-p-${index}`));
    });
  }

  const lateral = document.createElement('div');
  lateral.className = 'buscador-guiado__col buscador-guiado__col--lateral';
  if (data.categorias.length > 0) {
    const titulo = document.createElement('p');
    titulo.className = 'buscador-guiado__kicker';
    titulo.append(iconoPin(), document.createTextNode(t(locale, 'catalogo.guiado_categorias')));
    lateral.append(titulo);
    for (const [index, categoria] of data.categorias.entries()) {
      const boton = opcion(`buscador-opcion-c-${index}`, 'categoria');
      boton.dataset['slug'] = categoria.slug;
      boton.textContent = categoria.nombre;
      lateral.append(boton);
    }
  }
  if (data.usos.length > 0) {
    const titulo = document.createElement('p');
    titulo.className = 'buscador-guiado__kicker';
    titulo.append(iconoLupa(), document.createTextNode(t(locale, 'catalogo.guiado_sugerencias')));
    lateral.append(titulo);
    for (const [index, uso] of data.usos.entries()) {
      const boton = opcion(`buscador-opcion-u-${index}`, 'uso');
      boton.dataset['q'] = uso;
      boton.textContent = uso;
      lateral.append(boton);
    }
  }

  grid.append(productos);
  if (lateral.childElementCount > 0) grid.append(lateral);
  resultados.append(grid);
}

function opciones(panel: HTMLElement): HTMLElement[] {
  return [...panel.querySelectorAll<HTMLElement>('[data-buscador-opcion]')];
}

export function bindBuscadorGuiado(
  locale: Locale,
  acciones: {
    onCommitQuery: (query: string) => void;
    onSelectFamilia: (slug: string) => void;
  }
): BuscadorGuiadoHandle {
  const inputEl = document.getElementById('catalogo-buscar');
  const panelEl = document.getElementById('buscador-guiado-panel');
  const resultadosEl = document.getElementById('buscador-guiado-resultados');
  const estado = document.getElementById('buscador-guiado-estado');
  const form = document.getElementById('buscador-guiado-form');
  if (
    !(inputEl instanceof HTMLInputElement) ||
    !(panelEl instanceof HTMLElement) ||
    !(resultadosEl instanceof HTMLElement)
  ) {
    return { close: () => undefined, cleanup: () => undefined };
  }
  const input: HTMLInputElement = inputEl;
  const panel: HTMLElement = panelEl;
  const resultados: HTMLElement = resultadosEl;

  let indice: CatalogoIndexItem[] | null = null;
  let carga: Promise<CatalogoIndexItem[]> | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let serie = 0;
  let activo = -1;
  let silenciarApertura = false;

  function cargarIndice(): Promise<CatalogoIndexItem[]> {
    if (indice) return Promise.resolve(indice);
    if (!carga) {
      carga = fetch(`/data/catalogo-index.${locale}.json`, {
        headers: { Accept: 'application/json' },
      })
        .then(async response => {
          if (!response.ok) return [];
          const data = (await response.json()) as unknown;
          return Array.isArray(data) ? (data as CatalogoIndexItem[]) : [];
        })
        .catch(() => [])
        .then(items => {
          indice = items;
          return items;
        });
    }
    return carga;
  }

  function marcarActivo(siguiente: number): void {
    const lista = opciones(panel);
    activo = lista.length === 0 ? -1 : siguiente;
    lista.forEach((nodo, index) => {
      const seleccionado = index === activo;
      nodo.classList.toggle('is-active', seleccionado);
      nodo.setAttribute('aria-selected', seleccionado ? 'true' : 'false');
      if (seleccionado) {
        input.setAttribute('aria-activedescendant', nodo.id);
        const caja = resultados.getBoundingClientRect();
        const item = nodo.getBoundingClientRect();
        if (item.bottom > caja.bottom) resultados.scrollTop += item.bottom - caja.bottom + 8;
        else if (item.top < caja.top) resultados.scrollTop -= caja.top - item.top + 8;
      }
    });
    if (activo < 0) input.removeAttribute('aria-activedescendant');
  }

  function cerrar(): void {
    panel.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    activo = -1;
    if (estado) estado.textContent = '';
  }

  function abrir(): void {
    panel.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }

  function activar(nodo: HTMLElement): void {
    const accion = nodo.dataset['accion'];
    if (accion === 'producto' && nodo.dataset['href']) {
      window.location.href = nodo.dataset['href'];
      return;
    }
    if (accion === 'resultados') {
      acciones.onCommitQuery(input.value);
      cerrar();
      return;
    }
    if (accion === 'categoria' && nodo.dataset['slug']) {
      acciones.onSelectFamilia(nodo.dataset['slug']);
      cerrar();
      return;
    }
    if (accion === 'uso' && nodo.dataset['q']) {
      input.value = nodo.dataset['q'];
      acciones.onCommitQuery(nodo.dataset['q']);
      cerrar();
    }
  }

  async function actualizar(seleccionarPrimero = false): Promise<void> {
    const id = (serie += 1);
    const query = input.value.trim();
    if (tokensConsulta(query).length === 0) {
      cerrar();
      resultados.replaceChildren();
      return;
    }
    if (silenciarApertura) return;
    abrir();
    const items = await cargarIndice();
    if (id !== serie || silenciarApertura) {
      cerrar();
      return;
    }
    const data = buscarGuiado(items, query, locale);
    pintar(resultados, data, locale);
    marcarActivo(seleccionarPrimero ? 0 : -1);
    if (estado) {
      estado.textContent = t(locale, 'catalogo.guiado_estado').replace('{n}', String(data.total));
    }
  }

  function programar(): void {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      void actualizar();
    }, DEBOUNCE_MS);
  }

  const onInput = () => {
    silenciarApertura = false;
    programar();
  };
  const onFocus = () => {
    void cargarIndice();
    if (silenciarApertura) return;
    if (tokensConsulta(input.value).length > 0) programar();
  };
  const onKeyDown = (evento: KeyboardEvent) => {
    if (panel.hidden && evento.key !== 'ArrowDown') return;
    const lista = opciones(panel);
    if (evento.key === 'ArrowDown') {
      evento.preventDefault();
      if (panel.hidden) {
        void actualizar(true);
        return;
      }
      marcarActivo(activo >= lista.length - 1 ? 0 : activo + 1);
      return;
    }
    if (evento.key === 'ArrowUp') {
      evento.preventDefault();
      marcarActivo(activo <= 0 ? lista.length - 1 : activo - 1);
      return;
    }
    if (evento.key === 'Enter' && activo >= 0 && lista[activo]) {
      evento.preventDefault();
      activar(lista[activo]);
      return;
    }
    if (evento.key === 'Escape') {
      evento.preventDefault();
      cerrar();
    }
  };
  const onSubmit = (evento: Event) => {
    evento.preventDefault();
    silenciarApertura = true;
    if (timer) clearTimeout(timer);
    serie += 1;
    acciones.onCommitQuery(input.value);
    cerrar();
  };
  const onResultadosClick = (evento: MouseEvent) => {
    const target = evento.target;
    if (!(target instanceof Element)) return;
    const nodo = target.closest<HTMLElement>('[data-buscador-opcion]');
    if (!nodo || !panel.contains(nodo)) return;
    const interactivo = target.closest('a, button');
    if (interactivo && interactivo !== nodo) return;
    evento.preventDefault();
    activar(nodo);
  };
  const onPointerDown = (evento: Event) => {
    if (panel.hidden) return;
    const target = evento.target;
    if (!(target instanceof Node)) return;
    if (panel.contains(target) || input.contains(target)) return;
    cerrar();
  };
  const onDocumentKey = (evento: KeyboardEvent) => {
    if (evento.key !== 'Escape' || panel.hidden) return;
    cerrar();
    input.focus();
  };

  input.addEventListener('input', onInput);
  input.addEventListener('focus', onFocus);
  input.addEventListener('keydown', onKeyDown);
  form?.addEventListener('submit', onSubmit);
  resultados.addEventListener('click', onResultadosClick);
  document.addEventListener('pointerdown', onPointerDown);
  document.addEventListener('keydown', onDocumentKey);

  return {
    close: cerrar,
    cleanup: () => {
      if (timer) clearTimeout(timer);
      serie += 1;
      input.removeEventListener('input', onInput);
      input.removeEventListener('focus', onFocus);
      input.removeEventListener('keydown', onKeyDown);
      form?.removeEventListener('submit', onSubmit);
      resultados.removeEventListener('click', onResultadosClick);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onDocumentKey);
    },
  };
}
