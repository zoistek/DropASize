import { useTranslation } from 'react-i18next';
import { EmptyState, Screen } from '@/ui';

export default function Food() {
  const { t } = useTranslation();
  return (
    <Screen>
      <EmptyState title={t('soon.foodTitle')} message={t('soon.foodBody')} />
    </Screen>
  );
}
