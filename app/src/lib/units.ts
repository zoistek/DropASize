// Everything is stored in cm and kg (as Android does); imperial is only for entry and display.
export const ftInToCm = (ft: number, inch: number) => Math.round((ft * 12 + inch) * 2.54);
export const cmToFtIn = (cm: number) => {
  const total = Math.round(cm / 2.54);
  return { ft: Math.floor(total / 12), inch: total % 12 };
};
export const lbToKg = (lb: number) => Math.round(lb * 0.45359237 * 10) / 10;
export const kgToLb = (kg: number) => Math.round(kg / 0.45359237);

// Local calendar day as YYYY-MM-DD (Android's ntDay format, used in keys like food-log-YYYY-MM-DD).
export function localDay(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// Parses user-typed numbers; accepts a comma decimal ("72,5"). NaN when not a number.
export function num(s: string): number {
  const t = s.trim().replace(',', '.');
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}
