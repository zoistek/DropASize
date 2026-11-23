import { supabase } from './supabase';

// Member data lives in public.user_data(user_id, key, value). The Android app stores every value as a
// JSON *string* (JSON.stringify(obj)); we read and write the same format so both apps share data.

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
  const { data, error } = await supabase.from('user_data').select('value').eq('user_id', userId).eq('key', key).maybeSingle();
  if (error) throw error;
  return decode<T>(data?.value);
}

export async function hasKey(userId: string, key: string): Promise<boolean> {
  const { count, error } = await supabase
    .from('user_data')
    .select('key', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('key', key);
  if (error) throw error;
  return (count ?? 0) > 0;
}

// shortcut: last write wins. Fine for first-time setup; edits get compare-and-swap in Phase 2.
export async function putKeys(userId: string, values: Record<string, unknown>): Promise<void> {
  const rows = Object.entries(values).map(([key, v]) => ({ user_id: userId, key, value: JSON.stringify(v) }));
  const { error } = await supabase.from('user_data').upsert(rows, { onConflict: 'user_id,key' });
  if (error) throw error;
}
