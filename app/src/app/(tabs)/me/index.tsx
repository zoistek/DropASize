import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';
import { deleteAccount } from '@/lib/account';
import { usePaywallEnabled } from '@/lib/appConfig';
import { useAuth } from '@/lib/auth';
import { can } from '@/lib/capabilities';
import { PRIVACY_URL, TERMS_URL } from '@/lib/config';
import { connectHealth, healthAvailable } from '@/lib/health';
import { loadPrefs, Prefs, savePrefs } from '@/lib/prefs';
import { cancelAllReminders } from '@/lib/reminders';
import { supabase } from '@/lib/supabase';
import { useKey } from '@/lib/useKey';
import { haptic, Row, Screen, Section, SwitchRow } from '@/ui';

export default function Me() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const profile = useKey<{ name?: string }>('profile');
  const paywall = usePaywallEnabled();
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [deleting, setDeleting] = useState(false);
  useFocusEffect(useCallback(() => void loadPrefs().then(setPrefs), []));

  const signOut = () =>
    Alert.alert(t('me.signOutConfirm'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('me.signOut'), style: 'destructive', onPress: () => void cancelAllReminders().finally(() => supabase.auth.signOut()) },
    ]);

  async function toggleHealth(on: boolean) {
    if (!prefs) return;
    // iOS never tells an app whether reading was allowed; we only know the sheet was answered.
    if (on && !(await connectHealth().catch(() => false))) return Alert.alert(t('health.unavailable'));
    const next = { ...prefs, health: on };
    setPrefs(next);
    await savePrefs(next);
    if (on) Alert.alert(t('health.connected'), t('health.connectedBody'));
  }

  const confirmDelete = () =>
    Alert.alert(t('me.deleteTitle'), `${t('me.deleteBody')}${paywall ? `\n\n${t('me.deleteSubscription')}` : ''}`, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('me.deleteConfirm'),
        style: 'destructive',
        onPress: async () => {
          setDeleting(true);
          try {
            await deleteAccount();
            haptic.success(); // the root layout returns to the welcome screen
          } catch {
            haptic.error();
            setDeleting(false);
            Alert.alert(t('me.deleteFailed'));
          }
        },
      },
    ]);

  return (
    <Screen>
      <Section title={t('me.account')}>
        <Row label={t('onboarding.name')} value={profile.data?.name ?? '–'} />
        <Row label={t('auth.email')} value={session?.user.email ?? ''} />
      </Section>
      {paywall ? (
        <Section>
          <Row label={t('paywall.title')} chevron onPress={() => router.push('/paywall')} />
        </Section>
      ) : null}
      {can('push') || healthAvailable() ? (
        <Section title={t('me.settings')} footer={healthAvailable() ? t('health.footer') : undefined}>
          {can('push') ? <Row label={t('reminders.title')} chevron onPress={() => router.push('/me/reminders')} /> : null}
          {healthAvailable() && prefs ? <SwitchRow label={t('health.title')} detail={t('health.detail')} value={prefs.health} onChange={toggleHealth} /> : null}
        </Section>
      ) : null}
      <Section title={t('me.about')}>
        <Row label={t('me.privacy')} chevron onPress={() => WebBrowser.openBrowserAsync(PRIVACY_URL)} />
        <Row label={t('paywall.termsLink')} chevron onPress={() => WebBrowser.openBrowserAsync(TERMS_URL)} />
        <Row label={t('me.disclaimer')} chevron onPress={() => Alert.alert(t('me.disclaimer'), t('me.disclaimerBody'))} />
        <Row label={t('me.version')} value={Constants.expoConfig?.version ?? ''} />
      </Section>
      <Section>
        <Row label={t('me.signOut')} onPress={signOut} />
      </Section>
      <Section footer={t('me.deleteFooter')}>
        <Row label={deleting ? t('me.deleting') : t('me.deleteTitle')} destructive onPress={deleting ? undefined : confirmDelete} />
      </Section>
    </Screen>
  );
}
