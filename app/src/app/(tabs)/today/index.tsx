import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FoodItem, foodLogKey, totals } from '@/lib/food';
import { localDay } from '@/lib/units';
import { useKey } from '@/lib/useKey';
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
  const target = useKey<Target>('daily-target');
  const profile = useKey<{ name?: string }>('profile');
  const log = useKey<FoodItem[]>(foodLogKey(localDay()));
  useFocusEffect(useCallback(() => log.reload(), [log.reload]));
  const date = new Date().toLocaleDateString(i18n.language, { weekday: 'long', day: 'numeric', month: 'long' });
  const eaten = totals(Array.isArray(log.data) ? log.data : []);
  const goal = target.data;
  const left = (goal?.calories ?? 0) - eaten.kcal;
  const pair = (a: number, b: number | undefined, unit: 'kcal' | 'g') => (b ? t('today.ofGoal', { a, b, unit }) : '–');

  return (
    <Screen>
      <Txt color="secondary" style={{ marginHorizontal: space.xl }}>
        {profile.data?.name ? t('today.hello', { name: profile.data.name, date }) : date}
      </Txt>
      {target.failed ? (
        <>
          <ErrorText>{t('errors.network')}</ErrorText>
          <Actions>
            <Button kind="plain" title={t('common.tryAgain')} onPress={target.reload} />
          </Actions>
        </>
      ) : (
        <>
          <Section title={t('today.calories')}>
            <Row label={t('food.eaten')} value={pair(eaten.kcal, goal?.calories, 'kcal')} />
            {goal?.calories ? <Row label={left >= 0 ? t('food.left') : t('food.over')} value={t('units.kcal', { n: Math.abs(left) })} /> : null}
          </Section>
          <Section title={t('today.macros')}>
            <Row label={t('plan.protein')} value={pair(eaten.p, goal?.protein, 'g')} />
            <Row label={t('plan.carbs')} value={pair(eaten.c, goal?.carbs, 'g')} />
            <Row label={t('plan.fat')} value={pair(eaten.f, goal?.fat, 'g')} />
          </Section>
          <Actions>
            <Button title={t('food.addTitle')} onPress={() => router.push({ pathname: '/food/add', params: { day: localDay() } })} />
          </Actions>
        </>
      )}
    </Screen>
  );
}
