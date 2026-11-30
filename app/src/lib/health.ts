import { can } from './capabilities';

// Apple Health: read steps, weight and workouts; write weight. Health data is only shown to the member and
// used for their own plan — never for ads or shared with anyone (App Store rule 5.1.3).
// The native module is loaded lazily so Expo Go and Android never touch it.
type HK = typeof import('@kingstinct/react-native-healthkit');
const hk = (): HK => require('@kingstinct/react-native-healthkit') as HK;

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export function healthAvailable(): boolean {
  if (!can('healthkit')) return false;
  try {
    return hk().isHealthDataAvailable();
  } catch {
    return false;
  }
}

export async function connectHealth(): Promise<boolean> {
  if (!healthAvailable()) return false;
  return hk().requestAuthorization({
    toRead: ['HKQuantityTypeIdentifierStepCount', 'HKQuantityTypeIdentifierBodyMass', 'HKWorkoutTypeIdentifier'],
    toShare: ['HKQuantityTypeIdentifierBodyMass'],
  });
}

export async function stepsToday(now = new Date()): Promise<number> {
  const r = await hk().queryStatisticsForQuantity('HKQuantityTypeIdentifierStepCount', ['cumulativeSum'], {
    filter: { date: { startDate: startOfDay(now), endDate: now } },
    unit: 'count',
  });
  return Math.round(r.sumQuantity?.quantity ?? 0);
}

export async function latestWeightKg(): Promise<number | null> {
  const s = await hk().queryQuantitySamples('HKQuantityTypeIdentifierBodyMass', { limit: 1, ascending: false, unit: 'kg' });
  const kg = s[0]?.quantity;
  return kg ? Math.round(kg * 10) / 10 : null;
}

export async function saveWeightKg(kg: number, when = new Date()): Promise<void> {
  await hk().saveQuantitySample('HKQuantityTypeIdentifierBodyMass', 'kg', kg, when, when);
}

export async function workoutsToday(now = new Date()): Promise<{ count: number; minutes: number }> {
  const list = await hk().queryWorkoutSamples({ limit: 50, ascending: false, filter: { date: { startDate: startOfDay(now), endDate: now } } });
  const minutes = list.reduce((sum, w) => {
    const d = w.duration;
    return sum + (d.unit === 'min' ? d.quantity : d.unit === 'hr' ? d.quantity * 60 : d.quantity / 60);
  }, 0);
  return { count: list.length, minutes: Math.round(minutes) };
}
