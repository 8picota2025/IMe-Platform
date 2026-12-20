/**
 * Document-level handlers for PDP commerce CTAs (add to cart / buy now /
 * sticky / footer). ProductoLanding's module script runs once per document
 * under <ClientRouter />, so per-button listeners on #cta-principal die after
 * the first client-side navigation — the same class of bug as contacto (#332).
 *
 * ProductoCard's delegated [data-add-carrito] listener intentionally skips
 * #cta-principal (hero binds its own quantity + buy-now). Sticky/footer lack
 * data-add-carrito entirely. This module owns those CTAs.
 */

import type { CarritoItem } from './carrito';

let abortController: AbortController | null = null;

export function checkoutPathForDocument(
  lang = typeof document !== 'undefined' ? document.documentElement.lang : 'es'
): string {
  return lang.toLowerCase().startsWith('en') ? '/en/checkout/' : '/es/checkout/';
}

export function readPdpQuantity(root: ParentNode = document): number {
  const output = root.querySelector<HTMLOutputElement>('[data-pdp-quantity]');
  const raw = output?.value ?? output?.textContent ?? '1';
  const n = Math.floor(Number(raw));
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, 99);
}

export function readPdpCartItem(
  btn: HTMLElement | null
): Omit<CarritoItem, 'cantidad'> | null {
  if (!btn) return null;
  const slug = btn.dataset['addCarrito'];
  const nombre = btn.dataset['nombre'];
  const precio = Number(btn.dataset['precio']);
  const moneda = btn.dataset['moneda'] ?? 'COP';
  const stockRaw = btn.dataset['stock'];
  const stock = stockRaw ? Number(stockRaw) : null;
  if (!slug || !nombre || Number.isNaN(precio)) return null;
  return {
    slug,
    nombre,
    precio,
    moneda,
    stock: Number.isFinite(stock) ? stock : null,
  };
}

function primaryAddButton(root: ParentNode = document): HTMLButtonElement | null {
  return root.querySelector<HTMLButtonElement>('#cta-principal [data-add-carrito]');
}

function stockLimit(btn: HTMLElement | null): number {
  const raw = Number(btn?.dataset['stock'] ?? '');
  return Number.isFinite(raw) && raw > 0 ? raw : 99;
}

function setQuantity(root: ParentNode, next: number): void {
  const output = root.querySelector<HTMLOutputElement>('[data-pdp-quantity]');
  if (output) output.value = String(next);
}

function confirmarAdd(btn: HTMLButtonElement): void {
  const original = btn.dataset['labelAgregar'] ?? btn.textContent ?? '';
  const agregado = btn.dataset['labelAgregado'] ?? original;
  btn.textContent = agregado;
  window.setTimeout(() => {
    btn.textContent = original;
  }, 1800);
}

function addToCartFromPdp(goCheckout: boolean, feedbackBtn?: HTMLButtonElement | null): void {
  const primary = primaryAddButton();
  const item = readPdpCartItem(primary);
  if (!item || !primary) return;
  const quantity = readPdpQuantity();
  const checkoutPath = checkoutPathForDocument();
  void import('./carrito').then(({ agregarAlCarrito, abrirCarrito }) => {
    agregarAlCarrito(item, quantity);
    confirmarAdd(feedbackBtn ?? primary);
    if (goCheckout) {
      window.location.href = checkoutPath;
      return;
    }
    abrirCarrito();
  });
}

function onDocumentClick(event: MouseEvent): void {
  const target = event.target;
  if (!(target instanceof Element)) return;

  if (target.closest('[data-pdp-quantity-decrease]')) {
    event.preventDefault();
    setQuantity(document, Math.max(1, readPdpQuantity() - 1));
    return;
  }
  if (target.closest('[data-pdp-quantity-increase]')) {
    event.preventDefault();
    const primary = primaryAddButton();
    setQuantity(document, Math.min(stockLimit(primary), readPdpQuantity() + 1));
    return;
  }

  const buyNow = target.closest<HTMLButtonElement>('[data-buy-now]');
  if (buyNow) {
    event.preventDefault();
    addToCartFromPdp(true, buyNow);
    return;
  }

  const sticky = target.closest<HTMLButtonElement>('[data-sticky-add-carrito]');
  if (sticky) {
    event.preventDefault();
    addToCartFromPdp(false, sticky);
    return;
  }

  const footer = target.closest<HTMLButtonElement>('[data-pdp-add-footer]');
  if (footer) {
    event.preventDefault();
    addToCartFromPdp(false, footer);
    return;
  }

  const addBtn = target.closest<HTMLButtonElement>('[data-add-carrito]');
  if (!addBtn || !addBtn.closest('#cta-principal')) return;
  event.preventDefault();
  addToCartFromPdp(false, addBtn);
}

/** Idempotent: safe to call on every astro:page-load. */
export function initPdpCommerceClickDelegation(): void {
  if (typeof document === 'undefined') return;
  abortController?.abort();
  abortController = new AbortController();
  document.addEventListener('click', onDocumentClick, {
    capture: true,
    signal: abortController.signal,
  });
}
