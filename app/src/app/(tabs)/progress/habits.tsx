import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, View } from 'react-native';
import { track } from '@/lib/analytics';
import { useAuth } from '@/lib/auth';
import { HABITS, habitDays, HabitDay, HabitHistory, WATER_GOAL } from '@/lib/tracking';
import { localDay, niceDate } from '@/lib/units';
import { Op, save } from '@/lib/outbox';
import { getKey } from '@/lib/userData';
import { Actions, Button, ErrorText, haptic, Row, Screen, Section, Txt, useColors } from '@/ui';
import { confirm, sheet } from '@/ui/extra';
import { space } from '@/ui/theme';

let lastWrite = 0; // only the newest save may replace what's on screen

const litres = (glasses: number) => (glasses * 0.25).toFixed(2).replace(/\.?0+$/, '');

export default function Habits() {
  const { t, i18n } = useTranslation();
  const c = useColors();
  const uid = useAuth().session?.user.id ?? '';
  const today = localDay();
  const [hist, setHist] = useState<HabitHistory | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  const ready = hist !== undefined; // nothing can be changed until the stored history is known

  const load = useCallback(() => {
    setFailed(false);
    getKey<HabitHistory>(uid, 'habits-history').then(
      (v) => setHist(v && typeof v === 'object' ? v : {}),
      () => setFailed(true),
    );
  }, [uid]);
  useFocusEffect(load);

  // Through the offline queue; each change is applied to the latest data, so Android edits to other days survive.
  const write = (o: Op) => {
    const n = ++lastWrite;
    return save<HabitHistory>(uid, o).then(
      ({ value }) => {
        if (n === lastWrite) setHist(value && typeof value === 'object' ? value : {});
        if (o.op === 'deleteField') track('habit_deleted');
        if (o.op === 'set') track('habits_cleared');
      },
      () => (haptic.error(), Alert.alert(t('errors.saveFailedShort')), load()),
    );
  };

  const setToday = (patch: HabitDay) => {
    if (!ready) return;
    haptic.tap();
    setHist((h) => ({ ...(h ?? {}), [today]: { ...(h?.[today] ?? {}), ...patch } })); // optimistic
    write({ key: 'habits-history', op: 'mergeField', field: today, patch: patch as Record<string, unknown> });
  };

  const day = hist?.[today] ?? {};
  const water = Math.min(WATER_GOAL, Number(day.water) || 0);
  const rows = habitDays(hist ?? null);

  const del = (d: string) =>
    sheet(niceDate(d, d, i18n.language), [{ label: t('food.delete'), destructive: true, onPress: () => write({ key: 'habits-history', op: 'deleteField', field: d }) }], t('common.cancel'));

  const stepBtn = (label: string, a11y: string, onPress: () => void, disabled: boolean) => (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={a11y} hitSlop={8}
      style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.fill, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : 1 }}>
      <Txt variant="title3" style={{ color: c.tint }}>{label}</Txt>
    </Pressable>
  );

  if (failed)
    return (
      <Screen>
        <ErrorText>{t('errors.network')}</ErrorText>
        <Actions>
          <Button kind="plain" title={t('common.tryAgain')} onPress={load} />
        </Actions>
      </Screen>
    );

  return (
    <Screen>
      <Section title={t('track.water')} footer={t('track.waterHint')}>
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: space.l, gap: space.l }}
          accessible accessibilityRole="adjustable" accessibilityLabel={t('track.waterA11y', { n: water, goal: WATER_GOAL })}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => setToday({ water: Math.max(0, Math.min(WATER_GOAL, water + (e.nativeEvent.actionName === 'increment' ? 1 : -1))) })}>
          {stepBtn('−', t('track.waterLess'), () => setToday({ water: water - 1 }), !ready || water <= 0)}
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Txt variant="title2">{t('track.glasses', { n: water, goal: WATER_GOAL })}</Txt>
            <Txt color="secondary">{t('track.litres', { l: litres(water) })}</Txt>
          </View>
          {stepBtn('+', t('track.waterMore'), () => setToday({ water: water + 1 }), !ready || water >= WATER_GOAL)}
        </View>
      </Section>
      <Section title={t('track.todayHabits')}>
        {HABITS.map((h) => (
          <Row key={h} label={t(`habit.${h}`)} checked={!!day[h]} onPress={() => setToday({ [h]: !day[h] })} />
        ))}
      </Section>
      <Section title={t('track.history')} footer={rows.length ? undefined : t('track.historyEmpty')}>
        {rows.map(({ day: d, v }) => (
          <Row
            key={d}
            label={niceDate(d, d, i18n.language)}
            detail={[
              t('track.glasses', { n: Number(v.water) || 0, goal: WATER_GOAL }),
              ...HABITS.filter((h) => v[h]).map((h) => t(`habit.${h}Short`)),
            ].join(' · ')}
            hint={t('a11y.deleteHint')}
            onPress={() => del(d)}
          />
        ))}
      </Section>
      {rows.length ? (
        <Actions>
          <Button kind="plain" title={t('track.clearAll')} onPress={() => confirm(t('track.clearHabits'), t('track.clearAll'), t('common.cancel'), () => write({ key: 'habits-history', op: 'set', value: {} }))} />
        </Actions>
      ) : null}
    </Screen>
  );
}
