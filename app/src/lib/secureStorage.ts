import * as SecureStore from 'expo-secure-store';

// SecureStore values are capped at ~2 KB, and a Supabase session is bigger, so it is stored in chunks.
const CHUNK = 1800;

async function removeItem(key: string): Promise<void> {
  const n = Number(await SecureStore.getItemAsync(`${key}.n`)) || 0;
  await Promise.all([
    ...Array.from({ length: n }, (_, i) => SecureStore.deleteItemAsync(`${key}.${i}`)),
    SecureStore.deleteItemAsync(`${key}.n`),
  ]);
}

export const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    const n = Number(await SecureStore.getItemAsync(`${key}.n`)) || 0;
    if (!n) return null;
    const parts = await Promise.all(Array.from({ length: n }, (_, i) => SecureStore.getItemAsync(`${key}.${i}`)));
    return parts.some((p) => p == null) ? null : parts.join('');
  },
  async setItem(key: string, value: string): Promise<void> {
    await removeItem(key);
    const parts = value.match(new RegExp(`[\\s\\S]{1,${CHUNK}}`, 'g')) ?? [''];
    await Promise.all(parts.map((p, i) => SecureStore.setItemAsync(`${key}.${i}`, p)));
    await SecureStore.setItemAsync(`${key}.n`, String(parts.length)); // written last: a half-written session reads as none
  },
  removeItem,
};
