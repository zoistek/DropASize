import { Stack } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { track } from '@/lib/analytics';
import { useAuth } from '@/lib/auth';
import { PRIVACY_URL } from '@/lib/config';
import { CONSENTS, Draft, initialDraft, stepError, STEPS, toMetric } from '@/lib/onboarding';
import { ACTIVITY, calcPlan, DIETS, goalWeeks, minGoalKg, Sex, STYLES, weeksSpan } from '@/lib/plan';
import { localDay } from '@/lib/units';
import { hasKey, putKeys } from '@/lib/userData';
import { Actions, Button, Choice, ErrorText, Field, haptic, Row, Screen, Section, Txt, useColors } from '@/ui';
import { space } from '@/ui/theme';

export default function Onboarding() {
  const { t } = useTranslation();
  const c = useColors();
  const { session, markProfileDone } = useAuth();
  const [i, setI] = useState(0);
  // Apple / Google may already have given us a first name.
  const [d, setD] = useState<Draft>(() => {
    const meta = (session?.user.user_metadata ?? {}) as { given_name?: string; full_name?: string; name?: string };
    const first = meta.given_name || (meta.full_name || meta.name || '').split(' ')[0] || '';
    return { ...initialDraft, name: first.slice(0, 40) };
  });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const step = STEPS[i] ?? 'name';
  const set = (patch: Partial<Draft>) => {
    setErr(null);
    setD((x) => ({ ...x, ...patch }));
  };
  const m = toMetric(d);
  const plan = useMemo(
    () => (step === 'plan' ? calcPlan(m.age, m.heightCm, m.weightKg, m.goalKg, d.activity, d.style, d.sex || 'female') : null),
    [step, m.age, m.heightCm, m.weightKg, m.goalKg, d.activity, d.style, d.sex],
  );

  function next() {
    const bad = stepError(step, d);
    if (bad) {
      haptic.error();
      return setErr(t(bad, { min: minGoalKg(m.heightCm) }));
    }
    setErr(null);
    if (step === 'plan') return finish();
    setI(i + 1);
  }

  async function finish() {
    const uid = session?.user.id;
    if (!uid || !plan) return;
    setBusy(true);
    try {
      // Never overwrite a profile made on Android in the meantime.
      if (!(await hasKey(uid, 'profile'))) {
        const joined = localDay();
        const name = d.name.trim();
        const consent = { c1: d.c1, c2: d.c2, c3: d.c3, c4: d.c4, c5: d.c5 };
        // Same shapes and string fields as the Android onboarding, so both apps read them.
        await putKeys(uid, {
          account: { name, email: session?.user.email ?? '', joined },
          profile: {
            name,
            joined,
            paid: true,
            tier: 'blueprint',
            inviteUsed: '',
            sex: d.sex,
            age: String(m.age),
            height: String(m.heightCm),
            weight: String(m.weightKg),
            goal: String(m.goalKg),
            activity: d.activity,
            style: d.style,
            diet: d.diet,
            stores: [],
            cookPref: 'some',
            ...consent,
            event: null,
            consent: {
              v: '2026-11-13',
              at: new Date().toISOString(),
              privacyPolicy: d.c5,
              policyVersion: '2026-11-13',
              adult: d.c1,
              notAdvice: d.c2,
              healthData: d.c3,
              emails: d.c4,
            },
          },
          'daily-target': {
            calories: plan.calories,
            protein: plan.protein,
            carbs: plan.carbs,
            fat: plan.fat,
            diet: d.diet,
            style: d.style,
            stores: [],
            cookPref: 'some',
          },
        });
      }
      haptic.success();
      track('onboarding_completed');
      markProfileDone();
    } catch {
      haptic.error();
      setErr(t('errors.saveFailed'));
    } finally {
      setBusy(false);
    }
  }

  const unitToggle = (label: string, on: boolean, onPress: () => void) => (
    <Pressable
      key={label}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={{ paddingVertical: space.s, paddingHorizontal: space.l, borderRadius: 8, backgroundColor: on ? c.card : 'transparent' }}
    >
      <Txt variant="subhead" style={{ fontWeight: on ? '600' : '400' }}>
        {label}
      </Txt>
    </Pressable>
  );
  const segmented = (items: [string, boolean, () => void][]) => (
    <View style={{ flexDirection: 'row', alignSelf: 'center', backgroundColor: c.fill, borderRadius: 9, padding: 2, marginTop: space.l }}>
      {items.map(([l, on, f]) => unitToggle(l, on, f))}
    </View>
  );
  const numField = (label: string, value: string, key: keyof Draft) => (
    <Field label={label} value={value} onChangeText={(v) => set({ [key]: v } as Partial<Draft>)} keyboardType="decimal-pad" onSubmitEditing={next} />
  );

  let body: React.ReactNode = null;
  switch (step) {
    case 'name':
      body = (
        <Section>
          <Field label={t('onboarding.name')} value={d.name} onChangeText={(v) => set({ name: v })} autoComplete="given-name" textContentType="givenName" autoFocus onSubmitEditing={next} />
        </Section>
      );
      break;
    case 'sex':
      body = (
        <Choice
          options={[
            { value: 'female' as Sex, label: t('onboarding.female') },
            { value: 'male' as Sex, label: t('onboarding.male') },
          ]}
          value={d.sex}
          onChange={(v) => set({ sex: v })}
        />
      );
      break;
    case 'age':
      body = <Section>{numField(t('onboarding.ageLabel'), d.age, 'age')}</Section>;
      break;
    case 'height':
      body = (
        <>
          {segmented([
            [t('units.cm'), d.heightUnit === 'cm', () => set({ heightUnit: 'cm' })],
            [t('units.ftIn'), d.heightUnit === 'ft', () => set({ heightUnit: 'ft' })],
          ])}
          <Section>
            {d.heightUnit === 'cm' ? numField(t('units.cm'), d.heightCm, 'heightCm') : numField(t('units.ft'), d.ft, 'ft')}
            {d.heightUnit === 'ft' ? numField(t('units.in'), d.inch, 'inch') : null}
          </Section>
        </>
      );
      break;
    case 'weight':
      body = (
        <>
          {segmented([
            [t('units.kgShort'), d.weightUnit === 'kg', () => set({ weightUnit: 'kg' })],
            [t('units.lb'), d.weightUnit === 'lb', () => set({ weightUnit: 'lb' })],
          ])}
          <Section footer={t('onboarding.goalHint')}>
            {numField(t('onboarding.weightNow', { unit: d.weightUnit }), d.weight, 'weight')}
            {numField(t('onboarding.weightGoal', { unit: d.weightUnit }), d.goal, 'goal')}
          </Section>
        </>
      );
      break;
    case 'activity':
      body = (
        <Choice
          options={(Object.keys(ACTIVITY) as (keyof typeof ACTIVITY)[]).map((v) => ({
            value: v,
            label: t(`activity.${v}.title`),
            detail: t(`activity.${v}.desc`),
          }))}
          value={d.activity as keyof typeof ACTIVITY}
          onChange={(v) => set({ activity: v })}
        />
      );
      break;
    case 'style':
      body = (
        <Choice
          options={(Object.keys(STYLES) as (keyof typeof STYLES)[]).map((v) => ({ value: v, label: t(`style.${v}.title`), detail: t(`style.${v}.desc`) }))}
          value={d.style as keyof typeof STYLES}
          onChange={(v) => set({ style: v })}
        />
      );
      break;
    case 'diet':
      body = <Choice options={DIETS.map((v) => ({ value: v, label: t(`diet.${v}`) }))} value={d.diet as (typeof DIETS)[number]} onChange={(v) => set({ diet: v })} />;
      break;
    case 'consent':
      body = (
        <>
          <Section footer={t('onboarding.consentFooter')}>
            {CONSENTS.map((k) => (
              <Row key={k} label={t(`consent.${k}`)} checked={d[k]} onPress={() => set({ [k]: !d[k] } as Partial<Draft>)} />
            ))}
          </Section>
          <Actions>
            <Button kind="plain" title={t('me.privacy')} onPress={() => WebBrowser.openBrowserAsync(PRIVACY_URL)} />
          </Actions>
        </>
      );
      break;
    case 'plan': {
      const toLose = Math.max(0, Math.round((m.weightKg - m.goalKg) * 10) / 10);
      const g = goalWeeks(plan, toLose);
      const span = g ? weeksSpan(g.lo, g.hi) : null;
      body = plan ? (
        <>
          <Section title={t('plan.daily')} footer={t('plan.footer')}>
            <Row label={t('plan.calories')} value={t('units.kcal', { n: plan.calories })} />
            <Row label={t('plan.protein')} value={t('units.g', { n: plan.protein })} />
            <Row label={t('plan.carbs')} value={t('units.g', { n: plan.carbs })} />
            <Row label={t('plan.fat')} value={t('units.g', { n: plan.fat })} />
          </Section>
          {span ? (
            <Section title={t('plan.timeline')}>
              <Row
                label={t('plan.toLose', { kg: toLose })}
                value={span.lo === span.hi ? t(`plan.${span.unit}One`, { n: span.hi }) : t(`plan.${span.unit}`, { lo: span.lo, hi: span.hi })}
              />
            </Section>
          ) : null}
        </>
      ) : null;
      break;
    }
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerLargeTitle: true,
          title: t(`onboarding.${step}Title`),
          headerShadowVisible: false,
          headerTintColor: c.tint,
          headerStyle: { backgroundColor: c.bg },
          headerTitleStyle: { color: c.label },
          headerLeft:
            i > 0
              ? () => (
                  <Pressable onPress={() => (setErr(null), setI(i - 1))} accessibilityRole="button" hitSlop={12}>
                    <Txt style={{ color: c.tint }}>{t('common.back')}</Txt>
                  </Pressable>
                )
              : () => null,
          headerRight: () => (
            <Txt variant="subhead" color="secondary" accessibilityLabel={t('onboarding.progressA11y', { n: i + 1, total: STEPS.length })}>
              {i + 1}/{STEPS.length}
            </Txt>
          ),
        }}
      />
      <Screen>
        <Txt color="secondary" style={{ marginHorizontal: space.xl, marginTop: space.s }}>
          {t(`onboarding.${step}Sub`)}
        </Txt>
        {body}
        <ErrorText>{err}</ErrorText>
        <Actions>
          <Button title={step === 'plan' ? t('onboarding.start') : t('common.continue')} onPress={next} loading={busy} />
        </Actions>
      </Screen>
    </>
  );
}
