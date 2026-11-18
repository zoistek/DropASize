// One-shot speech-to-text for the web app's "Say it" button, in the language the page asks for.
import { ExpoSpeechRecognitionModule as SR } from 'expo-speech-recognition';

let subs = [];
const clear = () => { subs.forEach((s) => s.remove()); subs = []; };

export async function listen(msg, send) {
  if (msg.action === 'stop') { SR.stop(); return; }
  clear();
  try {
    if (!SR.isRecognitionAvailable()) return send({ error: 'unavailable' });
    const perm = await SR.requestPermissionsAsync();
    if (!perm.granted) return send({ error: 'not-allowed' });
    let done = false;
    const finish = (r) => { if (done) return; done = true; clear(); send(r); };
    subs = [
      SR.addListener('result', (e) => { if (e.isFinal && e.results[0]) finish({ text: e.results[0].transcript }); }),
      SR.addListener('error', (e) => finish({ error: e.error })),
      SR.addListener('nomatch', () => finish({ error: 'no-speech' })),
      SR.addListener('end', () => finish({ error: 'no-speech' })),
    ];
    SR.start({ lang: String(msg.lang || 'en-GB'), interimResults: false, maxAlternatives: 1 });
  } catch (e) {
    clear();
    send({ error: 'unavailable' });
  }
}
