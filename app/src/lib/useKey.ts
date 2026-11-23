import { useCallback, useEffect, useState } from 'react';
import { useAuth } from './auth';
import { getKey } from './userData';

// shortcut: fetches on mount and on demand only; offline cache + sync arrive in Phase 2.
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
  useEffect(reload, [reload]);
  return { data, failed, reload };
}
