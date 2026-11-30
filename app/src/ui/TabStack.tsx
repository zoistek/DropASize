import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LargeTitleStack } from './stack';

// Each tab is its own native stack, so it gets an iOS large title and its own push navigation.
export function tabStack(titleKey: string) {
  return function TabStackLayout() {
    const { t } = useTranslation();
    return (
      <LargeTitleStack>
        <Stack.Screen name="index" options={{ title: t(titleKey) }} />
      </LargeTitleStack>
    );
  };
}
