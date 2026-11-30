import type { TFunction } from 'i18next';
import { AiError } from '@/lib/ai';
import { track } from '@/lib/analytics';

// Friendly, translated text for any AI failure. `upgrade` is true when offering Premium makes sense
// (only ever shown when the paywall is switched on).
export function aiErrorInfo(t: TFunction, e: unknown): { text: string; upgrade: boolean } {
  if (!(e instanceof AiError)) return (track('ai_error', { kind: 'client' }), { text: t('ai.server'), upgrade: false });
  track(e.kind === 'daily_limit' || e.kind === 'premium_required' ? 'ai_limit_hit' : 'ai_error', { kind: e.kind });
  switch (e.kind) {
    case 'daily_limit':
      return { text: t('ai.dailyLimit'), upgrade: !e.premium };
    case 'premium_required':
      return { text: t('ai.premiumOnly'), upgrade: true };
    case 'too_long':
      return { text: t('ai.tooLong'), upgrade: !e.premium };
    default:
      return { text: t(`ai.${e.kind}`), upgrade: false };
  }
}
