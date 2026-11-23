import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LargeTitleStack } from '@/ui/stack';

export default function CoachLayout() {
  const { t } = useTranslation();
  return (
    <LargeTitleStack>
      {/* Chat keeps a small title: the input bar sits on the keyboard, like Messages. */}
      <Stack.Screen name="index" options={{ title: t('tabs.coach'), headerLargeTitle: false, headerTransparent: false }} />
    </LargeTitleStack>
  );
}
