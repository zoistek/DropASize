import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LargeTitleStack } from '@/ui/stack';

export default function FoodLayout() {
  const { t } = useTranslation();
  return (
    <LargeTitleStack>
      <Stack.Screen name="index" options={{ title: t('tabs.food') }} />
      <Stack.Screen
        name="add"
        options={{ title: t('food.addTitle'), presentation: 'modal', headerLargeTitle: false, headerTransparent: false }}
      />
    </LargeTitleStack>
  );
}
