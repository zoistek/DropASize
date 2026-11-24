import { SENTRY_DSN } from './config';

// Crash reporting (Sentry). No personal data: no user, no request bodies, no console text, and URLs lose
// their query strings (they can carry emails or tokens). Off until a DSN is set.
type Sentry = typeof import('@sentry/react-native');
let sentry: Sentry | null = null;

type Ev = { user?: unknown; request?: { url?: string; data?: unknown; query_string?: unknown; cookies?: unknown; headers?: unknown }; extra?: unknown; breadcrumbs?: { data?: Record<string, unknown> }[] };

export function scrubEvent<T extends Ev>(e: T): T {
  delete e.user;
  delete e.extra;
  if (e.request) {
    delete e.request.data;
    delete e.request.query_string;
    delete e.request.cookies;
    delete e.request.headers;
    if (e.request.url) e.request.url = e.request.url.split('?')[0];
  }
  for (const b of e.breadcrumbs ?? []) if (b.data && typeof b.data.url === 'string') b.data = { url: b.data.url.split('?')[0], status_code: b.data.status_code };
  return e;
}

export function initMonitoring() {
  if (!SENTRY_DSN || sentry) return;
  try {
    sentry = require('@sentry/react-native') as Sentry;
    sentry.init({
      dsn: SENTRY_DSN,
      sendDefaultPii: false,
      tracesSampleRate: 0.1,
      attachScreenshot: false,
      beforeSend: (e) => scrubEvent(e as Ev) as typeof e,
      beforeBreadcrumb: (b) => (b.category === 'console' ? null : b),
    });
  } catch {
    sentry = null;
  }
}

export function captureError(e: unknown) {
  try {
    sentry?.captureException(e);
  } catch {
    /* never throw from error reporting */
  }
}
