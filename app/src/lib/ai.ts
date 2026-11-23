import { Platform } from 'react-native';
import { AI_FUNCTION, SUPABASE_KEY, SUPABASE_URL } from './config';
import { supabase } from './supabase';

// Every AI call goes through the server function: it holds the OpenAI key, counts the daily allowance
// and adds the safety rules. The app never sees a secret.

export type AiErrorKind = 'daily_limit' | 'premium_required' | 'paused' | 'rate' | 'too_long' | 'signin' | 'network' | 'server';
export class AiError extends Error {
  constructor(public kind: AiErrorKind, message: string, public premium?: boolean) {
    super(message);
  }
}

export interface AiReply {
  text: string;
  remaining: number | null;
  limit: number | null;
  premium: boolean;
}

type Block = { type: 'text'; text: string } | { type: 'image'; source: { type: 'base64'; media_type: string; data: string } };
export interface AiMessage {
  role: 'user' | 'assistant';
  content: string | Block[];
}

export function errorKindFor(status: number, type?: string): AiErrorKind {
  if (type === 'daily_limit') return 'daily_limit';
  if (type === 'premium_required' || status === 402) return 'premium_required';
  if (type === 'chat_too_long') return 'too_long';
  if (type === 'ai_paused') return 'paused';
  if (status === 401 || status === 403) return 'signin';
  if (status === 429) return 'rate';
  return 'server';
}

export async function askAI(messages: AiMessage[], maxTokens = 1000, fetchImpl: typeof fetch = fetch): Promise<AiReply> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new AiError('signin', 'signin');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 90_000);
  let res: Response;
  try {
    res = await fetchImpl(`${SUPABASE_URL}/functions/v1/${AI_FUNCTION}`, {
      method: 'POST',
      signal: ctrl.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        apikey: SUPABASE_KEY,
        // Lets the server apply the iPhone-only dormant-paywall rule.
        'x-dropasize-client': Platform.OS === 'ios' ? 'ios' : 'android-native',
      },
      body: JSON.stringify({ max_tokens: maxTokens, messages }),
    });
  } catch {
    throw new AiError('network', 'network');
  } finally {
    clearTimeout(timer);
  }
  let body: any = null;
  try {
    body = await res.json();
  } catch {
    /* empty or non-JSON body */
  }
  const premium = res.headers.get('x-ai-premium') === '1';
  if (!res.ok) {
    const kind = errorKindFor(res.status, body?.error?.type);
    throw new AiError(kind, String(body?.error?.message || ''), premium);
  }
  const text = Array.isArray(body?.content) ? body.content.filter((b: any) => b?.type === 'text').map((b: any) => b.text).join('\n') : '';
  const num = (h: string) => (res.headers.get(h) == null ? null : Number(res.headers.get(h)));
  return { text, remaining: num('x-ai-remaining'), limit: num('x-ai-limit'), premium };
}
