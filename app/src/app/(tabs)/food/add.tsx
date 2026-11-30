import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, TextInput, View } from 'react-native';
import { askAI } from '@/lib/ai';
import { track } from '@/lib/analytics';
import { usePaywallEnabled } from '@/lib/appConfig';
import { useAuth } from '@/lib/auth';
import { can } from '@/lib/capabilities';
import { FoodItem, itemsFromAnswer, PHOTO_PROMPT, placeOf, Slot, SLOTS, slotFor, textPrompt, totals } from '@/lib/food';
import { addItems } from '@/lib/foodLog';
import { pickFoodPhoto } from '@/lib/photo';
import { localDay } from '@/lib/units';
import { useKey } from '@/lib/useKey';
import { listenOnce } from '@/lib/voice';
import { Actions, Button, ErrorText, haptic, Row, Screen, Section, Txt, useColors } from '@/ui';
import { aiErrorInfo } from '@/ui/aiError';
import { radius, space, type } from '@/ui/theme';

export default function AddFood() {
  const { t } = useTranslation();
  const c = useColors();
  const uid = useAuth().session?.user.id ?? '';
  const { day = localDay() } = useLocalSearchParams<{ day?: string }>();
  const locale = useKey<{ country?: string }>('user-locale');
  const paywall = usePaywallEnabled();
  const [slot, setSlot] = useState<Slot>(slotFor(new Date().getHours()));
  const [text, setText] = useState('');
  const [busy, setBusy] = useState<null | 'ai' | 'save' | 'voice' | 'photo'>(null);
  const [err, setErr] = useState<{ text: string; upgrade: boolean } | null>(null);
  const [items, setItems] = useState<FoodItem[] | null>(null);
  const [picked, setPicked] = useState<boolean[]>([]);
  const [left, setLeft] = useState<number | null>(null);
  const [source, setSource] = useState<'text' | 'photo' | 'voice'>('text');

  async function run(content: Parameters<typeof askAI>[0][0]['content']) {
    setErr(null);
    setBusy('ai');
    try {
      const r = await askAI([{ role: 'user', content }]);
      setLeft(r.remaining);
      const found = itemsFromAnswer(r.text, slot, t('food.unnamed'));
      if (!found.length) throw new Error('none');
      setItems(found);
      setPicked(found.map(() => true));
      haptic.success();
    } catch (e) {
      haptic.error();
      setErr((e as Error).message === 'none' || (e as Error).message === 'bad_json' ? { text: t('food.notFound'), upgrade: false } : aiErrorInfo(t, e));
    } finally {
      setBusy(null);
    }
  }

  const estimate = () => {
    const food = text.trim().slice(0, 500);
    if (!food) return setErr({ text: t('food.typeFirst'), upgrade: false });
    if (source === 'photo') setSource('text');
    run(textPrompt(placeOf(locale.data?.country), food));
  };

  async function photo(source: 'camera' | 'library') {
    if (busy) return;
    setErr(null);
    setBusy('photo'); // the photo is still being shrunk after the picker closes: block other actions
    try {
      const b64 = await pickFoodPhoto(source);
      if (!b64) return setBusy(null);
      setSource('photo');
      run([
        { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: b64 } },
        { type: 'text', text: PHOTO_PROMPT },
      ]);
    } catch (e) {
      setBusy(null);
      setErr({ text: t((e as Error).message === 'denied' ? 'food.photoDenied' : 'food.photoFailed'), upgrade: false });
    }
  }

  async function voice() {
    setErr(null);
    setBusy('voice');
    try {
      setText(await listenOnce());
      setSource('voice');
    } catch (e) {
      setErr({ text: t((e as Error).message === 'not-allowed' ? 'food.micDenied' : 'food.noSpeech'), upgrade: false });
    } finally {
      setBusy(null);
    }
  }

  async function save() {
    const chosen = (items ?? []).filter((_, i) => picked[i]).map((x) => ({ ...x, slot }));
    if (!chosen.length) return;
    setBusy('save');
    try {
      await addItems(uid, day, chosen);
      haptic.success();
      track('food_logged', { method: source });
      router.back();
    } catch {
      haptic.error();
      setErr({ text: t('errors.saveFailedShort'), upgrade: false });
      setBusy(null);
    }
  }

  const slotPicker = (
    <View style={{ flexDirection: 'row', backgroundColor: c.fill, borderRadius: 9, padding: 2, marginHorizontal: space.l, marginTop: space.l }}>
      {SLOTS.map((s) => (
        <Pressable
          key={s}
          onPress={() => (haptic.tap(), setSlot(s))}
          accessibilityRole="button"
          accessibilityState={{ selected: slot === s }}
          style={{ flex: 1, alignItems: 'center', paddingVertical: space.s, borderRadius: 7, backgroundColor: slot === s ? c.card : 'transparent' }}
        >
          <Txt variant="footnote" style={{ fontWeight: slot === s ? '600' : '400' }}>
            {t(`slot.${s}`)}
          </Txt>
        </Pressable>
      ))}
    </View>
  );

  const errorBlock = err ? (
    <>
      <ErrorText>{err.text}</ErrorText>
      {err.upgrade && paywall ? (
        <Actions>
          <Button kind="plain" title={t('paywall.see')} onPress={() => router.push('/paywall')} />
        </Actions>
      ) : null}
    </>
  ) : null;

  if (items) {
    const chosen = items.filter((_, i) => picked[i]);
    return (
      <Screen>
        {slotPicker}
        <Section title={t('food.found')} footer={t('food.estimateNote')}>
          {items.map((it, i) => (
            <Row
              key={i}
              label={it.name}
              detail={`${t('units.kcal', { n: it.kcal })} · ${t('food.macroLine', { p: it.p, c: it.c, f: it.f })}`}
              checked={!!picked[i]}
              onPress={() => setPicked((p) => p.map((v, j) => (j === i ? !v : v)))}
            />
          ))}
        </Section>
        {errorBlock}
        <Actions>
          <Button
            title={t('food.addN', { count: chosen.length, kcal: totals(chosen).kcal })}
            onPress={save}
            loading={busy === 'save'}
            disabled={!chosen.length}
          />
          <Button kind="plain" title={t('food.startOver')} onPress={() => (setItems(null), setErr(null))} disabled={!!busy} />
        </Actions>
      </Screen>
    );
  }

  return (
    <Screen>
      {slotPicker}
      <Section footer={left != null ? t('ai.left', { count: left }) : t('food.typeHint')}>
        <TextInput
          value={text}
          onChangeText={(v) => (setText(v), setSource('text'))}
          placeholder={t('food.placeholder')}
          placeholderTextColor={c.tertiary}
          accessibilityLabel={t('food.whatAte')}
          multiline
          maxLength={500}
          style={[type.body, { color: c.label, minHeight: 96, padding: space.l, textAlignVertical: 'top', borderRadius: radius.card }]}
        />
      </Section>
      {errorBlock}
      <Actions>
        <Button title={t('food.estimate')} onPress={estimate} loading={busy === 'ai'} disabled={!!busy} />
        {can('speech') ? <Button kind="plain" title={busy === 'voice' ? t('food.listening') : t('food.sayIt')} onPress={voice} disabled={!!busy} /> : null}
      </Actions>
      <Section title={t('food.orPhoto')}>
        <Row label={t('food.takePhoto')} chevron onPress={() => !busy && photo('camera')} />
        <Row label={t('food.choosePhoto')} chevron onPress={() => !busy && photo('library')} />
      </Section>
    </Screen>
  );
}
