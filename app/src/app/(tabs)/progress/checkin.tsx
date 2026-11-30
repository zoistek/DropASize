import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { latestWeightKg, saveWeightKg } from '@/lib/health';
import { loadPrefs } from '@/lib/prefs';
import { useTranslation } from 'react-i18next';
import { track } from '@/lib/analytics';
import { useAuth } from '@/lib/auth';
import { markActive } from '@/lib/foodLog';
import { Op, save } from '@/lib/outbox';
import { CheckIn, CheckInForm, CI_DEFAULTS, CI_OPTIONS, editCheckIn, newCheckIn } from '@/lib/tracking';
import { localDay, num } from '@/lib/units';
import { checkWeight } from '@/lib/validate';
import { Actions, Button, Choice, ErrorText, Field, haptic, Screen, Section } from '@/ui';
import { confirm } from '@/ui/extra';

// New check-in, or view / edit / delete an existing one (passed in as `entry`).
export default function CheckInScreen() {
  const { t } = useTranslation();
  const uid = useAuth().session?.user.id ?? '';
  const params = useLocalSearchParams<{ entry?: string }>();
  const orig = useMemo<CheckIn | null>(() => {
    try {
      return params.entry ? (JSON.parse(params.entry) as CheckIn) : null;
    } catch {
      return null;
    }
  }, [params.entry]);
  const [f, setF] = useState<CheckInForm>(() => ({
    weight: orig ? String(orig.weight) : '',
    week: orig?.week ?? CI_DEFAULTS.week,
    energy: orig?.energy ?? CI_DEFAULTS.energy,
    sleep: orig?.sleep ?? CI_DEFAULTS.sleep,
    cravings: orig?.cravings ?? CI_DEFAULTS.cravings,
    win: orig?.win ?? '',
    struggle: orig?.struggle ?? '',
    reflection: orig?.reflection ?? '',
    nextFocus: orig?.nextFocus ?? '',
  }));
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [health, setHealth] = useState(false);
  const set = (p: Partial<CheckInForm>) => (setErr(null), setF((x) => ({ ...x, ...p })));

  // With Apple Health on: a new check-in starts from the latest weight in Health, and the saved weight goes back to it.
  useEffect(() => {
    loadPrefs().then(async (p) => {
      setHealth(p.health);
      if (!p.health || orig) return;
      const kg = await latestWeightKg().catch(() => null);
      if (kg) setF((x) => (x.weight ? x : { ...x, weight: String(kg) }));
    });
  }, [orig]);

  // Goes through the offline queue: with no signal the check-in is kept and sent later.
  // kg: the weight being saved (sent to Apple Health only after the save succeeds).
  async function write(o: Op, kg?: number) {
    setBusy(true);
    try {
      await save(uid, o);
      // Apple Health only gets the weight once the check-in is really saved (no duplicates on retry).
      if (kg !== undefined && health && (!orig || orig.weight !== kg)) saveWeightKg(kg).catch(() => {});
      haptic.success();
      track(o.op === 'append' ? 'checkin_saved' : o.op === 'replace' && o.next === null ? 'checkin_deleted' : 'checkin_edited');
      router.back();
      return true;
    } catch (e) {
      haptic.error();
      setErr(t((e as Error)?.message === 'changed_elsewhere' ? 'errors.changedElsewhere' : 'errors.saveFailedShort'));
      setBusy(false);
      return false;
    }
  }

  function submit() {
    const kg = num(f.weight);
    if (checkWeight(kg)) return (haptic.error(), setErr(t('errors.weight')));
    if (orig) return write({ key: 'checkins', op: 'replace', orig, next: editCheckIn(orig, f, kg) }, kg);
    write({ key: 'checkins', op: 'append', items: [newCheckIn(f, kg)] }, kg).then((ok) => {
      if (ok) markActive(uid, localDay()).catch(() => {});
    });
  }

  const del = () => orig && confirm(t('track.deleteCheckin'), t('food.delete'), t('common.cancel'), () => write({ key: 'checkins', op: 'replace', orig, next: null }));

  // Stored values stay Android's English strings; labels are translated by position.
  const pick = (k: keyof typeof CI_OPTIONS, title: string) => (
    <Choice title={title} options={(CI_OPTIONS[k] as readonly string[]).map((v, i) => ({ value: v, label: t(`ci.${k}.${i}`) }))} value={f[k]} onChange={(v) => set({ [k]: v })} />
  );

  return (
    <Screen>
      <Section footer={t('track.weightKgHint')}>
        <Field label={t('track.weightKg')} value={f.weight} onChangeText={(v) => set({ weight: v })} keyboardType="decimal-pad" />
      </Section>
      {pick('week', t('track.week'))}
      {pick('energy', t('track.energy'))}
      {pick('sleep', t('track.sleep'))}
      {pick('cravings', t('track.cravings'))}
      <Section title={t('track.notes')}>
        <Field label={t('track.win')} value={f.win} onChangeText={(v) => set({ win: v })} maxLength={300} />
        <Field label={t('track.struggle')} value={f.struggle} onChangeText={(v) => set({ struggle: v })} multiline maxLength={1000} />
        <Field label={t('track.reflection')} value={f.reflection} onChangeText={(v) => set({ reflection: v })} multiline maxLength={1000} />
        <Field label={t('track.nextFocus')} value={f.nextFocus} onChangeText={(v) => set({ nextFocus: v })} maxLength={300} />
      </Section>
      <ErrorText>{err}</ErrorText>
      <Actions>
        <Button title={t('track.save')} onPress={submit} loading={busy} />
        {orig ? <Button kind="plain" title={t('track.deleteCheckin')} onPress={del} disabled={busy} /> : null}
      </Actions>
    </Screen>
  );
}
