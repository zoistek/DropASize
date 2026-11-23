import type { AiMessage } from './ai';
import { dietRule, TargetForAI } from './food';

// Coach chat, ported from the Android app (same context prompt, same "Her message:" marker the server
// uses to count chat messages, same last-12 window, same stored shape in coach-chat, last 30 kept).

export interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}

export interface CoachFacts {
  name: string;
  place: string;
  target: TargetForAI & { calories: number; protein: number; style?: string; stores?: string[] };
  eatenKcal: number;
  eatenProtein: number;
  logged: string[];
  why?: string;
}

export const SUGGESTIONS = [
  'What should I have for dinner?',
  "I'm craving something sweet",
  'I overate today, help',
  'Ideas for high-protein snacks',
  "I've got no motivation today",
];

export function coachContext(f: CoachFacts, now: Date): string {
  const b = f.target.calories - f.eatenKcal;
  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `You are the DropASize coach: a warm, practical weight-loss coach for busy women 35+ (she lives in ${f.place}; use local foods, shops and units). You are chatting with ${f.name} inside her app.
TODAY: target ${f.target.calories} kcal and ${f.target.protein}g protein. Eaten so far ${f.eatenKcal} kcal and ${f.eatenProtein}g protein (${b >= 0 ? b + ' kcal left' : -b + ' kcal over'}). Logged: ${f.logged.slice(-8).join('; ') || 'nothing yet'}.  Eating style: ${f.target.style || 'balanced'}. Shops: ${(f.target.stores || []).join(', ') || 'local supermarkets'}. Local time ${time}.${f.why ? ` Her personal WHY for losing weight: "${f.why}" — gently remind her of it when she wobbles.` : ''}${dietRule(f.target)}
RULES: Reply in under 120 words, plain friendly UK English, no markdown headings. Give specific foods with rough kcal and protein where useful. Never suggest eating under 1,200 kcal a day, skipping meals to "make up" for overeating, or compensatory exercise. Be kind about slips. You are not a doctor: for medication, pregnancy, medical conditions or worrying symptoms, say to speak to her GP. If she talks negatively about herself ("I can't", "I'm not enough", "I always fail"), coach her like an NLP/CBT coach: acknowledge the feeling, gently question the thought (when has it not been true?), offer one believable bridge belief, and suggest the Belief Builder in the Mind tab. If she mentions self-harm, disordered eating or feeling unsafe, respond with care and point her to Samaritans (116 123) or her GP.`;
}

// Android: the oldest of the last 12 messages carries the context, as a user message.
export function chatRequest(history: ChatMsg[], context: string): AiMessage[] {
  return history.slice(-12).map((m, i) => (i === 0 ? { role: 'user', content: `${context}\n\nHer message: ${m.content}` } : { role: m.role, content: m.content }));
}

export const appendChat = (cur: ChatMsg[] | null, add: ChatMsg[]) => [...(Array.isArray(cur) ? cur : []), ...add].slice(-30);
