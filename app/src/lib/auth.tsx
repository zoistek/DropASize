import type { AuthError, Session } from '@supabase/supabase-js';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { flush, setActiveUser } from './outbox';
import { supabase } from './supabase';
import { hasKey } from './userData';

// undefined = still loading; 'error' = could not check (offline) — never guess, or we could overwrite an Android profile.
type ProfileState = boolean | undefined | 'error';

interface AuthCtx {
  session: Session | null | undefined;
  hasProfile: ProfileState;
  resetting: boolean; // signed in by a reset code but no new password yet: keep the auth screens up
  setResetting: (v: boolean) => void;
  recheckProfile: () => void;
  markProfileDone: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [resetting, setResetting] = useState(false);
  const [check, setCheck] = useState(0);
  const uid = session?.user.id;
  // The answer is stored with who/which check it was for, so a new sign-in or recheck starts as "loading".
  const k = `${uid}:${check}`;
  const [prof, setProf] = useState<{ k: string; v: ProfileState } | undefined>(undefined);
  const hasProfile = prof?.k === k ? prof.v : undefined;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'SIGNED_OUT') setResetting(false); // a password reset never outlives its login
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!uid) return;
    let live = true;
    hasKey(uid, 'profile').then(
      (v) => live && setProf({ k, v }),
      () => live && setProf({ k, v: 'error' }),
    );
    return () => {
      live = false;
    };
  }, [uid, k]);

  // Send any changes saved while offline: at sign-in/launch and whenever the app comes back to the foreground.
  useEffect(() => {
    setActiveUser(uid ?? null);
    if (!uid) return;
    void flush(uid);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && void flush(uid));
    return () => sub.remove();
  }, [uid]);

  const recheckProfile = useCallback(() => setCheck((n) => n + 1), []);
  const markProfileDone = useCallback(() => setProf({ k, v: true }), [k]);

  return (
    <Ctx.Provider value={{ session, hasProfile, resetting, setResetting, recheckProfile, markProfileDone }}>{children}</Ctx.Provider>
  );
}

export function useAuth(): AuthCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth outside AuthProvider');
  return v;
}

// Supabase auth errors → i18n keys. Unknown errors get a generic message (details never shown or logged).
export function authErrorKey(e: unknown): string {
  const code = (e as AuthError | null)?.code ?? '';
  if (code === 'invalid_credentials') return 'errors.credentials';
  if (code === 'email_not_confirmed') return 'errors.notConfirmed';
  if (code === 'otp_expired' || code === 'invalid_otp' || code === 'bad_code_verifier') return 'errors.codeWrong';
  if (code.includes('rate_limit')) return 'errors.rateLimit';
  if (code === 'user_already_exists' || code === 'email_exists') return 'errors.exists';
  if (code === 'weak_password') return 'errors.password';
  if (code === 'same_password') return 'errors.samePassword';
  if ((e as Error | null)?.message?.includes('Network')) return 'errors.network';
  return 'errors.generic';
}
