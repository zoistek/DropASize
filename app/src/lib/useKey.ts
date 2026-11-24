import { useCallback, useEffect, useState } from 'react';
import { useAuth } from './auth';
import { readCache } from './cache';
import { getKey } from './userData';

// Shows the on-phone copy straight away, then refreshes from the server (offline it keeps the copy).
export function useKey<T>(key: string) {
  const { session } = useAuth();
  const uid = session?.user.id;
  const [data, setData] = useState<T | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  const reload = useCallback(() => {
    if (!uid) return;
    setFailed(false);
    getKey<T>(uid, key).then(setData, () => setFailed(true));
  }, [uid, key]);
  useEffect(() => {
    if (!uid) return;
    let live = true;
    readCache<T>(uid, key).then((c) => live && c !== null && setData((d) => (d === undefined ? c : d)));
    reload();
    return () => {
      live = false;
    };
  }, [uid, key, reload]);
  return { data, failed: failed && data === undefined, reload };
}
