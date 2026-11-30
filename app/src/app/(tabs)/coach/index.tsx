import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, TextInput, View } from 'react-native';
import { askAI } from '@/lib/ai';
import { track } from '@/lib/analytics';
import { usePaywallEnabled } from '@/lib/appConfig';
import { useAuth } from '@/lib/auth';
import { CHAT_MAX, ChatMsg, chatRequest, coachContext, SUGGESTIONS } from '@/lib/coach';
import { FoodItem, foodLogKey, placeOf, totals } from '@/lib/food';
import { localDay } from '@/lib/units';
import { save } from '@/lib/outbox';
import { getKey } from '@/lib/userData';
import { Button, ErrorText, haptic, Txt, useColors } from '@/ui';
import { aiErrorInfo } from '@/ui/aiError';
import { space, type } from '@/ui/theme';

interface Profile {
  name?: string;
  why?: { statement?: string };
}

export default function Coach() {
  const { t } = useTranslation();
  const c = useColors();
  const uid = useAuth().session?.user.id ?? '';
  const paywall = usePaywallEnabled();
  const [msgs, setMsgs] = useState<ChatMsg[] | undefined>(undefined);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ text: string; upgrade: boolean } | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [offset, setOffset] = useState(0);
  const box = useRef<React.ComponentRef<typeof View>>(null);
  const sending = useRef(false); // while a reply is on its way, a reload or clear must not touch the chat

  useFocusEffect(
    useCallback(() => {
      getKey<ChatMsg[]>(uid, 'coach-chat').then(
        (v) => !sending.current && setMsgs(Array.isArray(v) ? v : []),
        () => setMsgs((m) => m ?? []),
      );
    }, [uid]),
  );

  async function send(raw?: string) {
    const text = (raw ?? input).trim().slice(0, 2000);
    if (!text || busy || sending.current || msgs === undefined) return; // history still loading: wait
    sending.current = true;
    setErr(null);
    setInput('');
    const mine: ChatMsg = { role: 'user', content: text };
    const history = [...(msgs ?? []), mine];
    setMsgs(history);
    setBusy(true);
    try {
      const day = localDay();
      const [profile, target, locale, log] = await Promise.all([
        getKey<Profile>(uid, 'profile'),
        getKey<Record<string, unknown>>(uid, 'daily-target'),
        getKey<{ country?: string }>(uid, 'user-locale'),
        getKey<FoodItem[]>(uid, foodLogKey(day)),
      ]);
      const items = Array.isArray(log) ? log : [];
      const sum = totals(items);
      const context = coachContext(
        {
          name: profile?.name || 'the member',
          place: placeOf(locale?.country),
          target: { calories: 1400, protein: 100, ...(target ?? {}) } as never,
          eatenKcal: sum.kcal,
          eatenProtein: sum.p,
          logged: items.map((i) => i.name),
          why: profile?.why?.statement,
        },
        new Date(),
      );
      const r = await askAI(chatRequest(history, context));
      const reply: ChatMsg = { role: 'assistant', content: r.text.trim() || t('coach.fallback') };
      setLeft(r.remaining);
      setMsgs([...history, reply]);
      haptic.success();
      track('coach_message_sent');
      // Through the offline queue: with no signal it is kept and sent later; a real failure is shown.
      await save(uid, { key: 'coach-chat', op: 'append', items: [mine, reply], max: CHAT_MAX }).catch(() =>
        setErr({ text: t('errors.saveFailedShort'), upgrade: false }),
      );
    } catch (e) {
      haptic.error();
      setMsgs(msgs); // take the unsent message back out and return it to the box
      setInput((cur) => cur || text); // unless she has already typed something new
      setErr(aiErrorInfo(t, e));
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  const clear = () =>
    !sending.current &&
    Alert.alert(t('coach.clearConfirm'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('coach.clear'),
        style: 'destructive',
        onPress: () => {
          if (sending.current) return;
          sending.current = true; // no sends or reloads until the clear is saved
          save(uid, { key: 'coach-chat', op: 'set', value: [] })
            .then(() => setMsgs([]), () => Alert.alert(t('errors.saveFailedShort')))
            .finally(() => (sending.current = false));
        },
      },
    ]);

  const data = [...(msgs ?? [])].reverse();

  return (
    <View
      ref={box}
      style={{ flex: 1, backgroundColor: c.bg }}
      onLayout={() => box.current?.measureInWindow((_x: number, y: number) => setOffset(y))}
    >
      <Stack.Screen
        options={{
          headerRight: () =>
            msgs && msgs.length && !busy ? (
              <Pressable onPress={clear} accessibilityRole="button" hitSlop={12}>
                <Txt style={{ color: c.tint }}>{t('coach.clear')}</Txt>
              </Pressable>
            ) : null,
        }}
      />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={offset}>
        <FlatList
          inverted
          data={data}
          keyExtractor={(_, i) => String(data.length - i)}
          keyboardDismissMode="interactive"
          contentContainerStyle={{ padding: space.l, gap: space.s }}
          ListHeaderComponent={busy ? <Txt color="secondary" accessibilityLiveRegion="polite">{t('coach.typing')}</Txt> : undefined}
          ListEmptyComponent={
            msgs ? (
              <View style={{ transform: [{ scaleY: -1 }], gap: space.s }}>
                <Txt variant="title3">{t('coach.welcome')}</Txt>
                <Txt color="secondary">{t('coach.welcomeBody')}</Txt>
                {SUGGESTIONS.map((k) => t(`coach.suggest.${k}`)).map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => send(s)}
                    accessibilityRole="button"
                    style={({ pressed }) => ({ backgroundColor: c.card, borderRadius: 18, paddingVertical: space.m, paddingHorizontal: space.l, opacity: pressed ? 0.6 : 1 })}
                  >
                    <Txt style={{ color: c.tint }}>{s}</Txt>
                  </Pressable>
                ))}
              </View>
            ) : undefined
          }
          renderItem={({ item }) => {
            const mine = item.role === 'user';
            return (
              <View
                accessible
                accessibilityLabel={`${mine ? t('coach.you') : t('tabs.coach')}: ${item.content}`}
                style={{
                  alignSelf: mine ? 'flex-end' : 'flex-start',
                  maxWidth: '82%',
                  backgroundColor: mine ? c.tint : c.card,
                  borderRadius: 18,
                  paddingVertical: space.s + 2,
                  paddingHorizontal: space.m + 2,
                }}
              >
                <Txt style={{ color: mine ? c.onTint : c.label }} selectable>
                  {item.content}
                </Txt>
              </View>
            );
          }}
        />
        {err ? (
          <View>
            <ErrorText>{err.text}</ErrorText>
            {err.upgrade && paywall ? <Button kind="plain" title={t('paywall.see')} onPress={() => router.push('/paywall')} /> : null}
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.s, padding: space.s, paddingHorizontal: space.l, backgroundColor: c.bg }}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder={left != null ? t('coach.placeholderLeft', { count: left }) : t('coach.placeholder')}
            placeholderTextColor={c.tertiary}
            accessibilityLabel={t('coach.placeholder')}
            multiline
            maxLength={2000}
            style={[type.body, { flex: 1, color: c.label, backgroundColor: c.card, borderRadius: 20, paddingHorizontal: space.l, paddingTop: 10, paddingBottom: 10, maxHeight: 140 }]}
          />
          <Pressable
            onPress={() => send()}
            disabled={busy || !input.trim()}
            accessibilityRole="button"
            accessibilityLabel={t('coach.send')}
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.tint, alignItems: 'center', justifyContent: 'center', opacity: busy || !input.trim() ? 0.4 : 1 }}
          >
            <Txt variant="headline" style={{ color: c.onTint }}>
              ↑
            </Txt>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
