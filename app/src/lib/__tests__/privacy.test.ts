import { sanitize } from '../analytics';
import { scrubEvent } from '../monitoring';

describe('analytics sanitising', () => {
  it('keeps only allowed keys for the event', () => {
    expect(sanitize('food_logged', { method: 'photo', email: 'a@b.com', weight: 80 })).toEqual({ method: 'photo' });
    expect(sanitize('app_open', { anything: 'x' })).toEqual({});
  });
  it('drops free text, even in allowed keys', () => {
    expect(sanitize('food_logged', { method: 'I ate 2 chapati' })).toEqual({});
    expect(sanitize('ai_error', { kind: 'x'.repeat(40) })).toEqual({});
    expect(sanitize('reminder_toggled', { type: 'food', on: true })).toEqual({ type: 'food', on: true });
  });
});

describe('crash report scrubbing', () => {
  it('removes user, request bodies, headers and query strings', () => {
    const e = scrubEvent({
      user: { email: 'a@b.com', id: 'x' },
      extra: { note: 'secret' },
      request: { url: 'https://x.supabase.co/rest/v1/user_data?user_id=eq.123', data: '{"weight":80}', headers: { Authorization: 'Bearer t' }, query_string: 'a=b' },
      breadcrumbs: [{ data: { url: 'https://x/functions/v1/ai?token=abc', status_code: 200, body: 'meal text' } }],
    });
    expect(e.user).toBeUndefined();
    expect(e.extra).toBeUndefined();
    expect(e.request).toEqual({ url: 'https://x.supabase.co/rest/v1/user_data' });
    expect(e.breadcrumbs![0]!.data).toEqual({ url: 'https://x/functions/v1/ai', status_code: 200 });
  });
});
