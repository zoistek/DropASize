import { readCache, readCacheStrict, writeCache, writeCacheStrict } from './cache';
import { addPhotoSet, PhotoSet, replaceEntry } from './tracking';
import { decode, isOffline, updateKey } from './userData';

// Offline saves. Every change is a small, replayable description (not a whole new value), so when it is
// finally sent it is applied to the *latest* server data with compare-and-swap — nothing written meanwhile
// on another phone (or the Android app) is overwritten.

export type Op =
  | { key: string; op: 'append'; items: unknown[]; max?: number } // max: keep only the newest N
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
      return [...(Array.isArray(cur) ? cur : []), ...o.items].slice(-(o.max ?? Infinity));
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

// One queue job at a time (saves, replays, sign-out), so nothing can overtake or overwrite another.
let chain: Promise<unknown> = Promise.resolve();
export function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.catch(() => {});
  return run;
}

// The signed-in member. Replays stop as soon as this changes, so a sign-out never drops or misroutes changes.
let activeUid: string | null = null;
export const setActiveUser = (uid: string | null) => void (activeUid = uid);

// Worth trying again later: no connection, another phone kept winning the compare-and-swap, or the login expired.
const retryable = (e: unknown) =>
  isOffline(e) || /^conflict$|jwt|PGRST301/i.test(String((e as Error)?.message ?? e)) || (e as { code?: string })?.code === 'PGRST301';

export async function pending(uid: string): Promise<Op[]> {
  return (await readCacheStrict<Op[]>(uid, QUEUE)) ?? [];
}

// A server value with this member's not-yet-sent changes for that key applied, so screens never "lose" them.
export async function withPending<T>(uid: string, key: string, value: T | null): Promise<T | null> {
  try {
    let v: unknown = value;
    for (const o of await pending(uid)) if (o.key === key) v = applyOp(v, o);
    return v as T | null;
  } catch {
    return value;
  }
}

// Sends queued changes in order until one can't go yet. A change the server refuses outright is dropped
// so it can't block the queue forever.
async function drain(uid: string): Promise<number> {
  let q = await pending(uid);
  while (q.length && activeUid === uid) {
    const o = q[0]!;
    let sent: unknown;
    try {
      sent = await updateKey<unknown>(uid, o.key, (cur) => applyOp(cur, o));
    } catch (e) {
      if (retryable(e)) break;
    }
    q = q.slice(1);
    await writeCacheStrict(uid, QUEUE, q);
    // The phone copy = what the server now has + the changes still waiting for that key.
    if (sent !== undefined) await writeCache(uid, o.key, q.reduce<unknown>((v, x) => (x.key === o.key ? applyOp(v, x) : v), sent));
  }
  notify(q.length);
  return q.length;
}

// Saves now if possible; otherwise queues the change and updates the on-phone copy so the screen shows it.
// While older changes are still queued, a new one waits behind them (same order as the member made them).
export function save<T>(uid: string, o: Op): Promise<{ value: T; queued: boolean }> {
  return locked(async () => {
    const before = await pending(uid);
    if (!before.length) {
      try {
        return { value: (await updateKey<unknown>(uid, o.key, (cur) => applyOp(cur, o))) as T, queued: false };
      } catch (e) {
        if (!retryable(e)) throw e;
      }
    }
    const local = applyOp(decode(await readCache(uid, o.key)), o) as T;
    await writeCacheStrict(uid, QUEUE, [...before, o]); // throws if it can't be kept: the caller shows "not saved"
    await writeCache(uid, o.key, local);
    const left = before.length ? await drain(uid).catch(() => -1) : (notify(before.length + 1), before.length + 1);
    return { value: left === 0 ? (((await readCache<T>(uid, o.key)) ?? local) as T) : local, queued: left !== 0 };
  });
}

// Returns how many changes are still waiting.
export function flush(uid: string): Promise<number> {
  if (!uid) return Promise.resolve(0);
  return locked(() => drain(uid));
}
