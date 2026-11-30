import { router } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { can } from '@/lib/capabilities';
import { useColors } from '@/ui';

const ROUTE = /^\/(food\/add|progress\/checkin|progress\/habits)$/;
let handled: string | null = null; // the same tap never navigates twice (e.g. when the tabs remount)

// System tab bar (UITabBarController on iOS, Material bottom navigation on Android).
export default function TabsLayout() {
  const { t } = useTranslation();
  const c = useColors();

  // Tapping a reminder opens the matching screen (only our own in-app paths are accepted).
  useEffect(() => {
    if (!can('push')) return;
    const N = require('expo-notifications') as typeof import('expo-notifications');
    const open = (r: import('expo-notifications').NotificationResponse | null) => {
      const url = r?.notification.request.content.data?.url;
      const id = r?.notification.request.identifier + '@' + r?.notification.date;
      if (!r || handled === id || typeof url !== 'string' || !ROUTE.test(url)) return;
      handled = id;
      router.push(url as never);
    };
    open(N.getLastNotificationResponse()); // the tap that launched the app
    const sub = N.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, []);
  return (
    <NativeTabs tintColor={c.tint}>
      <NativeTabs.Trigger name="today">
        <NativeTabs.Trigger.Icon sf={{ default: 'sun.max', selected: 'sun.max.fill' }} md="today" />
        <NativeTabs.Trigger.Label>{t('tabs.today')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="food">
        <NativeTabs.Trigger.Icon sf="fork.knife" md="restaurant" />
        <NativeTabs.Trigger.Label>{t('tabs.food')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="coach">
        <NativeTabs.Trigger.Icon sf={{ default: 'bubble.left.and.bubble.right', selected: 'bubble.left.and.bubble.right.fill' }} md="forum" />
        <NativeTabs.Trigger.Label>{t('tabs.coach')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="progress">
        <NativeTabs.Trigger.Icon sf="chart.line.uptrend.xyaxis" md="monitoring" />
        <NativeTabs.Trigger.Label>{t('tabs.progress')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="me">
        <NativeTabs.Trigger.Icon sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }} md="person" />
        <NativeTabs.Trigger.Label>{t('tabs.me')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
