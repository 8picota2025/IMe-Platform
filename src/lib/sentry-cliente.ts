/** Sentry del navegador. Se importa en diferido desde sentry.client.config.ts. */
import { captureException, init } from '@sentry/astro';
import { limpiarEventoSentry, limpiarMigaSentry } from './enlace-privado';

export interface ErrorTemprano {
  error: unknown;
  tipo: 'onerror' | 'onunhandledrejection';
}

export function iniciarSentry(dsn: string, tempranos: ErrorTemprano[]): void {
  init({
    dsn,
    environment: import.meta.env.PUBLIC_SENTRY_ENVIRONMENT ?? import.meta.env.MODE,
    release: import.meta.env.PUBLIC_SENTRY_RELEASE,
    tracesSampleRate: 0,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
    beforeBreadcrumb: limpiarMigaSentry,
    beforeSend: limpiarEventoSentry,
  });
  for (const { error, tipo } of tempranos) {
    captureException(error, { mechanism: { type: tipo, handled: false } });
  }
}
