import { clearCache } from './cache';
import { SUPABASE_KEY, SUPABASE_URL } from './config';
import { flush } from './outbox';

// Signing out: try to send offline changes first; returns how many would be lost if we go ahead now.
export async function unsentChanges(uid: string): Promise<number> {
  return Math.max(0, await flush(uid));
}

export async function signOutHere(): Promise<void> {
  await cancelAllReminders().catch(() => {});
  clearCache();
  await supabase.auth.signOut();
}
import { clearPrefs } from './prefs';
import { cancelAllReminders } from './reminders';
import { supabase } from './supabase';

// In-app account deletion (App Store rule 5.1.1(v)). The existing server function deletes the login and,
// through the database, every row that belongs to it (food logs, check-ins, photos, chat, usage).
export async function deleteAccount(fetchImpl: typeof fetch = fetch): Promise<void> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('signin');
  const res = await fetchImpl(`${SUPABASE_URL}/functions/v1/delete-account`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (!res.ok) throw new Error(`delete_failed_${res.status}`);
  // The account no longer exists on the server: clear this phone only.
  await Promise.allSettled([cancelAllReminders(), clearPrefs()]);
  clearCache();
  await supabase.auth.signOut({ scope: 'local' });
}
