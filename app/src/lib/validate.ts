import { minGoalKg } from './plan';

// Each check returns an i18n error key, or null when the value is fine. Same rules as the Android app.

export const checkEmail = (e: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim()) ? null : 'errors.email');
export const checkPassword = (p: string) => (p.length >= 6 ? null : 'errors.password');
export const checkCode = (c: string) => (/^\d{6,10}$/.test(c.trim()) ? null : 'errors.code');
export const checkName = (n: string) => (n.trim().length >= 1 && n.trim().length <= 40 ? null : 'errors.name');

export const checkAge = (a: number) => (Number.isInteger(a) && a >= 18 && a <= 100 ? null : 'errors.age');
export const checkHeight = (cm: number) => (cm >= 120 && cm <= 230 ? null : 'errors.height');
export const checkWeight = (kg: number) => (kg >= 35 && kg <= 300 ? null : 'errors.weight');

export function checkGoal(goalKg: number, weightKg: number, heightCm: number): string | null {
  if (checkWeight(goalKg)) return 'errors.weight';
  if (goalKg < minGoalKg(heightCm)) return 'errors.goalLow';
  if (goalKg > weightKg) return 'errors.goalHigh';
  return null;
}
