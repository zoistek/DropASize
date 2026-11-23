import { useTranslation } from 'react-i18next';
import { EmptyState, Screen } from '@/ui';

export default function Progress() {
  const { t } = useTranslation();
  return (
    <Screen>
      <EmptyState title={t('soon.progressTitle')} message={t('soon.progressBody')} />
    </Screen>
  );
}
