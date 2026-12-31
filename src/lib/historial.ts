/**
 * Cambia la URL sin tocar el estado que guarda ClientRouter en la entrada
 * (`index`, `scrollX`, `scrollY`). Con `replaceState(null, …)` Astro ignora el
 * popstate de esa entrada: Atrás cambia la URL y deja en pantalla la página anterior.
 */
export function reemplazarUrl(url: string, extra: Record<string, unknown> = {}): void {
  const actual = history.state as Record<string, unknown> | null;
  history.replaceState(actual ? { ...actual, ...extra } : null, '', url);
}

/**
 * Nueva entrada de historial para una búsqueda confirmada.
 * Conserva el estado de Astro e incrementa `index` para que Atrás restaure
 * la consulta anterior en lugar de salir del catálogo.
 */
/**
 * Confirmar una búsqueda siempre crea una entrada nueva, aunque el debounce
 * de 220 ms ya haya escrito el mismo `?q=` con replaceState.
 */
export function debeCrearEntradaDeBusqueda(confirmar: boolean): boolean {
  return confirmar;
}

export function empujarUrl(url: string, extra: Record<string, unknown> = {}): void {
  const actual = history.state as Record<string, unknown> | null;
  if (!actual) {
    history.pushState(null, '', url);
    return;
  }
  const indice = typeof actual['index'] === 'number' ? actual['index'] + 1 : undefined;
  history.pushState(
    {
      ...actual,
      ...extra,
      ...(indice !== undefined ? { index: indice } : {}),
      scrollX: 0,
      scrollY: 0,
    },
    '',
    url
  );
}

/**
 * Al pulsar un enlace a la URL en la que ya se está, Astro no crea otra entrada:
 * la página nueva heredaría lo guardado con `extra`. Un enlace empieza de cero;
 * solo Atrás/Adelante (y recargar) restauran. Para `astro:before-preparation`.
 */
export function olvidarSiReabre(evento: Event, clave: string): void {
  const { navigationType, to } = evento as Event & { navigationType?: string; to?: URL };
  const actual = history.state as Record<string, unknown> | null;
  if (!actual || navigationType === 'traverse' || to?.href !== location.href) return;
  const { [clave]: _olvidado, ...resto } = actual;
  history.replaceState(resto, '', location.href);
}
