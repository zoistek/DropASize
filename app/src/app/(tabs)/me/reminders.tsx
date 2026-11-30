import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, Platform, View } from 'react-native';
import { track } from '@/lib/analytics';
import { loadPrefsForEdit, Prefs, Reminder, savePrefs } from '@/lib/prefs';
import { applyReminders, askPermission } from '@/lib/reminders';
import { ErrorText, Row, Screen, Section, SwitchRow, Txt, useColors } from '@/ui';
import { Segmented } from '@/ui/extra';
import { space } from '@/ui/theme';

type Kind = keyof Prefs['reminders'];
const KINDS: Kind[] = ['food', 'checkin', 'habits'];

export default function Reminders() {
  const { t, i18n } = useTranslation();
  const c = useColors();
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [readFailed, setReadFailed] = useState(false);
  useEffect(() => void loadPrefsForEdit().then(setPrefs, () => setReadFailed(true)), []);

  async function update(kind: Kind, patch: Partial<Reminder>) {
    if (!prefs) return;
    if (patch.on && !(await askPermission())) {
      return Alert.alert(t('reminders.denied'), t('reminders.deniedBody'), [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('reminders.openSettings'), onPress: () => Linking.openSettings() },
      ]);
    }
    const next: Prefs = { ...prefs, reminders: { ...prefs.reminders, [kind]: { ...prefs.reminders[kind], ...patch } } };
    setPrefs(next);
    await savePrefs(next);
    if (patch.on !== undefined) track('reminder_toggled', { type: kind, on: patch.on });
    await applyReminders(next, t).catch(() => Alert.alert(t('errors.generic')));
  }

  if (!prefs) return <Screen>{readFailed ? <ErrorText>{t('errors.generic')}</ErrorText> : null}</Screen>;

  const timeOf = (r: Reminder) => new Date(2000, 0, 1, r.hour, r.minute);
  const label = (r: Reminder) => timeOf(r).toLocaleTimeString(i18n.language, { hour: 'numeric', minute: '2-digit' });
  const onTime = (kind: Kind) => (d?: Date) => d && update(kind, { hour: d.getHours(), minute: d.getMinutes() });
  const days = Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + i).toLocaleDateString(i18n.language, { weekday: 'narrow' })); // 1 Jan 2023 was a Sunday

  return (
    <Screen>
      {KINDS.map((k) => {
        const r = prefs.reminders[k];
        return (
          <Section key={k} title={t(`reminders.${k}`)} footer={t(`reminders.${k}Hint`)}>
            <SwitchRow label={t('reminders.on')} value={r.on} onChange={(on) => update(k, { on })} />
            {r.on ? (
              Platform.OS === 'ios' ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.l, paddingVertical: space.s }}>
                  <Txt>{t('reminders.time')}</Txt>
                  <DateTimePicker value={timeOf(r)} mode="time" display="compact" onChange={(_e, d) => onTime(k)(d)} accentColor={c.tint} />
                </View>
              ) : (
                <Row label={t('reminders.time')} value={label(r)} chevron onPress={() => DateTimePickerAndroid.open({ value: timeOf(r), mode: 'time', onChange: (_e, d) => onTime(k)(d) })} />
              )
            ) : null}
            {r.on && k === 'checkin' ? (
              <View style={{ paddingBottom: space.m }}>
                <Segmented items={days.map((d, i) => ({ value: String(i + 1), label: d }))} value={String(r.weekday ?? 1)} onChange={(v) => update(k, { weekday: Number(v) })} />
              </View>
            ) : null}
          </Section>
        );
      })}
    </Screen>
  );
}
