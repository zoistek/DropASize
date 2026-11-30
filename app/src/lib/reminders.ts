import type { TFunction } from 'i18next';
import { Platform } from 'react-native';
import { can } from './capabilities';
import type { Prefs } from './prefs';

// Local reminders scheduled on the phone (no server push needed): food log, weekly check-in, water & habits.
// expo-notifications is loaded lazily so Expo Go never touches it.
type N = typeof import('expo-notifications');
const mod = (): N => require('expo-notifications') as N;
const KINDS = ['food', 'checkin', 'habits'] as const;
const id = (k: string) => `dropasize-${k}`;

// Show reminders as banners even while the app is open.
export function setUpNotifications() {
  if (!can('push')) return;
  mod().setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

export async function askPermission(): Promise<boolean> {
  if (!can('push')) return false;
  const n = mod();
  const cur = await n.getPermissionsAsync();
  if (cur.granted) return true;
  return (await n.requestPermissionsAsync()).granted;
}

// Replaces our scheduled reminders with exactly what the settings say. Calls run one after another,
// so quick changes always end with the last saved setting. Failures are reported, not hidden.
let queue: Promise<unknown> = Promise.resolve();
export function applyReminders(prefs: Prefs, t: TFunction): Promise<void> {
  const run = queue.then(() => applyNow(prefs, t), () => applyNow(prefs, t));
  queue = run.catch(() => {});
  return run;
}

async function applyNow(prefs: Prefs, t: TFunction): Promise<void> {
  if (!can('push')) return;
  const n = mod();
  if (Platform.OS === 'android')
    await n.setNotificationChannelAsync('reminders', { name: t('reminders.channel'), importance: n.AndroidImportance.DEFAULT });
  for (const k of KINDS) {
    await n.cancelScheduledNotificationAsync(id(k)); // resolves when there is nothing to cancel
    const r = prefs.reminders[k];
    if (!r.on) continue;
    const trigger =
      k === 'checkin'
        ? { type: n.SchedulableTriggerInputTypes.WEEKLY, weekday: r.weekday ?? 1, hour: r.hour, minute: r.minute, channelId: 'reminders' }
        : { type: n.SchedulableTriggerInputTypes.DAILY, hour: r.hour, minute: r.minute, channelId: 'reminders' };
    await n.scheduleNotificationAsync({
      identifier: id(k),
      content: { title: t(`reminders.${k}Title`), body: t(`reminders.${k}Body`), data: { url: k === 'food' ? '/food/add' : k === 'checkin' ? '/progress/checkin' : '/progress/habits' } },
      trigger,
    });
  }
}

export async function cancelAllReminders() {
  if (!can('push')) return;
  const n = mod();
  await Promise.all(KINDS.map((k) => n.cancelScheduledNotificationAsync(id(k)).catch(() => {})));
}
