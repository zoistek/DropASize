import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { authErrorKey, useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { checkCode, checkPassword } from '@/lib/validate';
import { Actions, Button, ErrorText, Field, haptic, Screen, Section } from '@/ui';

export default function Verify() {
  const { t } = useTranslation();
  const { email = '', mode = 'signup' } = useLocalSearchParams<{ email?: string; mode?: 'signup' | 'recovery' }>();
  const { setResetting } = useAuth();
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [needPassword, setNeedPassword] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<void>) {
    setErr(null);
    setNote(null);
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      haptic.error();
      setErr(t(authErrorKey(e)));
    } finally {
      setBusy(false);
    }
  }

  const verify = () =>
    run(async () => {
      const bad = checkCode(code);
      if (bad) return setErr(t(bad));
      // Recovery signs the member in; keep the auth screens up until a new password is set.
      if (mode === 'recovery') setResetting(true);
      const { error } = await supabase.auth.verifyOtp({ email, token: code.trim(), type: mode === 'recovery' ? 'recovery' : 'email' });
      if (error) {
        setResetting(false);
        throw error;
      }
      haptic.success();
      if (mode === 'recovery') setNeedPassword(true);
    });

  const savePassword = () =>
    run(async () => {
      const bad = checkPassword(password);
      if (bad) return setErr(t(bad));
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      haptic.success();
      setResetting(false);
    });

  const resend = () =>
    run(async () => {
      const { error } =
        mode === 'recovery' ? await supabase.auth.resetPasswordForEmail(email) : await supabase.auth.resend({ type: 'signup', email });
      if (error) throw error;
      setNote(t('auth.codeResent'));
    });

  if (needPassword) {
    return (
      <Screen>
        <Section footer={t('auth.passwordHint')}>
          <Field
            label={t('auth.newPassword')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
            onSubmitEditing={savePassword}
          />
        </Section>
        <ErrorText>{err}</ErrorText>
        <Actions>
          <Button title={t('auth.savePassword')} onPress={savePassword} loading={busy} />
        </Actions>
      </Screen>
    );
  }

  return (
    <Screen>
      <Section footer={note ?? t(mode === 'signup' ? 'auth.codeSentSignup' : 'auth.codeSent', { email })}>
        <Field
          label={t('auth.code')}
          value={code}
          onChangeText={(v) => setCode(v.replace(/\D/g, ''))}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={10}
          onSubmitEditing={verify}
        />
      </Section>
      <ErrorText>{err}</ErrorText>
      <Actions>
        <Button title={t('common.continue')} onPress={verify} loading={busy} />
        <Button kind="plain" title={t('auth.resend')} onPress={resend} disabled={busy} />
      </Actions>
    </Screen>
  );
}
