import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable } from 'react-native';
import { useAuth } from '@/lib/auth';
import { CheckIn } from '@/lib/tracking';
import { niceDate } from '@/lib/units';
import { updateKey } from '@/lib/userData';
import { useKey } from '@/lib/useKey';
import { Actions, Button, EmptyState, haptic, Row, Screen, Section, Txt, useColors } from '@/ui';
import { confirm } from '@/ui/extra';

export default function CheckIns() {
  const { t, i18n } = useTranslation();
  const c = useColors();
  const uid = useAuth().session?.user.id ?? '';
  const list = useKey<CheckIn[]>('checkins');
  useFocusEffect(useCallback(() => list.reload(), [list.reload]));
  const rows = Array.isArray(list.data) ? [...list.data].reverse() : [];

  const clearAll = () =>
    confirm(t('track.clearCheckins'), t('track.clearAll'), t('common.cancel'), () =>
      updateKey<CheckIn[]>(uid, 'checkins', () => []).then(
        () => (haptic.success(), list.reload()),
        () => Alert.alert(t('errors.saveFailedShort')),
      ),
    );

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={() => router.push('/progress/checkin')} accessibilityRole="button" accessibilityLabel={t('track.newCheckin')} hitSlop={12}>
              <Txt variant="title2" style={{ color: c.tint, fontWeight: '400' }}>
                +
              </Txt>
            </Pressable>
          ),
        }}
      />
      <Screen>
        {list.data !== undefined && rows.length === 0 ? (
          <>
            <EmptyState title={t('track.noCheckins')} message={t('track.noCheckinsBody')} />
            <Actions>
              <Button title={t('track.newCheckin')} onPress={() => router.push('/progress/checkin')} />
            </Actions>
          </>
        ) : (
          <>
            <Section>
              {rows.map((ci, i) => (
                <Row
                  key={`${ci.iso}-${i}`}
                  label={niceDate(ci.iso, ci.date, i18n.language)}
                  detail={`${t('units.kg', { n: ci.weight })} · ${ci.week}`}
                  chevron
                  onPress={() => router.push({ pathname: '/progress/checkin', params: { entry: JSON.stringify(ci) } })}
                />
              ))}
            </Section>
            {rows.length ? (
              <Actions>
                <Button kind="plain" title={t('track.clearAll')} onPress={clearAll} />
              </Actions>
            ) : null}
          </>
        )}
      </Screen>
    </>
  );
}
