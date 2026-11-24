// Load test for the DropASize API (Supabase REST). Simulates members opening the app and saving data.
// No AI calls (they cost money). Writes go only to the test account's own "loadtest" key.
//
//   Signed-in (realistic):  EMAIL=test@example.com PASSWORD=secret USERS=25 SECONDS=60 node tools/loadtest.mjs
//   Anonymous smoke test:   MODE=anon USERS=10 SECONDS=15 node tools/loadtest.mjs
//
// The live project is on the free plan and shared with the Android app: keep USERS low (≤ 50) and run at a
// quiet time. The full 500-user run belongs on a Pro project or a Supabase branch.
const URL_ = 'https://jzctsfvowmuowfxaiayy.supabase.co';
const KEY = 'sb_publishable_xFpvirgEov2F2nwaoTpeUw_SV_fbYgC';
const USERS = Number(process.env.USERS ?? 25);
const SECONDS = Number(process.env.SECONDS ?? 60);
const MODE = process.env.MODE ?? 'user';
if (USERS > 50 && process.env.I_KNOW !== '1') throw new Error('More than 50 users on the shared free project: set I_KNOW=1 if you really mean it.');

async function signIn() {
  const r = await fetch(`${URL_}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: process.env.EMAIL, password: process.env.PASSWORD }),
  });
  const j = await r.json();
  if (!j.access_token) throw new Error(`Sign-in failed: ${r.status}`);
  return { token: j.access_token, uid: j.user.id };
}

const times = [];
let errors = 0;
async function timed(fn) {
  const t0 = performance.now();
  try {
    const r = await fn();
    if (!r.ok) errors++;
    await r.arrayBuffer();
  } catch {
    errors++;
  }
  times.push(performance.now() - t0);
}

const day = new Date().toISOString().slice(0, 10);
function session(auth) {
  const h = { apikey: KEY, Authorization: `Bearer ${auth?.token ?? KEY}`, 'Content-Type': 'application/json' };
  const read = (key) => fetch(`${URL_}/rest/v1/user_data?select=value,updated_at&user_id=eq.${auth?.uid ?? '00000000-0000-0000-0000-000000000000'}&key=eq.${encodeURIComponent(key)}`, { headers: h });
  // One "app open": the reads the Today, Food and Progress tabs make, then one small save.
  return async () => {
    await Promise.all(['profile', 'daily-target', `food-log-${day}`, 'active-days'].map((k) => timed(() => read(k))));
    await timed(() => read('checkins'));
    if (auth)
      await timed(() =>
        fetch(`${URL_}/rest/v1/user_data?on_conflict=user_id,key`, {
          method: 'POST',
          headers: { ...h, Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({ user_id: auth.uid, key: 'loadtest', value: JSON.stringify({ at: Date.now() }) }),
        }),
      );
  };
}

const auth = MODE === 'anon' ? null : await signIn();
const run = session(auth);
const end = Date.now() + SECONDS * 1000;
console.log(`Running ${USERS} simulated members for ${SECONDS}s (${MODE})…`);
await Promise.all(
  Array.from({ length: USERS }, async () => {
    while (Date.now() < end) {
      await run();
      await new Promise((r) => setTimeout(r, 500 + Math.random() * 1500)); // think time between screens
    }
  }),
);
if (auth)
  await fetch(`${URL_}/rest/v1/user_data?user_id=eq.${auth.uid}&key=eq.loadtest`, { method: 'DELETE', headers: { apikey: KEY, Authorization: `Bearer ${auth.token}` } });

times.sort((a, b) => a - b);
const p = (q) => Math.round(times[Math.min(times.length - 1, Math.floor(q * times.length))]);
console.log(
  JSON.stringify(
    { users: USERS, seconds: SECONDS, mode: MODE, requests: times.length, perSecond: Math.round(times.length / SECONDS), errors, errorRate: `${((errors / times.length) * 100).toFixed(2)}%`, p50ms: p(0.5), p95ms: p(0.95), p99ms: p(0.99), maxMs: Math.round(times.at(-1)) },
    null,
    2,
  ),
);
