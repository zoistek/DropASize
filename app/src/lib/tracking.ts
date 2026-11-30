// Check-ins, habits, measurements, photos and progress — ported from the Android app so both apps
// read and write the same shapes (keys: checkins, habits-history, progress-photos, active-days).
import { localDay } from './units';

// ---------- Check-ins ----------
export const CI_OPTIONS = {
  week: ['brilliant — on track', 'pretty good', 'up and down', 'tough — I struggled'],
  energy: ['low', 'okay', 'good', 'great'],
  sleep: ['poor', 'okay', 'good'],
  cravings: ['intense', 'manageable', 'barely any'],
} as const;
export const CI_DEFAULTS = { week: 'pretty good', energy: 'okay', sleep: 'okay', cravings: 'manageable' };
export const CI_TEXT = ['win', 'struggle', 'reflection', 'nextFocus'] as const;

export interface CheckIn {
  date: string; // "23 Nov" (Android display)
  iso: string; // YYYY-MM-DD
  weight: number; // kg
  week: string;
  energy: string;
  sleep: string;
  cravings: string;
  win: string;
  struggle: string;
  reflection: string;
  nextFocus: string;
}
export type CheckInForm = Omit<CheckIn, 'date' | 'iso' | 'weight'> & { weight: string };

export function newCheckIn(form: CheckInForm, weightKg: number, now = new Date()): CheckIn {
  return {
    date: now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    iso: localDay(now),
    ...trimText(form),
    weight: weightKg,
  };
}
const trimText = (f: CheckInForm) => ({
  week: f.week,
  energy: f.energy,
  sleep: f.sleep,
  cravings: f.cravings,
  win: f.win.trim().slice(0, 300),
  struggle: f.struggle.trim().slice(0, 1000),
  reflection: f.reflection.trim().slice(0, 1000),
  nextFocus: f.nextFocus.trim().slice(0, 300),
});
export const editCheckIn = (orig: CheckIn, form: CheckInForm, weightKg: number): CheckIn => ({ ...orig, ...trimText(form), weight: weightKg });

// Check-ins have no id (Android format), so edits and deletes find the entry by its exact content:
// an entry added meanwhile on another phone can never shift us onto the wrong one.
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
export function replaceEntry<T>(list: T[] | null, orig: T, next: T | null): T[] {
  const out = Array.isArray(list) ? [...list] : [];
  const i = out.findIndex((x) => same(x, orig));
  if (i < 0) {
    if (next === null) return out; // already deleted elsewhere: nothing to do
    throw new Error('changed_elsewhere'); // edited on another phone meanwhile: never silently drop this edit
  }
  if (next === null) out.splice(i, 1);
  else out[i] = next;
  return out;
}

// ---------- Habits ----------
export const WATER_GOAL = 12; // glasses of 250 ml = 3 L
export const HABITS = ['move', 'breathe', 'kind'] as const;
export interface HabitDay {
  water?: number;
  move?: boolean;
  breathe?: boolean;
  kind?: boolean;
}
export type HabitHistory = Record<string, HabitDay>;

export function habitDays(h: HabitHistory | null): { day: string; v: HabitDay }[] {
  return Object.keys(h ?? {})
    .filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k))
    .map((day) => ({ day, v: h![day] ?? {} }))
    .filter(({ v }) => (Number(v.water) || 0) > 0 || v.move || v.breathe || v.kind)
    .sort((a, b) => (a.day < b.day ? 1 : -1));
}

// ---------- Measurements & photo sets ----------
export const BODY_LIMITS = { waist: [40, 200], hips: [40, 200], chest: [50, 200], arm: [15, 100], thigh: [15, 100] } as const;
export type BodyPart = keyof typeof BODY_LIMITS;
export const BODY_PARTS = Object.keys(BODY_LIMITS) as BodyPart[];
export const POSES = ['front', 'side', 'back'] as const;
export type Pose = (typeof POSES)[number];

export type CheckError = { key: string; params?: Record<string, string | number> };

// Android's ntMeasureCheck: blank boxes skipped, inches stored as cm (1 decimal), exact limits.
export function measureCheck(m: Partial<Record<BodyPart, string>>, unit: 'cm' | 'in'): { cm: Partial<Record<BodyPart, number>> } | { error: CheckError } {
  const out: Partial<Record<BodyPart, number>> = {};
  for (const part of BODY_PARTS) {
    const raw = (m[part] ?? '').trim().replace(',', '.');
    if (!raw) continue;
    const v = Number(raw);
    if (!isFinite(v) || v <= 0) return { error: { key: 'track.mNumber', params: { part } } };
    const cm = unit === 'in' ? Math.round(v * 2.54 * 10) / 10 : v;
    const [lo, hi] = BODY_LIMITS[part];
    if (cm < lo || cm > hi)
      return {
        error: {
          key: unit === 'in' ? 'track.mRangeIn' : 'track.mRangeCm',
          params: { part, lo, hi, loIn: Math.round(lo / 2.54), hiIn: Math.round(hi / 2.54) },
        },
      };
    out[part] = cm;
  }
  return { cm: out };
}

// Android's ntPhotoDate: blank = today, a real date, not in the future, not before 2000.
export function photoDate(raw: string, today: string): { date: string } | { error: CheckError } {
  const r = raw.trim();
  if (!r) return { date: today };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r) || localDay(new Date(`${r}T12:00:00`)) !== r) return { error: { key: 'track.dateInvalid' } };
  if (r > today) return { error: { key: 'track.dateFuture' } };
  if (r < '2000-01-01') return { error: { key: 'track.dateOld' } };
  return { date: r };
}

export interface PhotoSet {
  id: number;
  date: string;
  poses: Partial<Record<Pose, string>>; // data:image/jpeg;base64,…
  m: Partial<Record<BodyPart, number>>; // cm
  weight: number | null;
}

// Sorted by date; at most 14 sets, always keeping the very first one (the "before").
export function addPhotoSet(list: PhotoSet[] | null, set: PhotoSet): PhotoSet[] {
  // Already there (a resend after a lost reply): unchanged, so the 14-set cap can't evict another set.
  if (Array.isArray(list) && list.some((x) => x?.id === set.id)) return list;
  let out = [...(Array.isArray(list) ? list : []), set].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id));
  while (out.length > 14) out = [out[0]!, ...out.slice(2)];
  return out;
}

// Weight to store with a new photo set: the latest check-in, else the profile weight.
export function currentWeight(checkins: CheckIn[] | null, profileWeight: unknown): number | null {
  const last = Array.isArray(checkins) && checkins.length ? Number(checkins[checkins.length - 1]!.weight) : NaN;
  if (last > 0) return last;
  const p = Number(profileWeight);
  return p > 0 ? p : null;
}

// ---------- Progress ----------
// Android's streak: consecutive active days ending today (or yesterday if today isn't active yet).
export function streak(active: Record<string, boolean> | null, now = new Date()): number {
  const a = active ?? {};
  const dayAgo = (n: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - n);
    return localDay(d);
  };
  let n = 0;
  for (let s = a[dayAgo(0)] ? 0 : 1; s < 365 && a[dayAgo(s)]; s++) n++;
  return n;
}

export function weightSeries(checkins: CheckIn[] | null): { day: string; kg: number }[] {
  return (Array.isArray(checkins) ? checkins : [])
    .map((c) => ({ day: c.iso, kg: Number(c.weight) }))
    .filter((p) => p.kg > 0 && /^\d{4}-\d{2}-\d{2}$/.test(p.day ?? ''))
    .sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0));
}

// Android's kgDown: start weight (profile) minus the latest check-in, only when it's a loss.
export function kgDown(profileWeight: unknown, checkins: CheckIn[] | null): number {
  const u = Number(profileWeight);
  const last = Array.isArray(checkins) && checkins.length ? Number(checkins[checkins.length - 1]!.weight) : NaN;
  return u && last && u > last ? Math.round((u - last) * 10) / 10 : 0;
}
