import { readCache, writeCache } from './cache';
import { withPending } from './outbox';
import { supabase } from './supabase';

// Member data lives in public.user_data(user_id, key, value). The Android app stores every value as a
// JSON *string* (JSON.stringify(obj)); we read and write the same format so both apps share data.
// Every successful read/write also updates the on-phone copy; offline, reads fall back to it.

// supabase-js / fetch report a lost connection as a TypeError ("Network request failed" / "Failed to fetch").
export const isOffline = (e: unknown) =>
  /network request failed|failed to fetch|network error|load failed|timed? ?out/i.test(String((e as Error)?.message ?? e));

export function decode<T>(value: unknown): T | null {
  if (value == null) return null;
  if (typeof value !== 'string') return value as T;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export async function getKey<T>(userId: string, key: string): Promise<T | null> {
  try {
    const { data, error } = await supabase.from('user_data').select('value').eq('user_id', userId).eq('key', key).maybeSingle();
    if (error) throw error;
    const value = await withPending(userId, key, decode<T>(data?.value)); // include changes not sent yet
    void writeCache(userId, key, value);
    return value;
  } catch (e) {
    if (!isOffline(e)) throw e;
    const cached = await readCache<T>(userId, key);
    if (cached === null) throw e;
    return cached;
  }
}

export async function hasKey(userId: string, key: string): Promise<boolean> {
  try {
    const { count, error } = await supabase
      .from('user_data')
      .select('key', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('key', key);
    if (error) throw error;
    return (count ?? 0) > 0;
  } catch (e) {
    // Offline: a copy on this phone proves it exists; with no copy we still can't tell, so we don't guess.
    if (isOffline(e) && (await readCache(userId, key)) !== null) return true;
    throw e;
  }
}

// First-time setup (onboarding): creates the keys that don't exist yet; anything already there
// (e.g. saved on another phone meanwhile) is kept, never overwritten.
export async function putKeys(userId: string, values: Record<string, unknown>): Promise<void> {
  const rows = Object.entries(values).map(([key, v]) => ({ user_id: userId, key, value: JSON.stringify(v) }));
  const { error } = await supabase.from('user_data').upsert(rows, { onConflict: 'user_id,key', ignoreDuplicates: true });
  if (error) throw error;
}

// Compare-and-swap read-modify-write: the update only lands if nobody (e.g. the Android app on
// another phone) changed the row since we read it; otherwise we re-read and apply `change` again.
export async function updateKey<T>(userId: string, key: string, change: (current: T | null) => T, tries = 4): Promise<T> {
  for (let i = 0; i < tries; i++) {
    const { data, error } = await supabase
      .from('user_data')
      .select('value,updated_at')
      .eq('user_id', userId)
      .eq('key', key)
      .maybeSingle();
    if (error) throw error;
    const next = change(decode<T>(data?.value));
    const value = JSON.stringify(next);
    const done = () => (void writeCache(userId, key, next), next);
    if (data && value === JSON.stringify(decode<T>(data.value))) return done(); // nothing changed: no write
    if (data) {
      const res = await supabase
        .from('user_data')
        .update({ value })
        .eq('user_id', userId)
        .eq('key', key)
        .eq('updated_at', data.updated_at)
        .select('key');
      if (res.error) throw res.error;
      if (res.data && res.data.length > 0) return done();
    } else {
      const res = await supabase.from('user_data').insert({ user_id: userId, key, value });
      if (!res.error) return done();
      if (res.error.code !== '23505') throw res.error; // 23505 = someone created it meanwhile: retry
    }
  }
  throw new Error('conflict');
}
