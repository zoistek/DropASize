import { useEffect, useState } from 'react';
import { useAuth } from './auth';
import { onPending, pending } from './outbox';

// How many offline changes are still waiting to be sent.
export function usePending(): number {
  const uid = useAuth().session?.user.id;
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!uid) return;
    let heard = false; // a live count beats the (possibly older) first read
    const off = onPending((c) => ((heard = true), setN(c)));
    pending(uid).then((q) => !heard && setN(q.length), () => {});
    return off;
  }, [uid]);
  return n;
}
