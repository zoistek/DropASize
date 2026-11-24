import { can } from './capabilities';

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
    ExtensionStorage.reloadWidget();
  } catch {
    // The widget is a nice-to-have: never let it break the app.
  }
}
