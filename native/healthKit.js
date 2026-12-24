// Apple Health (iPhone only): read daily step totals, nothing else. Answers in the same shape as
// Health Connect on Android, so the page treats both the same. Loaded lazily: Android never touches it.
import { Linking } from 'react-native';
import { localDay } from './healthSteps';

const STEPS = 'HKQuantityTypeIdentifierStepCount';
const hk = () => require('@kingstinct/react-native-healthkit');

function status() {
  try { return hk().isHealthDataAvailable() ? 'ok' : 'none'; } catch { return 'none'; }
}

async function readDays(now = new Date()) {
  const days = {};
  for (let ago = 0; ago <= 7; ago++) {
    const start = new Date(now); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - ago);
    const end = new Date(start); end.setDate(end.getDate() + 1);
    const r = await hk().queryStatisticsForQuantity(STEPS, ['cumulativeSum'], {
      filter: { date: { startDate: start, endDate: ago === 0 ? now : end } }, unit: 'count',
    });
    // Apple reports "access removed" as "no data", so a day without a step total is left out: it must never overwrite imported steps.
    const q = Number(r && r.sumQuantity && r.sumQuantity.quantity);
    if (Number.isFinite(q) && q > 0) days[localDay(start)] = Math.round(q);
  }
  return { days, at: now.getTime() };
}

export async function appleHealth(action) {
  const st = status();
  if (action === 'status' || action === 'install') return { action, status: st };
  if (st !== 'ok') return { action, status: st, error: 'unavailable' };
  try {
    if (action === 'settings') { Linking.openURL('x-apple-health://').catch(() => {}); return { action, status: st }; }
    // iPhone only lets the person remove access (Health app > Sharing > Apps); the page stops syncing straight away.
    if (action === 'disconnect') return { action, status: st };
    if (action === 'connect') await hk().requestAuthorization({ toRead: [STEPS] });
    if (action === 'connect' || action === 'sync') return { action, status: st, ...(await readDays()) };
  } catch (e) {
    return { action, status: st, error: String((e && e.message) || e).slice(0, 200) };
  }
  return { action, status: st };
}
