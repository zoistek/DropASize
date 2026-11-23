import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useTranslation } from 'react-i18next';
import { Image, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PRIVACY_URL } from '@/lib/config';
import { Actions, Button, Txt, useColors } from '@/ui';
import { space } from '@/ui/theme';

export default function Welcome() {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xxxl, gap: space.m }}>
        <Image
          source={require('../../../assets/icon.png')}
          style={{ width: 96, height: 96, borderRadius: 22 }}
          accessibilityIgnoresInvertColors
          accessible={false}
        />
        <Txt variant="largeTitle" accessibilityRole="header">
          DropASize
        </Txt>
        <Txt variant="title3" color="secondary" style={{ textAlign: 'center' }}>
          {t('auth.tagline')}
        </Txt>
      </View>
      <Actions>
        <Button title={t('auth.getStarted')} onPress={() => router.push('/sign-up')} />
        <Button kind="plain" title={t('auth.haveAccount')} onPress={() => router.push('/sign-in')} />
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
