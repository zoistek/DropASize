import * as SecureStore from 'expo-secure-store';

// Settings that belong to this phone, not the account (reminder times, whether Apple Health is on).
export interface Reminder {
  on: boolean;
  hour: number;
  minute: number;
  weekday?: number; // 1 = Sunday … 7 = Saturday (weekly reminders)
}
export interface Prefs {
  health: boolean;
  analytics: boolean; // anonymous usage stats; on by default, can be switched off in Me

  reminders: { food: Reminder; checkin: Reminder; habits: Reminder };
}

export const DEFAULT_PREFS: Prefs = {
  health: false,
  analytics: true,
  reminders: {
    food: { on: false, hour: 12, minute: 30 },
    checkin: { on: false, hour: 9, minute: 0, weekday: 1 },
    habits: { on: false, hour: 15, minute: 0 },
  },
};

const KEY = 'dropasize.prefs';

export function mergePrefs(raw: unknown): Prefs {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Partial<Prefs>;
  const r = (p.reminders ?? {}) as Partial<Prefs['reminders']>;
  return {
    health: p.health === true,
    analytics: p.analytics !== false,
    reminders: {
      food: { ...DEFAULT_PREFS.reminders.food, ...r.food },
      checkin: { ...DEFAULT_PREFS.reminders.checkin, ...r.checkin },
      habits: { ...DEFAULT_PREFS.reminders.habits, ...r.habits },
    },
  };
}

export async function loadPrefs(): Promise<Prefs> {
  try {
    return await loadPrefsForEdit();
  } catch {
    return DEFAULT_PREFS;
  }
}

// For settings screens that save the whole object: a failed read throws, so defaults can never be saved
// over the member's real settings. (Nothing stored yet = defaults.)
export async function loadPrefsForEdit(): Promise<Prefs> {
  return mergePrefs(JSON.parse((await SecureStore.getItemAsync(KEY)) ?? '{}'));
}

export const savePrefs = (p: Prefs) => SecureStore.setItemAsync(KEY, JSON.stringify(p));
export const clearPrefs = () => SecureStore.deleteItemAsync(KEY);
