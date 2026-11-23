import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LargeTitleStack } from '@/ui/stack';

export default function ProgressLayout() {
  const { t } = useTranslation();
  const sheet = { presentation: 'modal' as const, headerLargeTitle: false, headerTransparent: false };
  return (
    <LargeTitleStack>
      <Stack.Screen name="index" options={{ title: t('tabs.progress') }} />
      <Stack.Screen name="checkins" options={{ title: t('track.checkins') }} />
      <Stack.Screen name="checkin" options={{ title: t('track.checkin'), ...sheet }} />
      <Stack.Screen name="habits" options={{ title: t('track.habits') }} />
      <Stack.Screen name="photos" options={{ title: t('track.photos') }} />
      <Stack.Screen name="photo-new" options={{ title: t('track.newSet'), ...sheet }} />
    </LargeTitleStack>
  );
}
