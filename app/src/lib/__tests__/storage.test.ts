const mockStore = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: async (k: string) => mockStore.get(k) ?? null,
  setItemAsync: async (k: string, v: string) => void mockStore.set(k, v),
  deleteItemAsync: async (k: string) => void mockStore.delete(k),
}));
jest.mock('expo-constants', () => ({ __esModule: true, default: { executionEnvironment: 'storeClient' }, ExecutionEnvironment: { StoreClient: 'storeClient' } }));

import { can } from '../capabilities';
import { secureStorage } from '../secureStorage';
import { decode } from '../userData';

jest.mock('../supabase', () => ({ supabase: {} }));

describe('secureStorage', () => {
  beforeEach(() => mockStore.clear());
  it('round-trips a large session in chunks and cleans up', async () => {
    const big = 'x'.repeat(5000) + '€';
    await secureStorage.setItem('sb-auth', big);
    expect(mockStore.get('sb-auth.n')).toBe('3');
    expect(await secureStorage.getItem('sb-auth')).toBe(big);
    await secureStorage.setItem('sb-auth', 'short');
    expect(mockStore.size).toBe(2); // old chunks removed
    await secureStorage.removeItem('sb-auth');
    expect(mockStore.size).toBe(0);
    expect(await secureStorage.getItem('sb-auth')).toBeNull();
  });
  it('treats a half-written session as none', async () => {
    mockStore.set('k.n', '2');
    mockStore.set('k.0', 'a');
    expect(await secureStorage.getItem('k')).toBeNull();
  });
});

describe('decode (Android stores JSON strings)', () => {
  it('reads string, object and broken values', () => {
    expect(decode<{ a: number }>('{"a":1}')).toEqual({ a: 1 });
    expect(decode<{ a: number }>({ a: 1 })).toEqual({ a: 1 });
    expect(decode('{broken')).toBeNull();
    expect(decode(null)).toBeNull();
  });
});

describe('capabilities', () => {
  it('hides every native-only feature in Expo Go', () => {
    for (const c of ['healthkit', 'push', 'widget', 'appleSignIn', 'googleSignIn', 'purchases', 'speech'] as const) expect(can(c)).toBe(false);
  });
});
