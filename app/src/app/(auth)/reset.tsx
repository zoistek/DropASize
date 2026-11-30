import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { authErrorKey } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { checkEmail } from '@/lib/validate';
import { Actions, Button, ErrorText, Field, haptic, Screen, Section } from '@/ui';

export default function Reset() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    const em = email.trim().toLowerCase();
    const bad = checkEmail(em);
    if (bad) return setErr(t(bad));
    setErr(null);
    setBusy(true);
    // The reset email carries a one-time code, never a link (same template as Android).
    const { error } = await supabase.auth.resetPasswordForEmail(em);
    setBusy(false);
    if (error) {
      haptic.error();
      return setErr(t(authErrorKey(error)));
    }
    router.push({ pathname: '/verify', params: { email: em, mode: 'recovery' } });
  }

  return (
    <Screen>
      <Section footer={t('auth.resetHint')}>
        <Field
          label={t('auth.email')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          textContentType="username"
          keyboardType="email-address"
          onSubmitEditing={submit}
        />
      </Section>
      <ErrorText>{err}</ErrorText>
      <Actions>
        <Button title={t('auth.sendCode')} onPress={submit} loading={busy} />
      </Actions>
    </Screen>
  );
}
