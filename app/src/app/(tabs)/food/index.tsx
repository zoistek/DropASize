import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActionSheetIOS, Alert, Platform, Pressable, View } from 'react-native';
import { useAuth } from '@/lib/auth';
import { FoodItem, foodLogKey, SLOTS, totals } from '@/lib/food';
import { removeItem } from '@/lib/foodLog';
import { onPending } from '@/lib/outbox';
import { localDay } from '@/lib/units';
import { getKey } from '@/lib/userData';
import { useKey } from '@/lib/useKey';
import { Actions, Button, ErrorText, haptic, Row, Screen, Section, Txt, useColors } from '@/ui';
import { space } from '@/ui/theme';

const shift = (day: string, by: number) => {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + by);
  return localDay(d);
};

export default function Food() {
  const { t, i18n } = useTranslation();
  const c = useColors();
  const uid = useAuth().session?.user.id ?? '';
  const today = localDay();
  const [day, setDay] = useState(today);
  const [log, setLog] = useState<FoodItem[] | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  const target = useKey<{ calories?: number; protein?: number; carbs?: number; fat?: number }>('daily-target');

  const shown = useRef(day); // results for any other day than the one on screen are ignored
  useEffect(() => {
    shown.current = day;
  }, [day]);
  const load = useCallback(() => {
    setFailed(false);
    getKey<FoodItem[]>(uid, foodLogKey(day)).then(
      (v) => shown.current === day && setLog(Array.isArray(v) ? v : []),
      () => shown.current === day && setFailed(true),
    );
  }, [uid, day]);
  const goTo = (d: string) => (setLog(undefined), setDay(d)); // no old rows to tap while the new day loads
  useFocusEffect(load); // also reloads after the Add sheet closes
  useEffect(() => onPending(() => load()), [load]); // and when offline changes finish sending

  const del = (item: FoodItem) => {
    const go = () =>
      removeItem(uid, day, item).then(
        (l) => (haptic.success(), shown.current === day && setLog(l)),
        () => (haptic.error(), Alert.alert(t('errors.saveFailedShort'))),
      );
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        { title: item.name, options: [t('food.delete'), t('common.cancel')], destructiveButtonIndex: 0, cancelButtonIndex: 1 },
        (i) => i === 0 && go(),
      );
    } else {
      Alert.alert(item.name, undefined, [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('food.delete'), style: 'destructive', onPress: go },
      ]);
    }
  };

  const sum = totals(log);
  const goal = target.data?.calories ?? 0;
  const left = goal - sum.kcal;
  const label =
    day === today ? t('food.today') : day === shift(today, -1) ? t('food.yesterday') : new Date(`${day}T12:00:00`).toLocaleDateString(i18n.language, { weekday: 'short', day: 'numeric', month: 'short' });

  const navBtn = (txt: string, a11y: string, onPress: () => void, disabled = false) => (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={a11y} hitSlop={12} style={{ padding: space.s, opacity: disabled ? 0.3 : 1 }}>
      <Txt variant="title3" style={{ color: c.tint }}>
        {txt}
      </Txt>
    </Pressable>
  );

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={() => router.push({ pathname: '/food/add', params: { day } })} accessibilityRole="button" accessibilityLabel={t('food.addTitle')} hitSlop={12}>
              <Txt variant="title2" style={{ color: c.tint, fontWeight: '400' }}>
                +
              </Txt>
            </Pressable>
          ),
        }}
      />
      <Screen>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.l }}>
          {navBtn('‹', t('food.prevDay'), () => goTo(shift(day, -1)))}
          <Txt variant="headline" style={{ minWidth: 140, textAlign: 'center' }} accessibilityRole="header">
            {label}
          </Txt>
          {navBtn('›', t('food.nextDay'), () => goTo(shift(day, 1)), day >= today)}
        </View>
        {failed ? (
          <>
            <ErrorText>{t('errors.network')}</ErrorText>
            <Actions>
              <Button kind="plain" title={t('common.tryAgain')} onPress={load} />
            </Actions>
          </>
        ) : (
          <>
            <Section>
              <Row label={t('food.eaten')} value={t('units.kcal', { n: sum.kcal })} />
              {goal ? <Row label={left >= 0 ? t('food.left') : t('food.over')} value={t('units.kcal', { n: Math.abs(left) })} /> : null}
              <Row
                label={t('food.macros')}
                value={t('food.macroLine', { p: sum.p, c: sum.c, f: sum.f })}
                detail={target.data?.protein ? t('food.proteinGoal', { n: target.data.protein }) : undefined}
              />
            </Section>
            {SLOTS.map((slot) => {
              const items = (log ?? []).filter((x) => (x.slot ?? 'Snacks') === slot);
              if (!items.length) return null;
              return (
                <Section key={slot} title={`${t(`slot.${slot}`)} · ${t('units.kcal', { n: totals(items).kcal })}`}>
                  {items.map((it, i) => (
                    <Row key={`${it.name}-${i}`} label={it.name} value={t('units.kcal', { n: it.kcal })} detail={t('food.macroLine', { p: it.p, c: it.c, f: it.f })} hint={t('a11y.deleteHint')} onPress={() => del(it)} />
                  ))}
                </Section>
              );
            })}
            {log && log.length === 0 ? (
              <Actions>
                <Txt color="secondary" style={{ textAlign: 'center', marginBottom: space.s }}>
                  {t('food.empty')}
                </Txt>
                <Button title={t('food.addTitle')} onPress={() => router.push({ pathname: '/food/add', params: { day } })} />
              </Actions>
            ) : null}
          </>
        )}
      </Screen>
    </>
  );
}
