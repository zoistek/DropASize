const mockScheduled: any[] = [];
const mockCancelled: string[] = [];
jest.mock('../capabilities', () => ({ can: () => true, isExpoGo: false }));
jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { DAILY: 'daily', WEEKLY: 'weekly' },
  AndroidImportance: { DEFAULT: 3 },
  setNotificationChannelAsync: async () => {},
  cancelScheduledNotificationAsync: async (id: string) => void mockCancelled.push(id),
  scheduleNotificationAsync: async (r: unknown) => void mockScheduled.push(r),
}));
const mockSignOut = jest.fn(async () => ({}));
jest.mock('../supabase', () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: { access_token: 'tok' } } }), signOut: (...a: unknown[]) => mockSignOut(...(a as [])) } },
}));
jest.mock('expo-secure-store', () => ({ getItemAsync: async () => null, setItemAsync: async () => {}, deleteItemAsync: async () => {} }));
jest.mock('expo-linking', () => ({ createURL: () => 'dropasizeapp://auth-callback' }));
jest.mock('expo-web-browser', () => ({}));

import { deleteAccount } from '../account';
import { DEFAULT_PREFS, mergePrefs } from '../prefs';
import { applyReminders } from '../reminders';
import { tokensFromUrl } from '../socialAuth';

const t = ((k: string) => k) as never;

describe('reminders', () => {
  beforeEach(() => ((mockScheduled.length = 0), (mockCancelled.length = 0)));
  it('schedules only what is switched on: daily food/habits, weekly check-in', async () => {
    const p = mergePrefs({ reminders: { food: { on: true, hour: 13, minute: 5 }, checkin: { on: true, weekday: 2 } } });
    await applyReminders(p, t);
    expect(mockCancelled).toEqual(['dropasize-food', 'dropasize-checkin', 'dropasize-habits']); // always replace, never duplicate
    expect(mockScheduled.map((s) => [s.identifier, s.trigger.type, s.trigger.hour, s.trigger.minute, s.trigger.weekday])).toEqual([
      ['dropasize-food', 'daily', 13, 5, undefined],
      ['dropasize-checkin', 'weekly', 9, 0, 2],
    ]);
    expect(mockScheduled[0].content.data.url).toBe('/food/add');
  });
  it('turning everything off schedules nothing', async () => {
    await applyReminders(DEFAULT_PREFS, t);
    expect(mockScheduled).toHaveLength(0);
  });
});

describe('prefs', () => {
  it('fills gaps from defaults and ignores junk', () => {
    expect(mergePrefs(null)).toEqual(DEFAULT_PREFS);
    expect(mergePrefs({ health: 'yes', reminders: { habits: { on: true } } }).health).toBe(false);
    expect(mergePrefs({ reminders: { habits: { on: true } } }).reminders.habits).toEqual({ on: true, hour: 15, minute: 0 });
  });
});

describe('google sign-in callback', () => {
  it('reads tokens from the fragment or query, else null', () => {
    expect(tokensFromUrl('dropasizeapp://auth-callback#access_token=a&refresh_token=r&expires_in=3600')).toEqual({ access_token: 'a', refresh_token: 'r' });
    expect(tokensFromUrl('dropasizeapp://auth-callback?access_token=a&refresh_token=r')).toEqual({ access_token: 'a', refresh_token: 'r' });
    expect(tokensFromUrl('dropasizeapp://auth-callback#error=access_denied')).toBeNull();
  });
});

describe('account deletion', () => {
  it('calls the server with the member token, then clears this phone', async () => {
    let call: [string, RequestInit] | undefined;
    const f = (async (u: string, i: RequestInit) => ((call = [u, i]), new Response('{"ok":true}', { status: 200 }))) as unknown as typeof fetch;
    await deleteAccount(f);
    expect(call![0]).toMatch(/\/functions\/v1\/delete-account$/);
    expect((call![1].headers as Record<string, string>).Authorization).toBe('Bearer tok');
    expect(mockSignOut).toHaveBeenCalledWith({ scope: 'local' });
  });
  it('keeps the member signed in when the server fails', async () => {
    mockSignOut.mockClear();
    const f = (async () => new Response('{}', { status: 500 })) as unknown as typeof fetch;
    await expect(deleteAccount(f)).rejects.toThrow('delete_failed_500');
    expect(mockSignOut).not.toHaveBeenCalled();
  });
});
