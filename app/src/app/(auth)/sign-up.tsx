import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { authErrorKey } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { checkEmail, checkPassword } from '@/lib/validate';
import { Actions, Button, ErrorText, Field, haptic, Screen, Section } from '@/ui';

export default function SignUp() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    const em = email.trim().toLowerCase();
    const bad = checkEmail(em) ?? checkPassword(password);
    if (bad) return setErr(t(bad));
    setErr(null);
    setBusy(true);
    const { data, error } = await supabase.auth
      .signUp({ email: em, password })
      .catch((e: unknown) => ({ data: { session: null }, error: e as { code?: string } }))
      .finally(() => setBusy(false));
    if (error) {
      haptic.error();
      return setErr(t(authErrorKey(error)));
    }
    if (data.session) return haptic.success();
    // New or already registered: the same next screen, so nobody can test which emails have accounts.
    router.push({ pathname: '/verify', params: { email: em, mode: 'signup' } });
  }

  return (
    <Screen>
      <Section footer={t('auth.passwordHint')}>
        <Field
          label={t('auth.email')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          textContentType="username"
          keyboardType="email-address"
        />
        <Field
          label={t('auth.password')}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          onSubmitEditing={submit}
        />
      </Section>
      <ErrorText>{err}</ErrorText>
      <Actions>
        <Button title={t('auth.createAccount')} onPress={submit} loading={busy} />
      </Actions>
    </Screen>
  );
}
