import { chatRequest, coachContext, appendChat } from '../coach';
import { dietRule, itemsFromAnswer, parseAiJson, PHOTO_PROMPT, placeOf, slotFor, textPrompt, toItem, totals } from '../food';
import { addToLibrary, sameItem } from '../foodLog';

// Verbatim copy of the server's kindOf() (supabase/functions/ai-feature-test): proves the native prompts
// land on the same daily allowance as Android's (food_estimate / food_photo → "food_log", chat → "chat").
function textOf(m: any): string {
  const c = m?.content;
  if (typeof c === 'string') return c;
  if (Array.isArray(c)) return c.filter((b: any) => b?.type === 'text').map((b: any) => b.text || '').join(' ');
  return '';
}
function kindOf(messages: any[]): string {
  const t = textOf(messages[0]).trim();
  if (messages.length > 1 || /Her message:/.test(t)) return 'chat';
  if (/^This is a photo of food or a meal/.test(t)) return 'food_photo';
  if (/^You are a nutrition coach in /.test(t) && /A client (just ate|checked an AI reading)/.test(t)) return 'food_estimate';
  return 'other';
}

const facts = {
  name: 'Asha',
  place: 'the UK',
  target: { calories: 1500, protein: 110, diet: 'vegetarian' },
  eatenKcal: 600,
  eatenProtein: 40,
  logged: ['Dal (1 bowl)'],
};

describe('server routing (allowance kinds)', () => {
  it('typed food → food_estimate', () => expect(kindOf([{ role: 'user', content: textPrompt('the UK', 'toast') }])).toBe('food_estimate'));
  it('photo → food_photo', () =>
    expect(kindOf([{ role: 'user', content: [{ type: 'image', source: {} }, { type: 'text', text: PHOTO_PROMPT }] }])).toBe('food_photo'));
  it('first chat message → chat', () =>
    expect(kindOf(chatRequest([{ role: 'user', content: 'hi' }], coachContext(facts, new Date())))).toBe('chat'));
  it('longer chat → chat', () => {
    const msgs = chatRequest(
      [
        { role: 'user', content: 'a' },
        { role: 'assistant', content: 'b' },
        { role: 'user', content: 'c' },
      ],
      'ctx',
    );
    expect(kindOf(msgs)).toBe('chat');
    expect(msgs[0]).toEqual({ role: 'user', content: 'ctx\n\nHer message: a' });
  });
});

describe('coach', () => {
  it('builds the Android context with diet rule and remaining kcal', () => {
    const c = coachContext(facts, new Date(2026, 0, 1, 9, 5));
    expect(c).toContain('Eaten so far 600 kcal and 40g protein (900 kcal left)');
    expect(c).toContain('Local time 09:05');
    expect(c).toContain('DIETARY RULE');
    expect(coachContext({ ...facts, eatenKcal: 1600 }, new Date())).toContain('100 kcal over');
  });
  it('keeps only the last 12 messages and stores the last 30', () => {
    const many = Array.from({ length: 20 }, (_, i) => ({ role: 'user' as const, content: String(i) }));
    expect(chatRequest(many, 'x')).toHaveLength(12);
    expect(appendChat(many, many)).toHaveLength(30);
    expect(appendChat(null, [{ role: 'user', content: 'a' }])).toHaveLength(1);
  });
});

describe('food parsing', () => {
  it('reads fenced JSON and normalises numbers', () => {
    const items = itemsFromAnswer('```json\n{"items":[{"name":"Toast","kcal":"151.6","p":5.04,"c":"x","f":-2}]}\n```', 'Breakfast');
    expect(items).toEqual([{ slot: 'Breakfast', name: 'Toast', kcal: 152, p: 5, c: 0, f: 0, fiber: 0, sugar: 0, salt: 0 }]);
  });
  it('finds JSON inside chatter and handles "not found"', () => {
    expect(parseAiJson<{ a: number }>('Sure! {"a":1} hope that helps')).toEqual({ a: 1 });
    expect(itemsFromAnswer('{"found":false,"items":[]}', 'Lunch')).toEqual([]);
    expect(() => itemsFromAnswer('no json here', 'Lunch')).toThrow();
  });
  it('caps names and item count', () => {
    const many = JSON.stringify({ items: Array.from({ length: 30 }, () => ({ name: 'x'.repeat(300), kcal: 1 })) });
    const out = itemsFromAnswer(many, 'Lunch');
    expect(out).toHaveLength(20);
    expect(out[0]!.name).toHaveLength(120);
    expect(toItem({}, 'Dinner').name).toBe('Food item');
  });
  it('totals the day', () => {
    expect(totals([toItem({ kcal: 100, p: 1.4, c: 2, f: 3 }, 'Lunch'), toItem({ kcal: 50.4, p: 1.4 }, 'Lunch')])).toEqual({ kcal: 150, p: 3, c: 2, f: 3 });
    expect(totals(null)).toEqual({ kcal: 0, p: 0, c: 0, f: 0 });
  });
});

describe('food helpers match Android', () => {
  it('default meal by hour', () => {
    expect([5, 10, 11, 14, 15, 16, 17, 21, 22, 23].map(slotFor)).toEqual([
      'Breakfast', 'Breakfast', 'Lunch', 'Lunch', 'Snacks', 'Snacks', 'Dinner', 'Dinner', 'Snacks', 'Snacks',
    ]);
  });
  it('place and diet rule', () => {
    expect(placeOf('in')).toBe('India');
    expect(placeOf(undefined)).toBe('the UK');
    expect(placeOf('zz')).toBe('the UK');
    expect(dietRule({ diet: 'no restrictions' })).toBe('');
    expect(dietRule({ diet: 'vegetarian (no eggs)' })).toContain('NO eggs.');
    expect(dietRule({ diet: 'vegan', glp1: true, lifeStage: 'menopause' })).toMatch(/Vegan.*LIFE STAGE.*MEDICATION/s);
  });
  it('recent-foods library: newest first, unique, max 24', () => {
    const it = (name: string) => toItem({ name, kcal: 1 }, 'Lunch');
    const lib = addToLibrary([it('Tea'), it('Toast')], [it('toast'), it('Egg')]);
    expect(lib.map((x) => x.name)).toEqual(['Egg', 'toast', 'Tea']);
    expect(addToLibrary(Array.from({ length: 30 }, (_, i) => it(String(i))), [it('new')])).toHaveLength(24);
  });
  it('sameItem matches content, not position', () => {
    expect(sameItem(toItem({ name: 'A', kcal: 1 }, 'Lunch'), toItem({ name: 'A', kcal: 1 }, 'Lunch'))).toBe(true);
    expect(sameItem(toItem({ name: 'A', kcal: 1 }, 'Lunch'), toItem({ name: 'A', kcal: 2 }, 'Lunch'))).toBe(false);
  });
});

describe('review fixes', () => {
  it('the chat window never starts with a coach reply', () => {
    const h = Array.from({ length: 13 }, (_, i) => ({ role: (i % 2 ? 'assistant' : 'user') as 'user' | 'assistant', content: String(i) }));
    const req = chatRequest(h, 'CTX');
    expect(req[0]!.role).toBe('user');
    expect(req[0]!.content).toBe('CTX\n\nHer message: 2');
    expect(req).toHaveLength(11);
  });
});

it('rejects infinite nutrition numbers', () => {
  const [i] = itemsFromAnswer('{"items":[{"name":"Toast","kcal":1e309,"p":"Infinity"}]}', 'Lunch');
  expect(i!.kcal).toBe(0);
  expect(i!.p).toBe(0);
});
