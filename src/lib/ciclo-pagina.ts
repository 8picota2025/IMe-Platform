/**
 * Inicialización por página con <ClientRouter /> (View Transitions).
 *
 * Los scripts de módulo corren una sola vez por documento, pero cada
 * navegación reemplaza el DOM: lo enlazado directamente al cargar muere al
 * salir y volver. `enCadaPagina` ejecuta `init` al registrarse y en cada
 * `astro:page-load`, una única vez por elemento.
 *
 * La marca vive en el elemento (no en memoria) porque Astro puede volver a
 * ejecutar un script de módulo incrustado y registrar dos veces lo mismo.
 */

export type IniciarElemento<T extends HTMLElement> = (
  elemento: T,
  /** Se aborta al salir de la página: para listeners de window/document y observers. */
  senal: AbortSignal
) => void;

export function enCadaPagina<T extends HTMLElement = HTMLElement>(
  clave: string,
  selector: string,
  init: IniciarElemento<T>
): void {
  const marca = `data-ime-init-${clave}`;
  const ejecutar = () => {
    document.querySelectorAll<T>(selector).forEach(elemento => {
      if (elemento.hasAttribute(marca)) return;
      elemento.setAttribute(marca, '');
      const control = new AbortController();
      document.addEventListener('astro:before-swap', () => control.abort(), { once: true });
      init(elemento, control.signal);
    });
  };
  document.addEventListener('astro:page-load', ejecutar);
  ejecutar();
}

/**
 * Para respuestas que llegan tarde: indica si el visitante ya va hacia otra
 * página. `signal` se aborta en el cambio de DOM; la salida empieza antes.
 */
export function vigilarSalida(signal: AbortSignal): () => boolean {
  let saliendo = false;
  document.addEventListener('astro:before-preparation', () => (saliendo = true), { signal });
  return () => saliendo || signal.aborted;
}
