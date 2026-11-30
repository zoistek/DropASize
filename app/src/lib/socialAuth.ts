import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { can } from './capabilities';
import { supabase } from './supabase';

// Returns false when the member cancelled; throws on real failures.

// Sign in with Apple (native sheet). The nonce proves the token was made for this sign-in.
export async function signInWithApple(): Promise<boolean> {
  if (!can('appleSignIn')) throw new Error('unavailable');
  const AA = require('expo-apple-authentication') as typeof import('expo-apple-authentication');
  const Crypto = require('expo-crypto') as typeof import('expo-crypto');
  const raw = Crypto.randomUUID();
  const hashed = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, raw);
  let cred: import('expo-apple-authentication').AppleAuthenticationCredential;
  try {
    cred = await AA.signInAsync({
      requestedScopes: [AA.AppleAuthenticationScope.FULL_NAME, AA.AppleAuthenticationScope.EMAIL],
      nonce: hashed,
    });
  } catch (e) {
    if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return false;
    throw e;
  }
  if (!cred.identityToken) throw new Error('no_token');
  const { error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: cred.identityToken, nonce: raw });
  if (error) throw error;
  // Apple shares the name only on the very first sign-in: keep it so onboarding can prefill it.
  const given = cred.fullName?.givenName;
  if (given) await supabase.auth.updateUser({ data: { given_name: given } }).catch(() => {});
  return true;
}

// Google through Supabase in the system sign-in sheet (ASWebAuthenticationSession / Custom Tabs),
// using the Google provider Android already uses. Tokens come back on our own app link.
export async function signInWithGoogle(): Promise<boolean> {
  if (!can('googleSignIn')) throw new Error('unavailable');
  const redirectTo = Linking.createURL('auth-callback');
  const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, skipBrowserRedirect: true } });
  if (error || !data.url) throw error ?? new Error('no_url');
  const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (res.type !== 'success') return false;
  const tokens = tokensFromUrl(res.url);
  if (!tokens) throw new Error('no_session');
  const { error: e2 } = await supabase.auth.setSession(tokens);
  if (e2) throw e2;
  return true;
}

export function tokensFromUrl(url: string): { access_token: string; refresh_token: string } | null {
  const frag = url.split('#')[1] ?? url.split('?')[1] ?? '';
  const p = new URLSearchParams(frag);
  const access_token = p.get('access_token');
  const refresh_token = p.get('refresh_token');
  return access_token && refresh_token ? { access_token, refresh_token } : null;
}
