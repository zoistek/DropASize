import { Directory, File, Paths } from 'expo-file-system';

// On-device copy of the member's data (one JSON file per key), so screens open instantly and work offline.
// Lives in the app's private Documents folder (iOS Data Protection; Android app-private storage).
const root = () => new Directory(Paths.document, 'dsz-cache');
const dir = (uid: string) => new Directory(root(), uid);
const fileFor = (uid: string, name: string) => new File(dir(uid), `${encodeURIComponent(name)}.json`);

export async function readCache<T>(uid: string, name: string): Promise<T | null> {
  try {
    const f = fileFor(uid, name);
    return f.exists ? (JSON.parse(await f.text()) as T) : null;
  } catch {
    return null;
  }
}

export async function writeCache(uid: string, name: string, value: unknown): Promise<void> {
  try {
    dir(uid).create({ intermediates: true, idempotent: true });
    await fileFor(uid, name).write(JSON.stringify(value));
  } catch {
    // A cache write failing only costs speed, never data.
  }
}

// For the offline queue: "no file" means empty, but a file that can't be read must never be treated as empty.
export async function readCacheStrict<T>(uid: string, name: string): Promise<T | null> {
  const f = fileFor(uid, name);
  return f.exists ? (JSON.parse(await f.text()) as T) : null;
}

// For the offline queue: a failure here must be reported, or a "saved" change could silently vanish.
export async function writeCacheStrict(uid: string, name: string, value: unknown): Promise<void> {
  dir(uid).create({ intermediates: true, idempotent: true });
  await fileFor(uid, name).write(JSON.stringify(value));
}

// On sign-out / account deletion: nothing of the member stays on the phone.
export function clearCache() {
  try {
    const r = root();
    if (r.exists) r.delete();
  } catch {
    /* already gone */
  }
}
