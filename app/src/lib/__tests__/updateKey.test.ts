// A tiny in-memory stand-in for the user_data table that supports the calls updateKey makes,
// including compare-and-swap on updated_at.
type Row = { value: string; updated_at: string };
const mockDb = new Map<string, Row>();
const mockHooks: { beforeUpdate?: () => void } = {};
let mockClock = 0;

jest.mock('../supabase', () => {
  const q = () => {
    const f: Record<string, string> = {};
    let op: 'select' | 'update' | 'insert' = 'select';
    let patch: Record<string, unknown> = {};
    const api: any = {
      select: () => api,
      eq: (k: string, v: string) => ((f[k] = v), api),
      update: (p: Record<string, unknown>) => ((op = 'update'), (patch = p), api),
      maybeSingle: async () => ({ data: mockDb.get(`${f.user_id}/${f.key}`) ?? null, error: null }),
      insert: async (r: { user_id: string; key: string; value: string }) => {
        const k = `${r.user_id}/${r.key}`;
        if (mockDb.has(k)) return { error: { code: '23505' } };
        mockDb.set(k, { value: r.value, updated_at: String(++mockClock) });
        return { error: null };
      },
      then: (res: (v: unknown) => void) => {
        if (op !== 'update') return res({ data: null, error: null });
        mockHooks.beforeUpdate?.();
        const k = `${f.user_id}/${f.key}`;
        const row = mockDb.get(k);
        if (!row || row.updated_at !== f.updated_at) return res({ data: [], error: null });
        mockDb.set(k, { value: String(patch.value), updated_at: String(++mockClock) });
        return res({ data: [{ key: f.key }], error: null });
      },
    };
    return api;
  };
  return { supabase: { from: () => q() } };
});

import { updateKey } from '../userData';

beforeEach(() => {
  mockDb.clear();
  mockHooks.beforeUpdate = undefined;
});

it('creates the row when missing, in the Android JSON-string format', async () => {
  await updateKey<number[]>('u', 'k', (cur) => [...(cur ?? []), 1]);
  expect(mockDb.get('u/k')!.value).toBe('[1]');
});

it('never overwrites a change made meanwhile on another phone', async () => {
  mockDb.set('u/k', { value: '[1]', updated_at: '0' });
  let once = true;
  mockHooks.beforeUpdate = () => {
    if (!once) return;
    once = false;
    mockDb.set('u/k', { value: '[1,2]', updated_at: 'other-phone' }); // Android wrote in between
  };
  const out = await updateKey<number[]>('u', 'k', (cur) => [...(cur ?? []), 3]);
  expect(out).toEqual([1, 2, 3]);
  expect(JSON.parse(mockDb.get('u/k')!.value)).toEqual([1, 2, 3]);
});

it('skips the write when nothing changed', async () => {
  mockDb.set('u/k', { value: '{"2026-11-23":true}', updated_at: '7' });
  let writes = 0;
  mockHooks.beforeUpdate = () => void writes++;
  await updateKey<Record<string, boolean>>('u', 'k', (cur) => ({ ...(cur ?? {}), '2026-11-23': true }));
  expect(writes).toBe(0);
  expect(mockDb.get('u/k')!.updated_at).toBe('7');
});

it('gives up after repeated conflicts instead of clobbering', async () => {
  mockDb.set('u/k', { value: '[]', updated_at: '0' });
  mockHooks.beforeUpdate = () => mockDb.set('u/k', { value: '[9]', updated_at: String(Math.random()) });
  await expect(updateKey('u', 'k', () => [1])).rejects.toThrow('conflict');
  expect(mockDb.get('u/k')!.value).toBe('[9]');
});
