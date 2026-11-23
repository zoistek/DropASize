import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LargeTitleStack } from '@/ui/stack';

export default function AuthLayout() {
  const { t } = useTranslation();
  return (
    <LargeTitleStack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="sign-in" options={{ title: t('auth.signInTitle') }} />
      <Stack.Screen name="sign-up" options={{ title: t('auth.signUpTitle') }} />
      <Stack.Screen name="reset" options={{ title: t('auth.resetTitle') }} />
      <Stack.Screen name="verify" options={{ title: t('auth.verifyTitle') }} />
    </LargeTitleStack>
  );
}
