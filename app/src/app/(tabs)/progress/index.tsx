import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckIn, kgDown, streak, weightSeries } from '@/lib/tracking';
import { useKey } from '@/lib/useKey';
import { Row, Screen, Section } from '@/ui';
import { LoadFailed, Sparkline } from '@/ui/extra';

export default function Progress() {
  const { t } = useTranslation();
  const profile = useKey<{ weight?: string; goal?: string }>('profile');
  const checkins = useKey<CheckIn[]>('checkins');
  const active = useKey<Record<string, boolean>>('active-days');
  useFocusEffect(useCallback(() => (checkins.reload(), active.reload()), [checkins.reload, active.reload]));

  const list = Array.isArray(checkins.data) ? checkins.data : [];
  const series = weightSeries(list);
  const start = Number(profile.data?.weight) || null;
  const goal = Number(profile.data?.goal) || null;
  const now = series.length ? series[series.length - 1]!.kg : start;
  const lost = kgDown(profile.data?.weight, list);
  const days = streak(active.data ?? null);
  const kg = (n: number | null) => (n ? t('units.kg', { n }) : '–');
  const values = [...(start ? [start] : []), ...series.map((p) => p.kg)];

  if (profile.failed || checkins.failed || active.failed)
    return <LoadFailed onRetry={() => (profile.reload(), checkins.reload(), active.reload())} />;

  return (
    <Screen>
      <Section title={t('track.weight')} footer={series.length ? undefined : t('track.weightHint')}>
        <Row label={t('track.start')} value={kg(start)} />
        <Row label={t('track.now')} value={kg(now)} />
        <Row label={t('track.goal')} value={kg(goal)} />
        <Row label={t('track.lost')} value={lost ? t('units.kg', { n: lost }) : '–'} />
      </Section>
      {values.length >= 2 ? (
        <Section>
          <Sparkline values={values} label={t('track.chartA11y', { from: values[0], to: values[values.length - 1] })} />
        </Section>
      ) : null}
      <Section>
        <Row label={t('track.streak')} value={t('track.days', { count: days })} />
      </Section>
      <Section>
        <Row label={t('track.checkins')} value={list.length ? String(list.length) : undefined} chevron onPress={() => router.push('/progress/checkins')} />
        <Row label={t('track.habits')} chevron onPress={() => router.push('/progress/habits')} />
        <Row label={t('track.photos')} chevron onPress={() => router.push('/progress/photos')} />
      </Section>
    </Screen>
  );
}
