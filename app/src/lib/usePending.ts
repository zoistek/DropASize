import { useEffect, useState } from 'react';
import { useAuth } from './auth';
import { onPending, pending } from './outbox';

// How many offline changes are still waiting to be sent.
export function usePending(): number {
  const uid = useAuth().session?.user.id;
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!uid) return;
    pending(uid).then((q) => setN(q.length));
    return onPending(setN);
  }, [uid]);
  return n;
}
