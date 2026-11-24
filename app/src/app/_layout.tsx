import '@/lib/i18n';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { AuthProvider, useAuth } from '@/lib/auth';
import { setUpNotifications } from '@/lib/reminders';
import { Actions, Button, EmptyState, useColors } from '@/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});
setUpNotifications();

export default function Root() {
  return (
    <AuthProvider>
      <StatusBar style="auto" />
      <Gate />
    </AuthProvider>
  );
}

function Gate() {
  const { session, hasProfile, resetting, recheckProfile } = useAuth();
  const c = useColors();
  const { t } = useTranslation();
  const loading = session === undefined || (!!session && hasProfile === undefined && !resetting);

  useEffect(() => {
    if (!loading) SplashScreen.hideAsync().catch(() => {});
  }, [loading]);

  if (loading) return null;
  if (session && hasProfile === 'error' && !resetting) {
    return (
      <View style={{ flex: 1, backgroundColor: c.bg, justifyContent: 'center' }}>
        <EmptyState title={t('errors.offlineTitle')} message={t('errors.network')} />
        <Actions>
          <Button title={t('common.tryAgain')} onPress={recheckProfile} />
        </Actions>
      </View>
    );
  }

  const signedOut = !session || resetting;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
      <Stack.Protected guard={signedOut}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={!signedOut && hasProfile === false}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
      <Stack.Protected guard={!signedOut && hasProfile === true}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
      </Stack.Protected>
    </Stack>
  );
}
