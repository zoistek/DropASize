import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { track } from '@/lib/analytics';
import { authErrorKey } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { checkEmail, checkPassword } from '@/lib/validate';
import { Actions, Button, ErrorText, Field, haptic, Screen, Section } from '@/ui';

export default function SignIn() {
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
    const { error } = await supabase.auth
      .signInWithPassword({ email: em, password })
      .catch((e: unknown) => ({ error: e as { code?: string } })) // e.g. the phone couldn't store the login
      .finally(() => setBusy(false));
    if (!error) return (haptic.success(), track('sign_in_completed', { method: 'email' })); // the root layout moves on once the session exists
    haptic.error();
    if (error.code === 'email_not_confirmed') {
      // Same as Android: confirm the email with a code before the first login.
      const r = await supabase.auth.resend({ type: 'signup', email: em }).catch((e: unknown) => ({ error: e }));
      // Still open the code screen (a code sent earlier works too), but say why no new one may arrive.
      return router.push({ pathname: '/verify', params: { email: em, mode: 'signup', resend: r.error ? 'failed' : '' } });
    }
    setErr(t(authErrorKey(error)));
  }

  return (
    <Screen>
      <Section>
        <Field
          label={t('auth.email')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          textContentType="username"
          keyboardType="email-address"
          returnKeyType="next"
        />
        <Field
          label={t('auth.password')}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
      </Section>
      <ErrorText>{err}</ErrorText>
      <Actions>
        <Button title={t('auth.logIn')} onPress={submit} loading={busy} />
        <Button kind="plain" title={t('auth.forgot')} onPress={() => router.push({ pathname: '/reset', params: { email } })} />
      </Actions>
    </Screen>
  );
}
