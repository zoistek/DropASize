jest.mock('../supabase', () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: { access_token: 'tok' } } }) } },
}));

import { AiError, askAI, errorKindFor } from '../ai';

const reply = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  (async () => new Response(JSON.stringify(body), { status, headers })) as unknown as typeof fetch;

describe('askAI', () => {
  it('sends the token and client header, returns text and allowance', async () => {
    let sent: RequestInit | undefined;
    const f = (async (_url: string, init: RequestInit) => {
      sent = init;
      return new Response(JSON.stringify({ content: [{ type: 'text', text: 'hi' }] }), {
        status: 200,
        headers: { 'x-ai-remaining': '7', 'x-ai-limit': '10', 'x-ai-premium': '1' },
      });
    }) as unknown as typeof fetch;
    const r = await askAI([{ role: 'user', content: 'x' }], 500, f);
    expect(r).toEqual({ text: 'hi', remaining: 7, limit: 10, premium: true });
    const h = sent!.headers as Record<string, string>;
    expect(h.Authorization).toBe('Bearer tok');
    expect(h['x-dropasize-client']).toBe('ios'); // jest-expo default platform is iOS
    expect(JSON.parse(String(sent!.body)).max_tokens).toBe(500);
  });

  it('maps server errors to kinds', async () => {
    await expect(askAI([], 1000, reply(429, { error: { type: 'daily_limit', message: 'm' } }, { 'x-ai-premium': '0' }))).rejects.toMatchObject({
      kind: 'daily_limit',
      premium: false,
    });
    await expect(askAI([], 1000, reply(503, { error: { type: 'ai_paused' } }))).rejects.toMatchObject({ kind: 'paused' });
    await expect(askAI([], 1000, reply(502, 'not json'))).rejects.toMatchObject({ kind: 'server' });
  });

  it('reports network failures', async () => {
    const f = (async () => {
      throw new TypeError('Network request failed');
    }) as unknown as typeof fetch;
    await expect(askAI([], 1000, f)).rejects.toBeInstanceOf(AiError);
    await expect(askAI([], 1000, f)).rejects.toMatchObject({ kind: 'network' });
  });

  it('errorKindFor covers every status', () => {
    expect(errorKindFor(402)).toBe('premium_required');
    expect(errorKindFor(400, 'chat_too_long')).toBe('too_long');
    expect(errorKindFor(401)).toBe('signin');
    expect(errorKindFor(403)).toBe('signin');
    expect(errorKindFor(429)).toBe('rate');
    expect(errorKindFor(500)).toBe('server');
  });
});
