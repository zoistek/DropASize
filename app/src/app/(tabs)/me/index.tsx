import Constants from 'expo-constants';
import { router } from 'expo-router';
import { usePaywallEnabled } from '@/lib/appConfig';
import * as WebBrowser from 'expo-web-browser';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';
import { useAuth } from '@/lib/auth';
import { PRIVACY_URL } from '@/lib/config';
import { supabase } from '@/lib/supabase';
import { useKey } from '@/lib/useKey';
import { Row, Screen, Section } from '@/ui';

export default function Me() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const profile = useKey<{ name?: string }>('profile');
  const paywall = usePaywallEnabled();

  const signOut = () =>
    Alert.alert(t('me.signOutConfirm'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('me.signOut'), style: 'destructive', onPress: () => void supabase.auth.signOut() },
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
      <Section title={t('me.about')}>
        <Row label={t('me.privacy')} chevron onPress={() => WebBrowser.openBrowserAsync(PRIVACY_URL)} />
        <Row label={t('me.disclaimer')} chevron onPress={() => Alert.alert(t('me.disclaimer'), t('me.disclaimerBody'))} />
        <Row label={t('me.version')} value={Constants.expoConfig?.version ?? ''} />
      </Section>
      <Section>
        <Row label={t('me.signOut')} destructive onPress={signOut} />
      </Section>
    </Screen>
  );
}
