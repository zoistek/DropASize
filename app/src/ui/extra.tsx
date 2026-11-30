import { useState } from 'react';
import { ActionSheetIOS, Alert, Platform, Pressable, View } from 'react-native';
import Svg, { Circle, Polyline } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { Actions, Button, ErrorText, haptic, Screen, Txt, useColors } from './index';
import { space } from './theme';

// A screen whose data couldn't load (and has no copy on the phone): say so, never show it as empty.
export function LoadFailed({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <Screen>
      <ErrorText>{t('errors.network')}</ErrorText>
      <Actions>
        <Button kind="plain" title={t('common.tryAgain')} onPress={onRetry} />
      </Actions>
    </Screen>
  );
}

// iOS-style segmented control.
export function Segmented<T extends string>({ items, value, onChange }: { items: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: c.fill, borderRadius: 9, padding: 2, marginHorizontal: space.l, marginTop: space.l }}>
      {items.map((it) => (
        <Pressable
          key={it.value}
          onPress={() => (haptic.tap(), onChange(it.value))}
          accessibilityRole="button"
          accessibilityState={{ selected: value === it.value }}
          style={{ flex: 1, alignItems: 'center', paddingVertical: space.s, borderRadius: 7, backgroundColor: value === it.value ? c.card : 'transparent' }}
        >
          <Txt variant="footnote" style={{ fontWeight: value === it.value ? '600' : '400' }}>
            {it.label}
          </Txt>
        </Pressable>
      ))}
    </View>
  );
}

// Native action sheet on iOS, alert on Android. Destructive actions are shown in red.
export function sheet(title: string, actions: { label: string; destructive?: boolean; onPress: () => void }[], cancel: string) {
  if (Platform.OS === 'ios') {
    const d = actions.findIndex((a) => a.destructive);
    ActionSheetIOS.showActionSheetWithOptions(
      { title, options: [...actions.map((a) => a.label), cancel], cancelButtonIndex: actions.length, destructiveButtonIndex: d >= 0 ? d : undefined },
      (i) => actions[i]?.onPress(),
    );
  } else {
    // Android alerts show at most 3 buttons: with 3 actions, tapping outside cancels instead of a Cancel button.
    const btns = actions.map((a) => ({ text: a.label, style: a.destructive ? ('destructive' as const) : ('default' as const), onPress: a.onPress }));
    Alert.alert(title, undefined, btns.length >= 3 ? btns : [{ text: cancel, style: 'cancel' }, ...btns], { cancelable: true });
  }
}

export function confirm(title: string, action: string, cancel: string, onYes: () => void) {
  Alert.alert(title, undefined, [
    { text: cancel, style: 'cancel' },
    { text: action, style: 'destructive', onPress: onYes },
  ]);
}

// Simple weight line. Values are drawn oldest → newest; the label describes it for VoiceOver.
export function Sparkline({ values, label }: { values: number[]; label: string }) {
  const c = useColors();
  const [w, setW] = useState(0);
  const h = 120;
  const pad = 8;
  if (values.length < 2) return null;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const pts = values.map((v, i) => [pad + (i * (w - 2 * pad)) / (values.length - 1), pad + ((hi - v) * (h - 2 * pad)) / span] as const);
  const last = pts[pts.length - 1]!;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: h, marginVertical: space.s }}>
      {w > 0 ? (
        <Svg width={w} height={h}>
          <Polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={c.tint} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
          <Circle cx={last[0]} cy={last[1]} r={4} fill={c.tint} />
        </Svg>
      ) : null}
    </View>
  );
}
