/**
 * Cambia la URL sin tocar el estado que guarda ClientRouter en la entrada
 * (`index`, `scrollX`, `scrollY`). Con `replaceState(null, …)` Astro ignora el
 * popstate de esa entrada: Atrás cambia la URL y deja en pantalla la página anterior.
 */
export function reemplazarUrl(url: string, extra: Record<string, unknown> = {}): void {
  const actual = history.state as Record<string, unknown> | null;
  history.replaceState(actual ? { ...actual, ...extra } : null, '', url);
}
