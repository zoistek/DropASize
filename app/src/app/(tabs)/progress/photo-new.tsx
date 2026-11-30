import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Platform, Pressable, View } from 'react-native';
import { track } from '@/lib/analytics';
import { useAuth } from '@/lib/auth';
import { markActive } from '@/lib/foodLog';
import { pickProgressPhoto } from '@/lib/photo';
import { save } from '@/lib/outbox';
import { BodyPart, BODY_PARTS, CheckIn, currentWeight, measureCheck, PhotoSet, photoDate, Pose, POSES } from '@/lib/tracking';
import { localDay, niceDate } from '@/lib/units';
import { getKey } from '@/lib/userData';
import { Actions, Button, ErrorText, Field, haptic, Row, Screen, Section, Txt, useColors } from '@/ui';
import { Segmented, sheet } from '@/ui/extra';
import { radius, space } from '@/ui/theme';

export default function NewPhotoSet() {
  const { t, i18n } = useTranslation();
  const c = useColors();
  const uid = useAuth().session?.user.id ?? '';
  const today = localDay();
  const [date, setDate] = useState(today);
  const [poses, setPoses] = useState<Partial<Record<Pose, string>>>({});
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const [m, setM] = useState<Partial<Record<BodyPart, string>>>({});
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const asDate = (d: string) => new Date(`${d}T12:00:00`);
  const pickDate = (d?: Date) => d && setDate(localDay(d));

  const choose = (p: Pose) =>
    sheet(t(`pose.${p}`), [
      { label: t('food.takePhoto'), onPress: () => add(p, 'camera') },
      { label: t('food.choosePhoto'), onPress: () => add(p, 'library') },
      ...(poses[p] ? [{ label: t('track.removePhoto'), destructive: true, onPress: () => setPoses(({ [p]: _, ...rest }) => rest) }] : []),
    ], t('common.cancel'));

  async function add(p: Pose, source: 'camera' | 'library') {
    setErr(null);
    try {
      const uri = await pickProgressPhoto(source);
      if (uri) setPoses((x) => ({ ...x, [p]: uri }));
    } catch (e) {
      setErr(t((e as Error).message === 'denied' ? 'food.photoDenied' : 'food.photoFailed'));
    }
  }

  // Switching units converts what's typed, as Android does.
  function switchUnit(u: 'cm' | 'in') {
    if (u === unit) return;
    const k = u === 'in' ? 1 / 2.54 : 2.54;
    setM((cur) => Object.fromEntries(Object.entries(cur).map(([key, v]) => {
      const n = Number(String(v).replace(',', '.'));
      return [key, !v || !isFinite(n) ? v : String(Math.round(n * k * 10) / 10)];
    })));
    setUnit(u);
  }

  async function submit() {
    const d = photoDate(date, today);
    if ('error' in d) return setErr(t(d.error.key));
    const mc = measureCheck(m, unit);
    if ('error' in mc) return setErr(t(mc.error.key, { ...mc.error.params, part: t(`body.${mc.error.params?.part}`) }));
    if (!Object.keys(poses).length && !Object.keys(mc.cm).length) return setErr(t('track.needSomething'));
    setBusy(true);
    try {
      const [checkins, profile] = await Promise.all([getKey<CheckIn[]>(uid, 'checkins'), getKey<{ weight?: string }>(uid, 'profile')]);
      const set: PhotoSet = { id: Date.now(), date: d.date, poses, m: mc.cm, weight: currentWeight(checkins, profile?.weight) };
      await save(uid, { key: 'progress-photos', op: 'addPhotoSet', set });
      markActive(uid, today).catch(() => {});
      haptic.success();
      if (Object.keys(poses).length) track('photo_added');
      if (Object.keys(mc.cm).length) track('measurement_saved', { unit });
      router.back();
    } catch {
      haptic.error();
      setErr(t('errors.saveFailedShort'));
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Section footer={t('track.photoTips')}>
        {Platform.OS === 'ios' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.l, paddingVertical: space.s }}>
            <Txt>{t('track.date')}</Txt>
            <DateTimePicker value={asDate(date)} mode="date" display="compact" maximumDate={asDate(today)} minimumDate={asDate('2000-01-01')} onChange={(_e, d) => pickDate(d)} accentColor={c.tint} />
          </View>
        ) : (
          <Row label={t('track.date')} value={niceDate(date, date, i18n.language)} chevron
            onPress={() => DateTimePickerAndroid.open({ value: asDate(date), mode: 'date', maximumDate: asDate(today), minimumDate: asDate('2000-01-01'), onChange: (_e, d) => pickDate(d) })} />
        )}
      </Section>
      <View style={{ flexDirection: 'row', gap: space.s, marginHorizontal: space.l, marginTop: space.xxl }}>
        {POSES.map((p) => (
          <Pressable key={p} onPress={() => choose(p)} accessibilityRole="button" accessibilityLabel={`${t(`pose.${p}`)}, ${poses[p] ? t('track.photoAdded') : t('track.addPhoto')}`}
            style={{ flex: 1, aspectRatio: 3 / 4, borderRadius: radius.card, overflow: 'hidden', backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}>
            {poses[p] ? <Image source={{ uri: poses[p] }} style={{ width: '100%', height: '100%' }} /> : <Txt style={{ color: c.tint }}>+ {t(`pose.${p}`)}</Txt>}
          </Pressable>
        ))}
      </View>
      <Segmented items={[{ value: 'cm', label: 'cm' }, { value: 'in', label: t('track.inches') }]} value={unit} onChange={switchUnit} />
      <Section title={t('track.measurements')} footer={t('track.measureTips')}>
        {BODY_PARTS.map((b) => (
          <Field key={b} label={`${t(`body.${b}`)} (${unit})`} value={m[b] ?? ''} onChangeText={(v) => (setErr(null), setM((x) => ({ ...x, [b]: v })))} keyboardType="decimal-pad" />
        ))}
      </Section>
      <ErrorText>{err}</ErrorText>
      <Actions>
        <Button title={t('track.save')} onPress={submit} loading={busy} />
      </Actions>
    </Screen>
  );
}
