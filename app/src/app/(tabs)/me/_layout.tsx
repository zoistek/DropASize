import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LargeTitleStack } from '@/ui/stack';

export default function MeLayout() {
  const { t } = useTranslation();
  return (
    <LargeTitleStack>
      <Stack.Screen name="index" options={{ title: t('tabs.me') }} />
      <Stack.Screen name="reminders" options={{ title: t('reminders.title') }} />
    </LargeTitleStack>
  );
}
