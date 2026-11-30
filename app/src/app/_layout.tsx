import '@/lib/i18n';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { initAnalytics, track } from '@/lib/analytics';
import { AuthProvider, useAuth } from '@/lib/auth';
import { captureError, initMonitoring } from '@/lib/monitoring';
import { loadPrefs } from '@/lib/prefs';
import { setUpNotifications } from '@/lib/reminders';
import { Actions, Button, EmptyState, useColors } from '@/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});
initMonitoring();
setUpNotifications();
loadPrefs().then((p) => (initAnalytics(p.analytics), track('app_open')));

// Any screen that crashes shows this instead of a blank app, and the crash is reported (without personal data).
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => Promise<void> }) {
  const c = useColors();
  const { t } = useTranslation();
  useEffect(() => captureError(error), [error]);
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, justifyContent: 'center' }}>
      <EmptyState title={t('errors.crashTitle')} message={t('errors.crashBody')} />
      <Actions>
        <Button title={t('common.tryAgain')} onPress={() => void retry()} />
      </Actions>
    </View>
  );
}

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
