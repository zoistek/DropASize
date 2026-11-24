import { readCache, writeCache } from './cache';
import { addPhotoSet, PhotoSet, replaceEntry } from './tracking';
import { decode, isOffline, updateKey } from './userData';

// Offline saves. Every change is a small, replayable description (not a whole new value), so when it is
// finally sent it is applied to the *latest* server data with compare-and-swap — nothing written meanwhile
// on another phone (or the Android app) is overwritten.

export type Op =
  | { key: string; op: 'append'; items: unknown[] }
  | { key: string; op: 'set'; value: unknown }
  | { key: string; op: 'mergeField'; field: string; patch: Record<string, unknown> }
  | { key: string; op: 'deleteField'; field: string }
  | { key: string; op: 'setField'; field: string; value: unknown }
  | { key: string; op: 'addPhotoSet'; set: PhotoSet }
  | { key: string; op: 'replace'; orig: unknown; next: unknown | null }
  | { key: string; op: 'removeId'; id: number | string };

export function applyOp(cur: unknown, o: Op): unknown {
  switch (o.op) {
    case 'append':
      return [...(Array.isArray(cur) ? cur : []), ...o.items];
    case 'set':
      return o.value;
    case 'mergeField': {
      const obj = cur && typeof cur === 'object' && !Array.isArray(cur) ? (cur as Record<string, unknown>) : {};
      const prev = obj[o.field];
      return { ...obj, [o.field]: { ...(prev && typeof prev === 'object' ? (prev as object) : {}), ...o.patch } };
    }
    case 'deleteField': {
      const obj = { ...(cur && typeof cur === 'object' && !Array.isArray(cur) ? (cur as Record<string, unknown>) : {}) };
      delete obj[o.field];
      return obj;
    }
    case 'setField':
      return { ...(cur && typeof cur === 'object' && !Array.isArray(cur) ? (cur as Record<string, unknown>) : {}), [o.field]: o.value };
    case 'addPhotoSet':
      return addPhotoSet(Array.isArray(cur) ? (cur as PhotoSet[]) : null, o.set);
    case 'replace':
      return replaceEntry(Array.isArray(cur) ? cur : null, o.orig, o.next);
    case 'removeId':
      return (Array.isArray(cur) ? cur : []).filter((x) => (x as { id?: unknown })?.id !== o.id);
  }
}

const QUEUE = '__outbox';
let listeners: ((n: number) => void)[] = [];
export const onPending = (fn: (n: number) => void) => ((listeners.push(fn)), () => void (listeners = listeners.filter((l) => l !== fn)));
const notify = (n: number) => listeners.forEach((l) => l(n));

export async function pending(uid: string): Promise<Op[]> {
  return (await readCache<Op[]>(uid, QUEUE)) ?? [];
}

// Saves now if possible; offline, queues the change and updates the on-phone copy so the screen shows it.
export async function save<T>(uid: string, o: Op): Promise<{ value: T; queued: boolean }> {
  try {
    const value = (await updateKey<unknown>(uid, o.key, (cur) => applyOp(cur, o))) as T;
    return { value, queued: false };
  } catch (e) {
    if (!isOffline(e)) throw e;
    const q = [...(await pending(uid)), o];
    await writeCache(uid, QUEUE, q);
    const local = applyOp(decode(await readCache(uid, o.key)), o) as T;
    await writeCache(uid, o.key, local);
    notify(q.length);
    return { value: local, queued: true };
  }
}

let flushing = false;
// Sends queued changes in order. Stops at the first network failure (keeps the rest for later);
// a change the server refuses for another reason is dropped so it can't block the queue forever.
export async function flush(uid: string): Promise<number> {
  if (flushing || !uid) return -1;
  flushing = true;
  try {
    let q = await pending(uid);
    while (q.length) {
      const o = q[0]!;
      try {
        await updateKey<unknown>(uid, o.key, (cur) => applyOp(cur, o));
      } catch (e) {
        if (isOffline(e)) break;
      }
      q = q.slice(1);
      await writeCache(uid, QUEUE, q);
    }
    notify(q.length);
    return q.length;
  } finally {
    flushing = false;
  }
}
