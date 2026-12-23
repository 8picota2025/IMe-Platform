import * as Sentry from '@sentry/astro';
import { limpiarEventoSentry, limpiarMigaSentry } from './src/lib/enlace-privado';

const dsn = import.meta.env.PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    environment: import.meta.env.PUBLIC_SENTRY_ENVIRONMENT ?? import.meta.env.MODE,
    release: import.meta.env.PUBLIC_SENTRY_RELEASE,
    tracesSampleRate: 0,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
    beforeBreadcrumb: limpiarMigaSentry,
    beforeSend: limpiarEventoSentry,
  });
}
