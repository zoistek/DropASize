import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { FoodItem, foodLogKey, totals } from '@/lib/food';
import { stepsToday, workoutsToday } from '@/lib/health';
import { loadPrefs } from '@/lib/prefs';
import { streak } from '@/lib/tracking';
import { localDay } from '@/lib/units';
import { updateKey } from '@/lib/userData';
import { useKey } from '@/lib/useKey';
import { usePending } from '@/lib/usePending';
import { updateWidget } from '@/lib/widget';
import { Actions, Button, ErrorText, Row, Screen, Section, Txt } from '@/ui';
import { space } from '@/ui/theme';

interface Target {
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

export default function Today() {
  const { t, i18n } = useTranslation();
  const uid = useAuth().session?.user.id ?? '';
  const day = localDay();
  const target = useKey<Target>('daily-target');
  const profile = useKey<{ name?: string }>('profile');
  const log = useKey<FoodItem[]>(foodLogKey(day));
  const active = useKey<Record<string, boolean>>('active-days');
  const [move, setMove] = useState<{ steps: number; count: number; minutes: number } | null>(null);
  const unsent = usePending();

  // Apple Health (if switched on): today's steps and workouts. Steps are shared with Android through
  // steps-log, keeping the higher number so neither phone's count is lost.
  const loadHealth = useCallback(async () => {
    if (!(await loadPrefs()).health) return setMove(null);
    try {
      const [steps, w] = await Promise.all([stepsToday(), workoutsToday()]);
      setMove({ steps, ...w });
      if (steps > 0) await updateKey<Record<string, number>>(uid, 'steps-log', (cur) => ({ ...(cur ?? {}), [day]: Math.max(Number(cur?.[day]) || 0, steps) }));
    } catch {
      setMove(null);
    }
  }, [uid, day]);

  useFocusEffect(useCallback(() => (log.reload(), active.reload(), void loadHealth()), [log.reload, active.reload, loadHealth]));

  const date = new Date().toLocaleDateString(i18n.language, { weekday: 'long', day: 'numeric', month: 'long' });
  const logReady = log.data !== undefined; // undefined = not loaded (or failed): never shown as "nothing eaten"
  const eaten = totals(Array.isArray(log.data) ? log.data : []);
  const goal = target.data;
  const left = (goal?.calories ?? 0) - eaten.kcal;
  const days = streak(active.data ?? null);
  const pair = (a: number, b: number | undefined, unit: 'kcal' | 'g') => (b ? t('today.ofGoal', { a, b, unit }) : '–');

  useEffect(() => {
    if (goal?.calories && logReady) updateWidget({ kcalLeft: left, steps: move?.steps ?? 0, streak: days });
  }, [goal?.calories, logReady, left, move?.steps, days]);

  return (
    <Screen>
      <Txt color="secondary" style={{ marginHorizontal: space.xl }}>
        {profile.data?.name ? t('today.hello', { name: profile.data.name, date }) : date}
      </Txt>
      {unsent ? (
        <Txt variant="footnote" color="secondary" accessibilityLiveRegion="polite" style={{ marginHorizontal: space.xl, marginTop: space.xs }}>
          {t('today.unsent', { count: unsent })}
        </Txt>
      ) : null}
      {target.failed || log.failed ? (
        <>
          <ErrorText>{t('errors.network')}</ErrorText>
          <Actions>
            <Button kind="plain" title={t('common.tryAgain')} onPress={() => (target.reload(), log.reload())} />
          </Actions>
        </>
      ) : (
        <>
          <Section title={t('today.calories')}>
            <Row label={t('food.eaten')} value={logReady ? pair(eaten.kcal, goal?.calories, 'kcal') : '…'} />
            {goal?.calories && logReady ? <Row label={left >= 0 ? t('food.left') : t('food.over')} value={t('units.kcal', { n: Math.abs(left) })} /> : null}
          </Section>
          <Section title={t('today.macros')}>
            <Row label={t('plan.protein')} value={pair(eaten.p, goal?.protein, 'g')} />
            <Row label={t('plan.carbs')} value={pair(eaten.c, goal?.carbs, 'g')} />
            <Row label={t('plan.fat')} value={pair(eaten.f, goal?.fat, 'g')} />
          </Section>
          <Section title={t('today.move')} footer={move ? t('health.source') : undefined}>
            {move ? <Row label={t('today.steps')} value={move.steps.toLocaleString(i18n.language)} /> : null}
            {move ? <Row label={t('today.workouts')} value={move.count ? t('today.workoutLine', { count: move.count, minutes: move.minutes }) : '–'} /> : null}
            <Row label={t('track.streak')} value={t('track.days', { count: days })} />
          </Section>
          <Actions>
            <Button title={t('food.addTitle')} onPress={() => router.push({ pathname: '/food/add', params: { day } })} />
          </Actions>
        </>
      )}
    </Screen>
  );
}
