import { calcPlan, goalWeeks, minGoalKg, weeksSpan } from '../plan';

// Android's original (minified) function from web/index.html, kept verbatim to prove both apps give the same plan.
const Qo: Record<string, number> = { 'mostly sitting': 1.2, 'lightly active': 1.375, 'moderately active': 1.55, 'very active': 1.725 };
const bn: Record<string, { pPerKg: number; carbShare: number }> = {
  'high protein': { pPerKg: 2, carbShare: 0.5 },
  balanced: { pPerKg: 1.6, carbShare: 0.5 },
  'low carb': { pPerKg: 1.8, carbShare: 0.25 },
  'high fat': { pPerKg: 1.6, carbShare: 0.2 },
};
// prettier-ignore
function Mn(t: number, n: number, o: number, a: number, i: string, s: string, x: string) { const g = x === 'male', d = bn[s] || bn['high protein']!, h = 10 * o + 6.25 * n - 5 * t + (g ? 5 : -161), u = h * (Qo[i] || 1.375), v = Math.max(g ? 1500 : 1200, Math.round(u - 450)), y = Math.round(d.pPerKg * a), l = Math.max(0, v - y * 4), m = Math.round(l * d.carbShare / 4), w = Math.round(l * (1 - d.carbShare) / 9); return { calories: v, protein: y, carbs: m, fat: w, bmr: Math.round(h), tdee: Math.round(u) } }

describe('calcPlan', () => {
  it('matches the Android app for every combination', () => {
    let n = 0;
    for (const sex of ['female', 'male'] as const)
      for (const act of [...Object.keys(Qo), 'unknown'])
        for (const style of [...Object.keys(bn), 'unknown'])
          for (const age of [18, 35, 70])
            for (const h of [150, 172.5, 195])
              for (const w of [55, 88.4, 160])
                for (const goal of [50, 70]) {
                  expect(calcPlan(age, h, w, goal, act, style, sex)).toEqual(Mn(age, h, w, goal, act, style, sex));
                  n++;
                }
    expect(n).toBe(2 * 5 * 5 * 3 * 3 * 3 * 2);
  });

  it('never goes below the safe minimum', () => {
    expect(calcPlan(70, 150, 45, 45, 'mostly sitting', 'balanced', 'female').calories).toBe(1200);
    expect(calcPlan(70, 150, 45, 45, 'mostly sitting', 'balanced', 'male').calories).toBe(1500);
  });

  it('gives a known plan for a typical member', () => {
    // 35-year-old woman, 165 cm, 80 kg → goal 65 kg, lightly active, high protein
    expect(calcPlan(35, 165, 80, 65, 'lightly active', 'high protein', 'female')).toEqual({
      calories: 1606, protein: 130, carbs: 136, fat: 60, bmr: 1495, tdee: 2056,
    });
  });
});

describe('goalWeeks / weeksSpan', () => {
  it('caps the pace at 0.5 kg a week and adds 35% for plateaus', () => {
    const g = goalWeeks({ calories: 1500, tdee: 2500, protein: 0, carbs: 0, fat: 0, bmr: 0 }, 10);
    expect(g).toEqual({ rate: 0.5, lo: 20, hi: 27 });
  });
  it('has a slowest pace of 0.2 kg a week', () => {
    expect(goalWeeks({ calories: 2000, tdee: 2000, protein: 0, carbs: 0, fat: 0, bmr: 0 }, 2)?.rate).toBe(0.2);
  });
  it('returns null when there is nothing to lose', () => {
    expect(goalWeeks(null, 0)).toBeNull();
  });
  it('uses weeks up to 12, then months', () => {
    expect(weeksSpan(8, 11)).toEqual({ unit: 'weeks', lo: 8, hi: 11 });
    expect(weeksSpan(20, 27)).toEqual({ unit: 'months', lo: 5, hi: 6 });
  });
});

it('minGoalKg is BMI 18.5 rounded up', () => {
  expect(minGoalKg(165)).toBe(51);
  expect(minGoalKg(180)).toBe(60);
});
