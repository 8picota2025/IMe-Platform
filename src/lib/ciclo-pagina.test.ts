import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enCadaPagina, vigilarSalida } from './ciclo-pagina';

/** Elemento mínimo: eventos + atributos. Basta para comprobar el enlace sin jsdom. */
class ElementoFalso extends EventTarget {
  private atributos = new Map<string, string>();
  hasAttribute(nombre: string) {
    return this.atributos.has(nombre);
  }
  setAttribute(nombre: string, valor: string) {
    this.atributos.set(nombre, valor);
  }
}

class DocumentoFalso extends EventTarget {
  dom: Record<string, ElementoFalso[]> = {};
  querySelectorAll(selector: string) {
    return this.dom[selector] ?? [];
  }
  /** Lo que hace ClientRouter: avisa, cambia el DOM y emite page-load. */
  navegar(dom: Record<string, ElementoFalso[]>) {
    this.dispatchEvent(new Event('astro:before-swap'));
    this.dom = dom;
    this.dispatchEvent(new Event('astro:page-load'));
  }
}

describe('enCadaPagina', () => {
  let doc: DocumentoFalso;

  beforeEach(() => {
    doc = new DocumentoFalso();
    vi.stubGlobal('document', doc);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('enlaza una sola vez aunque page-load también se emita en la primera carga', () => {
    const form = new ElementoFalso();
    const enviar = vi.fn();
    doc.dom = { '#f': [form] };
    enCadaPagina('f', '#f', el => el.addEventListener('submit', enviar));
    doc.dispatchEvent(new Event('astro:page-load'));
    form.dispatchEvent(new Event('submit'));
    expect(enviar).toHaveBeenCalledTimes(1);
  });

  it('vuelve a enlazar el elemento nuevo tras salir y volver, sin duplicar', () => {
    const enviar = vi.fn();
    doc.dom = { '#f': [new ElementoFalso()] };
    enCadaPagina('f', '#f', el => el.addEventListener('submit', enviar));
    let form = new ElementoFalso();
    for (let i = 0; i < 3; i++) {
      doc.navegar({});
      form = new ElementoFalso();
      doc.navegar({ '#f': [form] });
    }
    form.dispatchEvent(new Event('submit'));
    expect(enviar).toHaveBeenCalledTimes(1);
  });

  it('no duplica si Astro vuelve a ejecutar el mismo script', () => {
    const enviar = vi.fn();
    const registrar = () => enCadaPagina('f', '#f', el => el.addEventListener('submit', enviar));
    registrar();
    const form = new ElementoFalso();
    doc.dom = { '#f': [form] };
    registrar();
    doc.dispatchEvent(new Event('astro:page-load'));
    form.dispatchEvent(new Event('submit'));
    expect(enviar).toHaveBeenCalledTimes(1);
  });

  it('aborta la señal al salir: los listeners de window no se acumulan', () => {
    const ventana = new EventTarget();
    const alDesplazar = vi.fn();
    doc.dom = { '#f': [new ElementoFalso()] };
    enCadaPagina('f', '#f', (_el, signal) =>
      ventana.addEventListener('scroll', alDesplazar, { signal })
    );
    doc.navegar({});
    ventana.dispatchEvent(new Event('scroll'));
    expect(alDesplazar).not.toHaveBeenCalled();
    doc.navegar({ '#f': [new ElementoFalso()] });
    ventana.dispatchEvent(new Event('scroll'));
    expect(alDesplazar).toHaveBeenCalledTimes(1);
  });
});

describe('vigilarSalida', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('una respuesta tardía no debe redirigir desde que empieza la salida', () => {
    for (const evento of ['astro:before-preparation', 'astro:before-swap']) {
      const doc = new DocumentoFalso();
      vi.stubGlobal('document', doc);
      doc.dom = { '#f': [new ElementoFalso()] };
      let haSalido = () => false;
      enCadaPagina('f', '#f', (_el, signal) => (haSalido = vigilarSalida(signal)));
      expect(haSalido()).toBe(false);
      doc.dispatchEvent(new Event(evento));
      expect(haSalido()).toBe(true);
    }
  });
});
