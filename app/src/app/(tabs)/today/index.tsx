import { useTranslation } from 'react-i18next';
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
  const date = new Date().toLocaleDateString(i18n.language, { weekday: 'long', day: 'numeric', month: 'long' });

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
        <Section title={t('plan.daily')} footer={t('today.soon')}>
          <Row label={t('plan.calories')} value={target.data?.calories ? t('units.kcal', { n: target.data.calories }) : '–'} />
          <Row label={t('plan.protein')} value={target.data?.protein ? t('units.g', { n: target.data.protein }) : '–'} />
          <Row label={t('plan.carbs')} value={target.data?.carbs ? t('units.g', { n: target.data.carbs }) : '–'} />
          <Row label={t('plan.fat')} value={target.data?.fat ? t('units.g', { n: target.data.fat }) : '–'} />
        </Section>
      )}
    </Screen>
  );
}
