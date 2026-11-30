import type { PurchasesPackage } from 'react-native-purchases';
import { router, Stack } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';
import { track } from '@/lib/analytics';
import { usePaywallEnabled } from '@/lib/appConfig';
import { useAuth } from '@/lib/auth';
import { PRIVACY_URL, TERMS_URL } from '@/lib/config';
import { buy, monthlyOffer, restore, waitForServerPremium } from '@/lib/purchases';
import { Actions, Button, EmptyState, ErrorText, haptic, Row, Screen, Section, Txt } from '@/ui';
import { space } from '@/ui/theme';

// Built and ready, but dormant: it only opens when the server flag paywall_enabled_ios is true
// and the App Store product exists. No price is ever hard-coded; it comes from the store.
export default function Paywall() {
  const { t } = useTranslation();
  const uid = useAuth().session?.user.id ?? '';
  const enabled = usePaywallEnabled();
  const [offer, setOffer] = useState<{ pkg: PurchasesPackage; price: string } | null | undefined>(undefined);
  const [busy, setBusy] = useState<null | 'buy' | 'restore'>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    track('paywall_viewed');
    monthlyOffer(uid).then(setOffer, () => setOffer(null));
  }, [enabled, uid]);

  async function done(active: boolean, restoring: boolean) {
    if (!active) {
      if (restoring) Alert.alert(t('paywall.nothingToRestore'));
      return;
    }
    await waitForServerPremium();
    haptic.success();
    Alert.alert(t('paywall.welcome'));
    router.back();
  }

  async function act(kind: 'buy' | 'restore') {
    setErr(null);
    setBusy(kind);
    try {
      if (kind === 'buy') {
        if (!offer) return;
        track('purchase_started');
        const ok = await buy(uid, offer.pkg);
        if (ok) track('purchase_completed');
        await done(ok, false);
      } else {
        const ok = await restore(uid);
        if (ok) track('purchase_restored');
        await done(ok, true);
      }
    } catch {
      haptic.error();
      setErr(t('paywall.failed'));
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: t('paywall.title'), presentation: 'modal' }} />
      <Screen>
        {!enabled || offer === null ? (
          <>
            <EmptyState title={t('paywall.title')} message={t('paywall.unavailable')} />
            {enabled ? (
              // Prices didn't load, but an existing subscriber can still restore.
              <Actions>
                <Button kind="plain" title={t('paywall.restore')} onPress={() => act('restore')} loading={busy === 'restore'} disabled={!!busy} />
              </Actions>
            ) : null}
          </>
        ) : (
          <>
            <Txt color="secondary" style={{ marginHorizontal: space.xl, marginTop: space.l }}>
              {t('paywall.intro')}
            </Txt>
            <Section>
              <Row label={t('paywall.b1')} />
              <Row label={t('paywall.b2')} />
              <Row label={t('paywall.b3')} />
            </Section>
            <ErrorText>{err}</ErrorText>
            <Actions>
              <Button
                title={offer ? t('paywall.subscribe', { price: offer.price }) : t('paywall.loading')}
                onPress={() => act('buy')}
                loading={busy === 'buy'}
                disabled={!offer || !!busy}
              />
              <Button kind="plain" title={t('paywall.restore')} onPress={() => act('restore')} loading={busy === 'restore'} disabled={!!busy} />
            </Actions>
            <Txt variant="footnote" color="secondary" style={{ marginHorizontal: space.xl, marginTop: space.l }}>
              {t('paywall.terms', { price: offer?.price ?? '' })}
            </Txt>
            <Section>
              <Row label={t('paywall.termsLink')} chevron onPress={() => WebBrowser.openBrowserAsync(TERMS_URL)} />
              <Row label={t('me.privacy')} chevron onPress={() => WebBrowser.openBrowserAsync(PRIVACY_URL)} />
            </Section>
          </>
        )}
      </Screen>
    </>
  );
}
