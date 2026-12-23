/**
 * Client boot for /es/cotizacion/formalizar and /en/quote/formalize.
 *
 * Under <ClientRouter />, the page module script runs once per document. A
 * one-shot `void load()` at import time binds the first visit's DOM and never
 * re-runs after soft navigation away + back — status stays on "Validando…"
 * and Wompi / transfer stay hidden. Re-init on every astro:page-load.
 */

import { getSupabaseClient } from './supabase';
import { verificarNitCampo, type TipoDocumentoFiscal } from './nit-dian';
import { htmlResumenFormalizar, saludoFormalizar } from './formalizar-resumen';

export type FormalizarLocale = 'es' | 'en';

type Linea = {
  slug: string;
  nombre: string;
  nombre_en?: string | null;
  notas?: string | null;
  notas_en?: string | null;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  moneda: string;
};

type Preview = {
  id: string;
  nombre?: string;
  empresa?: string;
  email?: string;
  telefono?: string;
  nit?: string;
  direccion?: string;
  ciudad?: string;
  pais?: string;
  condiciones?: string;
  condiciones_en?: string | null;
  validez_hasta?: string;
  idioma?: string | null;
  moneda: string;
  total: number;
  iva_resumen?: string;
  wompi_url?: string | null;
  permite_pago_wompi?: boolean;
  permite_factura_electronica?: boolean;
  lineas: Linea[];
};

type FormalizarCopy = {
  incompleteLink: string;
  connectError: string;
  validateError: string;
  unavailable: string;
  greetingFallback: (nombre: string) => string;
  wompiLabel: (total: string) => string;
  wompiPreparing: string;
  wompiStartError: string;
  wompiUnavailable: string;
  receiptRequired: string;
  receiptTooLarge: string;
  submitting: string;
  invalidTaxId: string;
  registerError: string;
  receiptOk: (referencia: string) => string;
  thanks: (factura: boolean) => string;
  networkError: string;
  fileReadError: string;
  nitOk: (formateado: string | undefined) => string;
  docOk: string;
  docInvalid: string;
};

const COPY: Record<FormalizarLocale, FormalizarCopy> = {
  es: {
    incompleteLink: 'Enlace incompleto. Usa el enlace del correo de cotización.',
    connectError: 'No se pudo conectar. Intenta de nuevo más tarde.',
    validateError: 'No se pudo validar la cotización.',
    unavailable: 'Cotización no disponible para formalizar.',
    greetingFallback: nombre =>
      `Hola ${nombre}. Revisa la oferta. Puedes pagar por transferencia o con Wompi.`,
    wompiLabel: total => `Pagar ${total} con Wompi`,
    wompiPreparing: 'Preparando pago…',
    wompiStartError: 'No se pudo iniciar el pago Wompi.',
    wompiUnavailable: 'Wompi no disponible.',
    receiptRequired: 'Adjunta el comprobante de transferencia.',
    receiptTooLarge: 'El archivo supera 5 MB.',
    submitting: 'Enviando comprobante…',
    invalidTaxId: 'Documento fiscal inválido',
    registerError: 'No se pudo registrar el pago.',
    receiptOk: referencia =>
      `Comprobante recibido. Pedido ${referencia} pendiente de validación. Te confirmaremos por correo.`,
    thanks: factura =>
      `Gracias. Nuestro equipo validará la transferencia.${
        factura ? ' La factura electrónica se emitirá al confirmar el pago.' : ''
      }`,
    networkError: 'Error de red al enviar el comprobante.',
    fileReadError: 'No se pudo leer el archivo',
    nitOk: formateado => `NIT válido: ${formateado}`,
    docOk: 'Documento con formato válido',
    docInvalid: 'Documento inválido',
  },
  en: {
    incompleteLink: 'Incomplete link. Use the link from the quote email.',
    connectError: 'Could not connect. Try again later.',
    validateError: 'Could not validate the quote.',
    unavailable: 'Quote not available for formalization.',
    greetingFallback: nombre =>
      `Hello ${nombre}. Review the offer. You can pay by bank transfer or with Wompi.`,
    wompiLabel: total => `Pay ${total} with Wompi`,
    wompiPreparing: 'Preparing payment…',
    wompiStartError: 'Could not start Wompi checkout.',
    wompiUnavailable: 'Wompi unavailable.',
    receiptRequired: 'Attach the transfer receipt.',
    receiptTooLarge: 'File exceeds 5 MB.',
    submitting: 'Submitting receipt…',
    invalidTaxId: 'Invalid tax ID',
    registerError: 'Could not register payment.',
    receiptOk: referencia =>
      `Receipt received. Order ${referencia} pending validation. We will confirm by email.`,
    thanks: factura =>
      `Thank you. Our team will validate the transfer.${
        factura ? ' The electronic invoice will be issued when payment is confirmed.' : ''
      }`,
    networkError: 'Network error submitting the receipt.',
    fileReadError: 'Could not read the file',
    nitOk: formateado => `Valid NIT: ${formateado}`,
    docOk: 'Valid document format',
    docInvalid: 'Invalid document',
  },
};

/** Parse id + token from the formalizar query string (email HTML entity amp;t). */
export function leerCredencialesFormalizar(search: string): { id: string; token: string } {
  const raw = search.startsWith('?') ? search.slice(1) : search;
  const params = new URLSearchParams(raw);
  const id = (params.get('id') ?? '').trim();
  const token = (params.get('t') ?? params.get('amp;t') ?? '').trim();
  return { id, token };
}

function money(value: number, moneda: string): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: moneda || 'COP',
    maximumFractionDigits: moneda === 'COP' ? 0 : 2,
  }).format(value);
}

function fileToBase64(file: File, fileReadError: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error(fileReadError));
    reader.readAsDataURL(file);
  });
}

async function messageFromInvokeError(
  error: { message?: string; context?: unknown },
  fallback: string
): Promise<string> {
  const context = error.context;
  if (context instanceof Response) {
    try {
      const json = (await context.clone().json()) as {
        error?: { message?: string; code?: string };
      };
      if (json?.error?.message) return json.error.message;
    } catch {
      /* ignore */
    }
  }
  return error.message || fallback;
}

let abortController: AbortController | null = null;
let loadGeneration = 0;

/**
 * Idempotent boot. Safe on every `astro:page-load`. No-ops when the formalizar
 * root is not in the document (other pages after ClientRouter navigation).
 */
export function initFormalizarPage(locale: FormalizarLocale): void {
  if (typeof document === 'undefined') return;

  abortController?.abort();
  abortController = new AbortController();
  const { signal } = abortController;
  const generation = ++loadGeneration;
  const copy = COPY[locale];

  const rootEl = document.querySelector<HTMLElement>('[data-formalizar-root]');
  if (!rootEl) return;
  const root: HTMLElement = rootEl;

  const { id, token } = leerCredencialesFormalizar(location.search);
  const statusEl = root.querySelector<HTMLElement>('[data-formalizar-status]');
  const contentEl = root.querySelector<HTMLElement>('[data-formalizar-content]');
  const form = root.querySelector<HTMLFormElement>('[data-formalizar-form]');
  const bankEl = root.querySelector<HTMLElement>('[data-formalizar-bank]');
  const formStatus = root.querySelector<HTMLElement>('[data-formalizar-form-status]');
  const submitBtn = root.querySelector<HTMLButtonElement>('[data-formalizar-submit]');
  const fiscalBox = root.querySelector<HTMLElement>('[data-formalizar-fiscal]');
  const fiscalToggle = root.querySelector<HTMLInputElement>('[data-fiscal-toggle]');
  const fiscalFields = root.querySelector<HTMLElement>('[data-fiscal-fields]');
  const nitInput = form?.querySelector<HTMLInputElement>('[data-nit-input]');
  const nitHint = form?.querySelector<HTMLElement>('[data-nit-hint]');
  const tipoDocSelect = form?.querySelector<HTMLSelectElement>('[name="tipo_documento"]');

  const stillCurrent = () => !signal.aborted && generation === loadGeneration;

  function showError(msg: string) {
    if (!statusEl || !stillCurrent()) return;
    statusEl.textContent = msg;
    statusEl.classList.add('formalizar__error');
  }

  function syncFiscalRequired() {
    if (!stillCurrent()) return;
    const enabled = Boolean(fiscalToggle?.checked);
    if (fiscalFields) fiscalFields.hidden = !enabled;
    form
      ?.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-fiscal-required]')
      .forEach(el => {
        el.required = enabled;
      });
  }

  function syncNitHint() {
    if (!nitInput || !nitHint || !stillCurrent()) return;
    const tipo = (tipoDocSelect?.value || 'NIT') as TipoDocumentoFiscal;
    if (!nitInput.value.trim()) {
      nitHint.textContent = '';
      return;
    }
    const r = verificarNitCampo(nitInput.value, tipo);
    if (r.ok && r.numero) {
      nitInput.value = r.numero;
      nitHint.textContent =
        tipo === 'NIT' ? copy.nitOk(r.numero_formateado ?? undefined) : copy.docOk;
      nitHint.style.color = '#0b5c3b';
    } else {
      nitHint.textContent = r.errores[0] ?? copy.docInvalid;
      nitHint.style.color = '#8b1e1e';
    }
  }

  fiscalToggle?.addEventListener('change', syncFiscalRequired, { signal });
  nitInput?.addEventListener('blur', syncNitHint, { signal });
  tipoDocSelect?.addEventListener('change', syncNitHint, { signal });

  async function load() {
    if (!statusEl || !contentEl || !form || !bankEl) return;
    if (!id || !token) {
      showError(copy.incompleteLink);
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) {
      showError(copy.connectError);
      return;
    }
    const { data, error } = await supabase.functions.invoke('formalizar-cotizacion', {
      body: { action: 'preview', cotizacion_id: id, token },
    });
    if (!stillCurrent()) return;
    if (error) {
      showError(await messageFromInvokeError(error, copy.validateError));
      return;
    }
    const json = data as {
      ok?: boolean;
      error?: { message?: string };
      cotizacion?: Preview;
      transferencia?: { texto?: string };
      wompi_url?: string | null;
    };
    if (!json?.ok || !json.cotizacion) {
      showError(json?.error?.message || copy.unavailable);
      return;
    }

    const cotizacion = json.cotizacion;
    if (locale === 'en') {
      statusEl.textContent =
        cotizacion.idioma === 'es-en'
          ? saludoFormalizar(cotizacion.nombre, 'es-en')
          : copy.greetingFallback(cotizacion.nombre ?? 'customer');
    } else {
      statusEl.textContent = saludoFormalizar(cotizacion.nombre, cotizacion.idioma);
    }
    statusEl.classList.remove('formalizar__error');
    contentEl.hidden = false;
    contentEl.innerHTML = htmlResumenFormalizar(
      locale === 'en' && cotizacion.idioma !== 'es-en'
        ? { ...cotizacion, idioma: 'en' }
        : cotizacion,
      money
    );
    bankEl.textContent = json.transferencia?.texto ?? '';
    const wompiEl = root.querySelector<HTMLElement>('[data-formalizar-wompi]');
    if (wompiEl && cotizacion.permite_pago_wompi !== false && cotizacion.moneda === 'COP') {
      wompiEl.hidden = false;
      const totalLabel = money(cotizacion.total, cotizacion.moneda);
      wompiEl.innerHTML = `<button type="button" class="formalizar__pay" data-formalizar-wompi-btn>${copy.wompiLabel(totalLabel)}</button>`;
      const wompiBtn = wompiEl.querySelector<HTMLButtonElement>('[data-formalizar-wompi-btn]');
      wompiBtn?.addEventListener(
        'click',
        async () => {
          if (!stillCurrent()) return;
          wompiBtn.disabled = true;
          wompiBtn.textContent = copy.wompiPreparing;
          try {
            const { data: pagoData, error: pagoError } = await supabase.functions.invoke(
              'formalizar-cotizacion',
              {
                body: {
                  action: 'iniciar_pago_wompi',
                  cotizacion_id: id,
                  token,
                  consentimiento_datos: true,
                },
              }
            );
            if (!stillCurrent()) return;
            if (pagoError) {
              throw new Error(await messageFromInvokeError(pagoError, copy.wompiStartError));
            }
            const pagoJson = pagoData as {
              ok?: boolean;
              wompi_url?: string;
              error?: { message?: string };
            };
            const checkout = pagoJson?.wompi_url ?? '';
            if (!pagoJson?.ok || !checkout.startsWith('https://checkout.wompi.co/')) {
              throw new Error(pagoJson?.error?.message || copy.wompiUnavailable);
            }
            location.assign(checkout);
          } catch (err) {
            if (!stillCurrent()) return;
            wompiBtn.disabled = false;
            wompiBtn.textContent = copy.wompiLabel(totalLabel);
            showError(err instanceof Error ? err.message : copy.wompiStartError);
          }
        },
        { signal }
      );
    }
    form.hidden = false;
    if (fiscalBox && cotizacion.permite_factura_electronica) {
      fiscalBox.hidden = false;
      const emailInput = form.querySelector<HTMLInputElement>('[name="email_facturacion"]');
      const razonInput = form.querySelector<HTMLInputElement>('[name="razon_social"]');
      if (emailInput && cotizacion.email) emailInput.value = cotizacion.email;
      if (razonInput && cotizacion.empresa) razonInput.value = cotizacion.empresa;
    }
    syncFiscalRequired();

    form.addEventListener(
      'submit',
      async event => {
        event.preventDefault();
        if (!stillCurrent() || !submitBtn || !formStatus) return;
        const fd = new FormData(form);
        const file = fd.get('comprobante');
        if (!(file instanceof File) || file.size === 0) {
          formStatus.textContent = copy.receiptRequired;
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          formStatus.textContent = copy.receiptTooLarge;
          return;
        }
        submitBtn.disabled = true;
        formStatus.textContent = copy.submitting;
        try {
          const dataUrl = await fileToBase64(file, copy.fileReadError);
          if (!stillCurrent()) return;
          const solicitarFactura = fd.get('solicitar_factura_electronica') === 'on';
          const tipoDocumento = String(fd.get('tipo_documento') ?? '') as TipoDocumentoFiscal;
          let numeroDocumento = String(fd.get('numero_documento') ?? '');
          if (solicitarFactura && (tipoDocumento === 'NIT' || tipoDocumento === 'CC')) {
            const check = verificarNitCampo(numeroDocumento, tipoDocumento);
            if (!check.ok || !check.numero) {
              formStatus.textContent = check.errores[0] ?? copy.invalidTaxId;
              submitBtn.disabled = false;
              return;
            }
            numeroDocumento = check.numero;
            if (nitInput) nitInput.value = check.numero;
          }
          const fiscal = solicitarFactura
            ? {
                solicitar_factura_electronica: true,
                tipo_documento: tipoDocumento,
                numero_documento: numeroDocumento,
                tipo_persona: String(fd.get('tipo_persona') ?? ''),
                razon_social: String(fd.get('razon_social') ?? ''),
                email_facturacion: String(fd.get('email_facturacion') ?? ''),
                responsable_iva: fd.get('responsable_iva') === 'on',
                direccion_facturacion: {
                  direccion: String(fd.get('direccion_facturacion') ?? ''),
                  ciudad: String(fd.get('ciudad_facturacion') ?? ''),
                  departamento: String(fd.get('departamento_facturacion') ?? '') || null,
                  pais: 'CO',
                },
              }
            : { solicitar_factura_electronica: false };
          const { data: result, error: submitError } = await supabase.functions.invoke(
            'formalizar-cotizacion',
            {
              body: {
                action: 'registrar_transferencia',
                cotizacion_id: id,
                token,
                referencia_transferencia: String(fd.get('referencia_transferencia') ?? ''),
                comprobante_base64: dataUrl,
                comprobante_nombre: file.name,
                comprobante_mime: file.type || 'application/pdf',
                consentimiento_datos: true,
                fiscal,
              },
            }
          );
          if (!stillCurrent()) return;
          if (submitError) {
            formStatus.textContent = await messageFromInvokeError(submitError, copy.registerError);
            submitBtn.disabled = false;
            return;
          }
          const jsonResult = result as {
            ok?: boolean;
            error?: { message?: string };
            referencia?: string;
            facturacion_solicitada?: boolean;
          };
          if (!jsonResult?.ok) {
            formStatus.textContent = jsonResult?.error?.message || copy.registerError;
            submitBtn.disabled = false;
            return;
          }
          form.hidden = true;
          statusEl.classList.remove('formalizar__error');
          statusEl.classList.add('formalizar__ok');
          statusEl.textContent = copy.receiptOk(jsonResult.referencia ?? '');
          contentEl.insertAdjacentHTML(
            'beforeend',
            `<p class="formalizar__ok">${copy.thanks(Boolean(jsonResult.facturacion_solicitada))}</p>`
          );
        } catch {
          if (!stillCurrent()) return;
          formStatus.textContent = copy.networkError;
          submitBtn.disabled = false;
        }
      },
      { signal }
    );
  }

  void load();
}
