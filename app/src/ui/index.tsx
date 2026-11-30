import * as Haptics from 'expo-haptics';
import { Children, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  View,
} from 'react-native';
import { MIN_HIT, Palette, radius, space, type, TypeName, useColors } from './theme';

export { useColors } from './theme';

export const haptic = {
  tap: () => void Haptics.selectionAsync().catch(() => {}),
  success: () => void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}),
  error: () => void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {}),
};

export function Txt({ variant = 'body', color = 'label', style, ...p }: TextProps & { variant?: TypeName; color?: keyof Palette }) {
  const c = useColors();
  return <Text {...p} style={[type[variant], { color: c[color] }, style]} />;
}

export function Screen({ children }: { children: ReactNode }) {
  const c = useColors();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.bg }}
      contentContainerStyle={{ paddingBottom: space.xxxl }}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
    >
      {children}
    </ScrollView>
  );
}

// Inset grouped list section, as in iOS Settings.
export function Section({ title, footer, children }: { title?: string; footer?: string; children: ReactNode }) {
  const c = useColors();
  const rows = Children.toArray(children).filter(Boolean);
  return (
    <View style={{ marginTop: space.xxl, marginHorizontal: space.l }}>
      {title ? (
        <Txt variant="footnote" color="secondary" style={s.sectionTitle} accessibilityRole="header">
          {title.toUpperCase()}
        </Txt>
      ) : null}
      <View style={{ backgroundColor: c.card, borderRadius: radius.card, overflow: 'hidden' }}>
        {rows.map((row, i) => (
          <View key={i}>
            {i > 0 ? <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.separator, marginLeft: space.l }} /> : null}
            {row}
          </View>
        ))}
      </View>
      {footer ? (
        <Txt variant="footnote" color="secondary" style={s.sectionFooter}>
          {footer}
        </Txt>
      ) : null}
    </View>
  );
}

export function Row({
  label,
  value,
  detail,
  onPress,
  destructive,
  checked,
  chevron,
  hint,
}: {
  label: string;
  value?: string;
  detail?: string;
  onPress?: () => void;
  destructive?: boolean;
  checked?: boolean;
  chevron?: boolean;
  hint?: string; // VoiceOver: what a double-tap does, when it isn't obvious (e.g. "Shows delete options")
}) {
  const c = useColors();
  const body = (
    <View style={s.row}>
      <View style={{ flex: 1 }}>
        <Txt style={destructive ? { color: c.danger } : undefined}>{label}</Txt>
        {detail ? (
          <Txt variant="footnote" color="secondary" style={{ marginTop: 2 }}>
            {detail}
          </Txt>
        ) : null}
      </View>
      {value ? <Txt color="secondary" style={{ marginLeft: space.s }}>{value}</Txt> : null}
      {checked ? <Txt style={{ color: c.tint, fontWeight: '600', marginLeft: space.s }}>✓</Txt> : null}
      {chevron ? <Txt color="tertiary" style={{ marginLeft: space.s }}>›</Txt> : null}
    </View>
  );
  if (!onPress) return <View accessible accessibilityLabel={[label, value, detail].filter(Boolean).join(', ')}>{body}</View>;
  return (
    <Pressable
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={[label, value, detail].filter(Boolean).join(', ')}
      accessibilityHint={hint}
      accessibilityState={checked === undefined ? undefined : { selected: checked }}
      style={({ pressed }) => (pressed ? { backgroundColor: c.fill } : undefined)}
    >
      {body}
    </Pressable>
  );
}

export function SwitchRow({ label, detail, value, onChange, disabled }: { label: string; detail?: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  const c = useColors();
  return (
    <View style={s.row}>
      <View style={{ flex: 1 }}>
        <Txt>{label}</Txt>
        {detail ? (
          <Txt variant="footnote" color="secondary" style={{ marginTop: 2 }}>
            {detail}
          </Txt>
        ) : null}
      </View>
      <Switch value={value} onValueChange={(v) => (haptic.tap(), onChange(v))} disabled={disabled} trackColor={{ true: c.tint, false: undefined }} accessibilityLabel={label} />
    </View>
  );
}

export function Choice<T extends string>({
  options,
  value,
  onChange,
  title,
}: {
  options: { value: T; label: string; detail?: string }[];
  value: T | '';
  onChange: (v: T) => void;
  title?: string;
}) {
  return (
    <Section title={title}>
      {options.map((o) => (
        <Row key={o.value} label={o.label} detail={o.detail} checked={value === o.value} onPress={() => onChange(o.value)} />
      ))}
    </Section>
  );
}

export function Button({
  title,
  onPress,
  kind = 'filled',
  loading,
  disabled,
}: {
  title: string;
  onPress: () => void;
  kind?: 'filled' | 'plain';
  loading?: boolean;
  disabled?: boolean;
}) {
  const c = useColors();
  const filled = kind === 'filled';
  const off = disabled || loading;
  return (
    <Pressable
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      style={({ pressed }) => [
        s.button,
        filled && { backgroundColor: c.tint },
        { opacity: off ? 0.5 : pressed ? 0.7 : 1 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={filled ? c.onTint : c.tint} />
      ) : (
        <Txt variant="headline" style={{ color: filled ? c.onTint : c.tint }}>
          {title}
        </Txt>
      )}
    </Pressable>
  );
}

export function Field({ label, error, ...p }: TextInputProps & { label: string; error?: string | null }) {
  const c = useColors();
  return (
    <View style={{ paddingHorizontal: space.l, paddingVertical: space.s }}>
      <Txt variant="footnote" color="secondary">
        {label}
      </Txt>
      <TextInput
        {...p}
        accessibilityLabel={label}
        accessibilityHint={error ?? undefined}
        placeholderTextColor={c.tertiary}
        style={[type.body, { color: c.label, minHeight: MIN_HIT - 8, paddingVertical: space.xs }]}
      />
    </View>
  );
}

export function ErrorText({ children }: { children?: string | null }) {
  const c = useColors();
  if (!children) return null;
  return (
    <Txt variant="footnote" accessibilityRole="alert" accessibilityLiveRegion="polite" style={{ color: c.danger, marginHorizontal: space.xxl, marginTop: space.s }}>
      {children}
    </Txt>
  );
}

export function Actions({ children }: { children: ReactNode }) {
  return <View style={{ marginHorizontal: space.l, marginTop: space.xxl, gap: space.s }}>{children}</View>;
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <View style={{ alignItems: 'center', paddingHorizontal: space.xxxl, paddingTop: 80, gap: space.s }}>
      <Txt variant="title3" style={{ textAlign: 'center' }}>
        {title}
      </Txt>
      <Txt color="secondary" style={{ textAlign: 'center' }}>
        {message}
      </Txt>
    </View>
  );
}

const s = StyleSheet.create({
  sectionTitle: { marginLeft: space.l, marginBottom: space.s },
  sectionFooter: { marginHorizontal: space.l, marginTop: space.s },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: MIN_HIT, paddingHorizontal: space.l, paddingVertical: space.m },
  button: { minHeight: 50, borderRadius: radius.button, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.l },
});
