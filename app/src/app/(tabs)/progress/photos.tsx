import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Image, Pressable, View } from 'react-native';
import { useAuth } from '@/lib/auth';
import { BODY_PARTS, PhotoSet, Pose, POSES } from '@/lib/tracking';
import { niceDate } from '@/lib/units';
import { save } from '@/lib/outbox';
import { useKey } from '@/lib/useKey';
import { Actions, Button, EmptyState, haptic, Row, Screen, Section, Txt, useColors } from '@/ui';
import { LoadFailed, Segmented, sheet } from '@/ui/extra';
import { radius, space } from '@/ui/theme';

export default function Photos() {
  const { t, i18n } = useTranslation();
  const c = useColors();
  const uid = useAuth().session?.user.id ?? '';
  // Loaded only on this screen: photo sets are large.
  const sets = useKey<PhotoSet[]>('progress-photos');
  useFocusEffect(useCallback(() => sets.reload(), [sets.reload]));
  const [pose, setPose] = useState<Pose>('front');
  const list = Array.isArray(sets.data) ? sets.data : [];
  const first = list[0];
  const last = list.length > 1 ? list[list.length - 1] : undefined;

  const del = (s: PhotoSet) =>
    sheet(niceDate(s.date, s.date, i18n.language), [
      {
        label: t('food.delete'),
        destructive: true,
        onPress: () =>
          save(uid, { key: 'progress-photos', op: 'removeId', id: s.id }).then(
            () => (haptic.success(), sets.reload()),
            () => Alert.alert(t('errors.saveFailedShort')),
          ),
      },
    ], t('common.cancel'));

  const photo = (s: PhotoSet | undefined, label: string) => (
    <View style={{ flex: 1, gap: space.xs }}>
      <View style={{ aspectRatio: 3 / 4, borderRadius: radius.card, overflow: 'hidden', backgroundColor: c.fill, alignItems: 'center', justifyContent: 'center' }}>
        {s?.poses[pose] ? (
          <Image source={{ uri: s.poses[pose] }} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessibilityLabel={`${label}, ${t(`pose.${pose}`)}`} />
        ) : (
          <Txt variant="footnote" color="secondary">{t('track.noPhoto')}</Txt>
        )}
      </View>
      <Txt variant="footnote" style={{ textAlign: 'center' }}>{label}</Txt>
      <Txt variant="caption" color="secondary" style={{ textAlign: 'center' }}>
        {s ? niceDate(s.date, s.date, i18n.language) : ''}{s?.weight ? ` · ${t('units.kg', { n: s.weight })}` : ''}
      </Txt>
    </View>
  );

  const dKg = first?.weight && last?.weight ? Math.round((first.weight - last.weight) * 10) / 10 : 0;
  const dWaist = first?.m.waist && last?.m.waist ? Math.round((first.m.waist - last.m.waist) * 10) / 10 : 0;

  if (sets.failed) return <LoadFailed onRetry={sets.reload} />;

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={() => router.push('/progress/photo-new')} accessibilityRole="button" accessibilityLabel={t('track.newSet')} hitSlop={12}>
              <Txt variant="title2" style={{ color: c.tint, fontWeight: '400' }}>+</Txt>
            </Pressable>
          ),
        }}
      />
      <Screen>
        {sets.data !== undefined && !list.length ? (
          <>
            <EmptyState title={t('track.noPhotos')} message={t('track.noPhotosBody')} />
            <Actions>
              <Button title={t('track.newSet')} onPress={() => router.push('/progress/photo-new')} />
            </Actions>
          </>
        ) : list.length ? (
          <>
            <Segmented items={POSES.map((p) => ({ value: p, label: t(`pose.${p}`) }))} value={pose} onChange={setPose} />
            <View style={{ flexDirection: 'row', gap: space.m, marginHorizontal: space.l, marginTop: space.l }}>
              {photo(first, t('track.before'))}
              {last ? photo(last, t('track.after')) : null}
            </View>
            {dKg > 0 || dWaist > 0 ? (
              <Txt variant="headline" style={{ textAlign: 'center', marginTop: space.m, color: c.tint }}>
                {[dKg > 0 ? t('track.kgDown', { n: dKg }) : null, dWaist > 0 ? t('track.waistDown', { n: dWaist }) : null].filter(Boolean).join(' · ')}
              </Txt>
            ) : null}
            <Section title={t('track.allSets')}>
              {[...list].reverse().map((s) => (
                <Row
                  key={s.id}
                  label={niceDate(s.date, s.date, i18n.language)}
                  detail={[
                    s.weight ? t('units.kg', { n: s.weight }) : null,
                    t('track.photoCount', { count: POSES.filter((p) => s.poses[p]).length }),
                    ...BODY_PARTS.filter((b) => s.m[b]).map((b) => `${t(`body.${b}`)} ${s.m[b]} cm`),
                  ].filter(Boolean).join(' · ')}
                  hint={t('a11y.deleteHint')}
                  onPress={() => del(s)}
                />
              ))}
            </Section>
          </>
        ) : null}
      </Screen>
    </>
  );
}
