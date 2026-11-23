import { useTranslation } from 'react-i18next';
import { EmptyState, Screen } from '@/ui';

export default function Coach() {
  const { t } = useTranslation();
  return (
    <Screen>
      <EmptyState title={t('soon.coachTitle')} message={t('soon.coachBody')} />
    </Screen>
  );
}
