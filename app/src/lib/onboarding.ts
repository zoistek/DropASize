import type { Sex } from './plan';
import { ftInToCm, lbToKg, num } from './units';
import { checkAge, checkGoal, checkHeight, checkName, checkWeight } from './validate';

export const STEPS = ['name', 'sex', 'age', 'height', 'weight', 'activity', 'style', 'diet', 'consent', 'plan'] as const;
export type StepName = (typeof STEPS)[number];
export const CONSENTS = ['c1', 'c2', 'c3', 'c5', 'c4'] as const; // c4 (emails) is optional, as on Android

export const initialDraft = {
  name: '',
  sex: '' as Sex | '',
  age: '',
  heightUnit: 'cm' as 'cm' | 'ft',
  heightCm: '',
  ft: '',
  inch: '',
  weightUnit: 'kg' as 'kg' | 'lb',
  weight: '',
  goal: '',
  activity: 'lightly active',
  style: 'high protein',
  diet: 'no restrictions',
  c1: false,
  c2: false,
  c3: false,
  c4: false,
  c5: false,
};
export type Draft = typeof initialDraft;

export function toMetric(d: Draft) {
  const heightCm = d.heightUnit === 'cm' ? num(d.heightCm) : ftInToCm(num(d.ft), d.inch.trim() ? num(d.inch) : 0);
  const kg = (s: string) => (d.weightUnit === 'kg' ? num(s) : lbToKg(num(s)));
  return { age: num(d.age), heightCm, weightKg: kg(d.weight), goalKg: kg(d.goal) };
}

// Returns an i18n error key for the step, or null when the member can continue.
export function stepError(step: StepName, d: Draft): string | null {
  const m = toMetric(d);
  switch (step) {
    case 'name':
      return checkName(d.name);
    case 'sex':
      return d.sex ? null : 'errors.choose';
    case 'age':
      return checkAge(m.age);
    case 'height':
      return checkHeight(m.heightCm);
    case 'weight':
      return checkWeight(m.weightKg) ?? checkGoal(m.goalKg, m.weightKg, m.heightCm);
    case 'consent':
      return d.c1 && d.c2 && d.c3 && d.c5 ? null : 'errors.consent';
    default:
      return null;
  }
}
