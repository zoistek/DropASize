import { POSTHOG_KEY } from './config';

// Privacy-first product analytics (PostHog, EU region). Anonymous: no identify, no email, no free text,
// no health values, no autocapture, no session replay, no GeoIP. Only the events below, and only
// short enum-like properties, can ever be sent. Off until a key is set, and members can opt out.

export const EVENTS = {
  app_open: [],
  sign_in_started: ['method'],
  sign_in_completed: ['method'],
  onboarding_completed: [],
  food_logged: ['method'],
  ai_limit_hit: ['kind'],
  ai_error: ['kind'],
  coach_message_sent: [],
  checkin_saved: [],
  checkin_edited: [],
  checkin_deleted: [],
  habit_deleted: [],
  habits_cleared: [],
  measurement_saved: ['unit'],
  photo_added: [],
  reminder_toggled: ['type', 'on'],
  health_connected: [],
  paywall_viewed: [],
  purchase_started: [],
  purchase_completed: [],
  purchase_restored: [],
  account_deleted: [],
} as const;
export type EventName = keyof typeof EVENTS;
type Props = Record<string, string | number | boolean>;

// Keeps only the allowed keys, and only short single-token values (so text a member typed can't slip in).
export function sanitize(event: EventName, props?: Props): Props {
  const out: Props = {};
  for (const k of EVENTS[event] as readonly string[]) {
    const v = props?.[k];
    if (typeof v === 'boolean' || (typeof v === 'number' && isFinite(v))) out[k] = v;
    else if (typeof v === 'string' && /^[a-z0-9_]{1,24}$/.test(v)) out[k] = v;
  }
  return out;
}

type Client = { capture: (e: string, p?: Props) => void; optOut: () => Promise<void>; optIn: () => Promise<void> };
let client: Client | null = null;

export function initAnalytics(enabled: boolean) {
  if (!POSTHOG_KEY || client) return;
  try {
    const { PostHog } = require('posthog-react-native') as typeof import('posthog-react-native');
    client = new PostHog(POSTHOG_KEY, {
      host: 'https://eu.i.posthog.com',
      persistence: 'file',
      captureAppLifecycleEvents: false,
      enableSessionReplay: false,
      disableGeoip: true,
      personProfiles: 'never',
      preloadFeatureFlags: false,
      defaultOptIn: enabled,
    }) as unknown as Client;
  } catch {
    client = null;
  }
}

export function setAnalytics(on: boolean) {
  void (on ? client?.optIn() : client?.optOut());
}

export function track(event: EventName, props?: Props) {
  try {
    client?.capture(event, sanitize(event, props));
  } catch {
    // Analytics must never break the app.
  }
}
