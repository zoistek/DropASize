// Food logging, ported from the Android app so both apps send the same prompts (the server picks the
// daily allowance from how a prompt starts) and save the same entry shape in food-log-YYYY-MM-DD.

export const SLOTS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'] as const;
export type Slot = (typeof SLOTS)[number];

export interface FoodItem {
  slot: Slot;
  name: string;
  kcal: number;
  p: number;
  c: number;
  f: number;
  fiber: number;
  sugar: number;
  salt: number;
}

// Same default meal for the time of day as Android.
export function slotFor(hour: number): Slot {
  return hour < 11 ? 'Breakfast' : hour < 15 ? 'Lunch' : hour < 17 ? 'Snacks' : hour < 22 ? 'Dinner' : 'Snacks';
}

const PLACES: Record<string, string> = {
  uk: 'the UK', in: 'India', us: 'the US', au: 'Australia', nz: 'New Zealand', ca: 'Canada',
  ie: 'Ireland', ae: 'the UAE', sg: 'Singapore', za: 'South Africa', ke: 'Kenya', de: 'Germany',
};
export const placeOf = (country?: string | null) => (country && PLACES[country]) || 'the UK';

export interface TargetForAI {
  diet?: string;
  lifeStage?: string;
  glp1?: boolean;
}

// Android's Ee(): diet rule + life-stage / GLP-1 notes, verbatim.
export function dietRule(target: TargetForAI | null | undefined): string {
  const t = target?.diet;
  let out = '';
  if (t && t !== 'no restrictions') {
    const n = t.toLowerCase();
    let o = '';
    if (n.includes('swaminarayan')) o = ' Swaminarayan is STRICTLY VEGETARIAN: absolutely NO meat, NO fish or seafood, NO eggs, and NO onion or garlic in ANY form (sauces, stocks, pastes, powders included).';
    else if (n.includes('jain')) o = ' Jain is STRICTLY VEGETARIAN: absolutely NO meat, fish, seafood or eggs, NO onion or garlic, NO root or underground vegetables (potato, carrot, beetroot, radish, turnip, ginger — fresh or powdered), NO mushrooms or any fungi, and NO honey.';
    else if (n.includes('vegan')) o = ' Vegan: NO meat, fish, eggs, dairy, honey, gelatine, whey or any animal-derived ingredient (watch for hidden ones in sauces and stocks).';
    else if (n.includes('vegetarian')) o = ' Vegetarian: NO meat, NO fish or seafood — including hidden forms: no gelatine, lard, meat stock, fish sauce, oyster sauce or Worcestershire sauce.' + (n.includes('no eggs') ? ' NO eggs.' : '');
    else if (n.includes('pescatarian')) o = ' Pescatarian: fish is fine, but NO other meat.';
    else if (n.includes('halal')) o = ' Halal: no pork or pork-derived ingredients (including standard gelatine), NO alcohol at all — including in cooking, sauces and desserts — and all meat and stock must be halal.';
    else if (n.includes('kosher')) o = ' Kosher: no pork or shellfish; no mixing meat and dairy.';
    else if (n.includes('dairy-free')) o = ' Dairy-free: NO milk, cheese, paneer, yoghurt, butter, ghee, cream or whey in any form.';
    else if (n.includes('gluten-free')) o = ' Gluten-free: NO wheat, barley or rye — no regular chapati, roti, naan, bread, pasta, couscous or regular soy sauce (use tamari); oats only if certified GF; use rice, GF alternatives, or naturally GF foods.';
    out = ` DIETARY RULE — MANDATORY, ZERO EXCEPTIONS: ${t}.${o} If unsure whether a food complies, DO NOT include it.`;
  }
  const ls = target?.lifeStage;
  if (ls === 'perimenopause' || ls === 'menopause')
    out += ` LIFE STAGE: she is in ${ls}. Put 25-30g+ protein at every meal, include calcium and vitamin D foods, plenty of fibre, phytoestrogen foods like soya, tofu and flaxseed where her diet allows, and keep alcohol and very sugary foods low. Encourage strength training and good sleep.`;
  if (target?.glp1)
    out += ' MEDICATION: she takes a GLP-1 weight-loss medication (e.g. Mounjaro or Wegovy). Her appetite is low, so keep portions small but protein-dense (protein first at every meal to protect muscle), include fibre and fluids, avoid greasy or very rich foods that can worsen nausea, and never encourage eating below 1,200 kcal. For side effects or dose questions she must speak to her prescriber.';
  return out;
}

export const textPrompt = (place: string, food: string) => `You are a nutrition coach in ${place}. A client just ate: "${food}". Estimate nutrition for each item.
ACCURACY RULES:
- Anchor to standard per-100g values (e.g. cooked rice ~130 kcal/100g, chapati ~300 kcal/100g, paneer ~296 kcal/100g, roasted chana ~370 kcal/100g, whole milk ~64 kcal/100ml) and scale to the stated portion.
- If the user gives a weight or count, use it EXACTLY. If not, assume a typical portion in ${place} and SHOW your assumption in the name, e.g. "Chapati (2, ~60g each)", "Chai (1 mug, whole milk)".
- Assume cooked weights unless stated. Include typical cooking oil/ghee for homemade curries and fried food. Milky drinks are never zero.
- Round sensibly; do not invent precision.
Respond ONLY with valid JSON, no markdown: {"items": [{"name": "item with assumed portion shown", "kcal": number, "p": number, "c": number, "f": number, "fiber": number, "sugar": number, "salt": number}]}
Units: p/c/f/fiber/sugar in grams, salt in grams (e.g. 1.2).`;

export const PHOTO_PROMPT =
  'This is a photo of food or a meal. Identify what it is, estimate the visible portion size, and SHOW your portion assumption in each item name, e.g. "Dal (1 bowl, ~250g)". Anchor to standard per-100g values and scale to the portion. Include likely cooking oil/ghee for curries and fried food. Respond ONLY with valid JSON, no markdown: {"found": true, "items": [{"name": "item with assumed portion", "kcal": number, "p": number, "c": number, "f": number, "fiber": number, "sugar": number, "salt": number}]} or {"found": false, "items": []} if no food is visible. Units: p/c/f/fiber/sugar in grams, salt in grams.';

// Parses the model's JSON answer, tolerating ```json fences. Throws when there is no usable JSON.
export function parseAiJson<T>(text: string): T {
  const clean = text.replace(/```json|```/g, '').trim();
  try {
    return JSON.parse(clean) as T;
  } catch {
    const a = clean.indexOf('{');
    const b = clean.lastIndexOf('}');
    if (a >= 0 && b > a) return JSON.parse(clean.slice(a, b + 1)) as T;
    throw new Error('bad_json');
  }
}

const n1 = (v: unknown) => (Number.isFinite(Number(v)) ? Math.round(Number(v) * 10) / 10 : 0); // also rejects Infinity
// Android's rvItem(): every number made safe, kcal whole, macros to 1 decimal.
export function toItem(raw: Record<string, unknown>, slot: Slot, unnamed = 'Food item'): FoodItem {
  return {
    slot,
    name: String(raw.name || '').trim().slice(0, 120) || unnamed,
    kcal: Math.max(0, Math.round(n1(raw.kcal))),
    p: Math.max(0, n1(raw.p)),
    c: Math.max(0, n1(raw.c)),
    f: Math.max(0, n1(raw.f)),
    fiber: Math.max(0, n1(raw.fiber)),
    sugar: Math.max(0, n1(raw.sugar)),
    salt: Math.max(0, n1(raw.salt)),
  };
}

export function itemsFromAnswer(text: string, slot: Slot, unnamed?: string): FoodItem[] {
  const j = parseAiJson<{ found?: boolean; items?: unknown }>(text);
  if (j.found === false || !Array.isArray(j.items)) return [];
  return j.items.filter((x): x is Record<string, unknown> => !!x && typeof x === 'object').slice(0, 20).map((x) => toItem(x, slot, unnamed));
}

export function totals(log: FoodItem[] | null | undefined) {
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  for (const i of log ?? []) {
    t.kcal += Number(i.kcal) || 0;
    t.p += Number(i.p) || 0;
    t.c += Number(i.c) || 0;
    t.f += Number(i.f) || 0;
  }
  return { kcal: Math.round(t.kcal), p: Math.round(t.p), c: Math.round(t.c), f: Math.round(t.f) };
}

export const foodLogKey = (day: string) => `food-log-${day}`;
