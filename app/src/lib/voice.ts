import { can } from './capabilities';

// One-shot speech-to-text (same approach as the Android app). The native module is loaded lazily,
// so Expo Go — which doesn't have it — never touches it; there the keyboard's dictation mic still works.
export async function listenOnce(lang = 'en-GB'): Promise<string> {
  if (!can('speech')) throw new Error('unavailable');
  const { ExpoSpeechRecognitionModule: SR } = require('expo-speech-recognition') as typeof import('expo-speech-recognition');
  if (!SR.isRecognitionAvailable()) throw new Error('unavailable');
  const perm = await SR.requestPermissionsAsync();
  if (!perm.granted) throw new Error('not-allowed');
  return new Promise((resolve, reject) => {
    let done = false;
    const subs: { remove: () => void }[] = [];
    const finish = (fn: () => void) => {
      if (done) return;
      done = true;
      subs.forEach((s) => s.remove());
      fn();
    };
    subs.push(
      SR.addListener('result', (e) => {
        const text = e.results[0]?.transcript;
        if (e.isFinal && text) finish(() => resolve(text));
      }),
      SR.addListener('error', (e) => finish(() => reject(new Error(e.error)))),
      SR.addListener('nomatch', () => finish(() => reject(new Error('no-speech')))),
      SR.addListener('end', () => finish(() => reject(new Error('no-speech')))),
    );
    SR.start({ lang, interimResults: false, maxAlternatives: 1 });
  });
}

export function stopListening() {
  if (!can('speech')) return;
  const { ExpoSpeechRecognitionModule: SR } = require('expo-speech-recognition') as typeof import('expo-speech-recognition');
  SR.stop();
}
