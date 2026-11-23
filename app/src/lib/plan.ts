// Ported 1:1 from the Android app (web/index.html: Mn, ntGoalPlan, ntSpan) so both apps give the same plan.

export const ACTIVITY = {
  'mostly sitting': 1.2,
  'lightly active': 1.375,
  'moderately active': 1.55,
  'very active': 1.725,
} as const;
export type Activity = keyof typeof ACTIVITY;

export const STYLES = {
  'high protein': { pPerKg: 2, carbShare: 0.5 },
  balanced: { pPerKg: 1.6, carbShare: 0.5 },
  'low carb': { pPerKg: 1.8, carbShare: 0.25 },
  'high fat': { pPerKg: 1.6, carbShare: 0.2 },
} as const;
export type Style = keyof typeof STYLES;

export const DIETS = [
  'no restrictions',
  'vegetarian',
  'vegetarian (no eggs)',
  'vegan',
  'pescatarian',
  'halal',
  'kosher',
  'Swaminarayan (no onion/garlic/eggs)',
  'Jain (no onion/garlic/root veg)',
  'dairy-free',
  'gluten-free',
] as const;
export type Diet = (typeof DIETS)[number];

export type Sex = 'female' | 'male';

export interface Plan {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  bmr: number;
  tdee: number;
}

export function calcPlan(age: number, heightCm: number, weightKg: number, goalKg: number, activity: string, style: string, sex: Sex): Plan {
  const male = sex === 'male';
  const s = STYLES[style as Style] ?? STYLES['high protein'];
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (male ? 5 : -161);
  const tdee = bmr * (ACTIVITY[activity as Activity] ?? 1.375);
  const calories = Math.max(male ? 1500 : 1200, Math.round(tdee - 450));
  const protein = Math.round(s.pPerKg * goalKg);
  const rest = Math.max(0, calories - protein * 4);
  return {
    calories,
    protein,
    carbs: Math.round((rest * s.carbShare) / 4),
    fat: Math.round((rest * (1 - s.carbShare)) / 9),
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
  };
}

// Weeks to lose `kg`: real daily deficit, never faster than 0.5 kg a week, plus ~35% for plateaus.
export function goalWeeks(plan: Plan | null, kg: number): { rate: number; lo: number; hi: number } | null {
  if (!(kg > 0)) return null;
  const def = plan && plan.tdee && plan.calories ? Math.max(0, plan.tdee - plan.calories) : 450;
  const rate = Math.min(0.5, Math.max(0.2, (def * 7) / 7700));
  const lo = Math.ceil(kg / rate);
  return { rate: Math.round(rate * 100) / 100, lo, hi: Math.ceil(lo * 1.35) };
}

// Same wording rules as Android's ntSpan; returns i18n-ready parts.
export function weeksSpan(lo: number, hi: number): { unit: 'weeks' | 'months'; lo: number; hi: number } {
  if (hi <= 12) return { unit: 'weeks', lo, hi };
  const m = (w: number) => Math.max(1, Math.round(w / 4.345));
  return { unit: 'months', lo: m(lo), hi: m(hi) };
}

// Lowest healthy goal weight for a height (BMI 18.5), as Android checks.
export const minGoalKg = (heightCm: number) => Math.ceil(18.5 * (heightCm / 100) ** 2);
