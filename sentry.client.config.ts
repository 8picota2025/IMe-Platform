import { programarSentry } from './src/lib/sentry-diferido';

const dsn = import.meta.env.PUBLIC_SENTRY_DSN;

if (dsn) programarSentry(dsn);
