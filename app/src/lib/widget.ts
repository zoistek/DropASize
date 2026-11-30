import { can } from './capabilities';
import { localDay } from './units';

// Home-screen widget (iOS): the app writes three numbers to the shared App Group; the widget only reads them.
export const APP_GROUP = 'group.com.zoistek.dropasize';

export interface WidgetData {
  kcalLeft: number;
  steps: number;
  streak: number;
}

export function updateWidget(d: WidgetData) {
  if (!can('widget')) return;
  try {
    const { ExtensionStorage } = require('@bacons/apple-targets') as typeof import('@bacons/apple-targets');
    const s = new ExtensionStorage(APP_GROUP);
    s.set('kcalLeft', Math.round(d.kcalLeft));
    s.set('steps', Math.round(d.steps));
    s.set('streak', Math.round(d.streak));
    s.set('updated', Date.now());
    s.set('day', localDay()); // the widget hides figures from an earlier day
    ExtensionStorage.reloadWidget();
  } catch {
    // The widget is a nice-to-have: never let it break the app.
  }
}

// Sign-out / account deletion: nothing of the member stays on the home screen.
export function clearWidget() {
  if (!can('widget')) return;
  try {
    const { ExtensionStorage } = require('@bacons/apple-targets') as typeof import('@bacons/apple-targets');
    const s = new ExtensionStorage(APP_GROUP);
    for (const k of ['kcalLeft', 'steps', 'streak', 'updated', 'day']) s.remove(k);
    ExtensionStorage.reloadWidget();
  } catch {
    /* nothing stored */
  }
}
