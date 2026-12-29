/**
 * Sentry pesa más que el resto del JavaScript de la página, así que se descarga cuando esta
 * ya ha cargado. Mientras tanto se guardan los errores y se envían al arrancar: ninguno se
 * pierde salvo que el visitante se vaya antes. Un error adelanta la descarga.
 */
import type * as ModuloSentry from './sentry-cliente';

type ErrorTemprano = ModuloSentry.ErrorTemprano;

/** Un bucle de errores no debe llenar la memoria ni la cuota. */
const MAXIMO = 20;

export function programarSentry(
  dsn: string,
  cargar: () => Promise<typeof ModuloSentry> = () => import('./sentry-cliente')
): void {
  const tempranos: ErrorTemprano[] = [];
  let pedido = false;

  const iniciar = async () => {
    if (pedido) return;
    pedido = true;
    try {
      const { iniciarSentry } = await cargar();
      window.removeEventListener('error', alFallar);
      window.removeEventListener('unhandledrejection', alRechazar);
      iniciarSentry(dsn, tempranos);
    } catch {
      // Sin red: el siguiente error lo vuelve a intentar con lo guardado.
      pedido = false;
    }
  };
  const guardar = (temprano: ErrorTemprano) => {
    if (tempranos.length < MAXIMO) tempranos.push(temprano);
    void iniciar();
  };
  function alFallar(evento: ErrorEvent): void {
    guardar({ error: evento.error ?? new Error(evento.message), tipo: 'onerror' });
  }
  function alRechazar(evento: PromiseRejectionEvent): void {
    guardar({ error: evento.reason, tipo: 'onunhandledrejection' });
  }
  window.addEventListener('error', alFallar);
  window.addEventListener('unhandledrejection', alRechazar);

  const enReposo = () => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(() => void iniciar(), { timeout: 3000 });
    } else {
      setTimeout(() => void iniciar(), 1000);
    }
  };
  if (document.readyState === 'complete') enReposo();
  else window.addEventListener('load', enReposo, { once: true });
}
