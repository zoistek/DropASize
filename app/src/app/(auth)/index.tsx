import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { track } from '@/lib/analytics';
import { authErrorKey } from '@/lib/auth';
import { can } from '@/lib/capabilities';
import { PRIVACY_URL } from '@/lib/config';
import { signInWithApple, signInWithGoogle } from '@/lib/socialAuth';
import { Actions, Button, ErrorText, haptic, Txt, useColors } from '@/ui';
import { space } from '@/ui/theme';

export default function Welcome() {
  const { t } = useTranslation();
  const c = useColors();
  const scheme = useColorScheme();
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState<null | 'apple' | 'google'>(null);

  // Success needs no navigation: the root layout moves on as soon as the session exists.
  async function social(kind: 'apple' | 'google') {
    setErr(null);
    setBusy(kind);
    track('sign_in_started', { method: kind });
    try {
      if (await (kind === 'apple' ? signInWithApple() : signInWithGoogle())) (haptic.success(), track('sign_in_completed', { method: kind }));
    } catch (e) {
      haptic.error();
      setErr(t(authErrorKey(e)));
    } finally {
      setBusy(null);
    }
  }

  const AppleButton = can('appleSignIn')
    ? (require('expo-apple-authentication') as typeof import('expo-apple-authentication'))
    : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xxxl, gap: space.m }}>
        <Image source={require('../../../assets/icon.png')} style={{ width: 96, height: 96, borderRadius: 22 }} accessibilityIgnoresInvertColors accessible={false} />
        <Txt variant="largeTitle" accessibilityRole="header">
          DropASize
        </Txt>
        <Txt variant="title3" color="secondary" style={{ textAlign: 'center' }}>
          {t('auth.tagline')}
        </Txt>
      </View>
      <ErrorText>{err}</ErrorText>
      <Actions>
        {AppleButton ? (
          <AppleButton.AppleAuthenticationButton
            buttonType={AppleButton.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={scheme === 'dark' ? AppleButton.AppleAuthenticationButtonStyle.WHITE : AppleButton.AppleAuthenticationButtonStyle.BLACK}
            cornerRadius={12}
            style={{ height: 50 }}
            onPress={() => !busy && social('apple')}
          />
        ) : null}
        {can('googleSignIn') ? <Button kind="plain" title={t('auth.google')} onPress={() => social('google')} loading={busy === 'google'} disabled={!!busy} /> : null}
        <Button title={t('auth.getStarted')} onPress={() => router.push('/sign-up')} disabled={!!busy} />
        <Button kind="plain" title={t('auth.haveAccount')} onPress={() => router.push('/sign-in')} disabled={!!busy} />
      </Actions>
      <Txt
        variant="footnote"
        color="secondary"
        style={{ textAlign: 'center', marginHorizontal: space.xxl, marginVertical: space.l }}
        accessibilityRole="link"
        onPress={() => WebBrowser.openBrowserAsync(PRIVACY_URL)}
      >
        {t('auth.legal')}
      </Txt>
    </SafeAreaView>
  );
}
