import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from './auth';
import { readCache } from './cache';
import { getKey } from './userData';

// Shows the on-phone copy straight away, then refreshes from the server (offline it keeps the copy).
export function useKey<T>(key: string) {
  const { session } = useAuth();
  const uid = session?.user.id;
  // Stored with its key: after a key change (e.g. a new day) the old key's data is never shown.
  const [got, setGot] = useState<{ key: string; v: T | null } | undefined>(undefined);
  const data = got?.key === key ? got.v : undefined;
  const [failed, setFailed] = useState(false);
  const seq = useRef(0); // only the newest request may update the screen
  const reload = useCallback(() => {
    if (!uid) return;
    const n = ++seq.current;
    getKey<T>(uid, key).then(
      (v) => n === seq.current && (setFailed(false), setGot({ key, v })),
      () => n === seq.current && setFailed(true),
    );
  }, [uid, key]);
  useEffect(() => {
    if (!uid) return;
    const mine = seq.current + 1;
    let live = true;
    readCache<T>(uid, key).then((c) => live && seq.current === mine && c !== null && setGot((g) => (g?.key === key ? g : { key, v: c })));
    reload();
    return () => {
      live = false;
    };
  }, [uid, key, reload]);
  return { data, failed: failed && data === undefined, reload };
}
