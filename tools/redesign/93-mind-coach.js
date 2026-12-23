// 93 (spec 004 FR-6/7/8): meditation voice prompts every 15 s from recorded clips, Mind voice switch spacing,
// header coach button as a green "Coach" pill, chat limit copy (free 10 a day, Premium 50).
module.exports = (p) => {
  const C = 'React.createElement';

  // FR-6 Meditation: 16 prompts, a new one every 15 s (2 min = 8, 5 min = 20, 10 min = 40 prompts, never the same
  // twice in a row). Every "..." part is already a recorded clip in web/voice/manifest.json (Mind lines), so no new
  // recordings are needed. tools/voice/lines.js still reads this array ('function s(){const r=').
  const MED = [
    'Settle in... feel the weight of your body being held.',
    'Take a slow, deep breath in... and let it go... feeling your shoulders soften.',
    'Follow one breath in... and all the way out.',
    'Thoughts will come \\u2014 let them drift past like clouds.',
    'Soften your jaw... your shoulders... your hands.',
    'Breathe in... and breathe out.',
    'Nothing to fix. Nowhere to be.',
    "Come back to the breath. It's always here.",
    'Notice three sounds around you, near and far.',
    'With every breath out... you drift a little deeper... calm... safe... relaxed.',
    'Imagine a warm, gentle light at the top of your head... slowly melting down through your body... relaxing every muscle it touches.',
    'You are allowed to rest.',
    'Breathe in through your nose for four... hold softly for seven... and let a slow breath out for eight.',
    'Slow breaths out as you go. Take your time.',
    'Deeper and deeper... heavier and calmer... there is nothing you need to do right now.',
    'Take a deep breath... Slowly, breathe out.',
  ];
  p.span('function s(){const r=["Settle in... feel the weight', `"Come back to the breath. It's always here."]`,
    'function s(){const r=[' + MED.map(t => '"' + t + '"').join(',') + ']');
  p.one('r[Math.floor((c*60-g)/20)%r.length]', 'r[Math.floor((c*60-g)/15)%r.length]');

  // FR-8 header: solid green Coach pill (same handler + accessible name, so "Ask your coach" still finds it)
  p.one(C + '("button",{className:"ntt-chat",onClick:()=>{h(t),n("chat")},"aria-label":"Ask your coach"},' + C + '(Ke,{name:"chat",size:20,stroke:2}))',
    C + '("button",{type:"button",className:"ntt-chat ntt-coach",onClick:()=>{h(t),n("chat")},"aria-label":"Ask your coach"},' + C + '(NtIcon,{name:"sparkle",size:16}),' + C + '("span",null,"Coach"))');
  // Today: short month so date + level pill + Coach + avatar fit at 360px
  p.one('weekday:t==="today"?"short":"long",day:"numeric",month:"long"', 'weekday:t==="today"?"short":"long",day:"numeric",month:t==="today"?"short":"long"');

  // FR-8 chat limit copy (server: ai-feature-test FREE_LIMITS.chat = 10, PREMIUM_LIMITS.chat = 50)
  p.one('"20 Coach messages per account each day. Resets at midnight UK time."',
    '"Free: 10 Coach chats a day. Premium: 50. Resets at midnight UK time."');

  p.css(`
.ntt-actions{flex-shrink:0}
.nt-page header>div:first-child{gap:8px}
.nt-page header>div:first-child>div:first-child{min-width:0;overflow:hidden}
.nt-page header>div:first-child>div:first-child>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ntt-chat.ntt-coach{position:relative;width:auto;height:40px;gap:6px;padding:0 15px 0 12px;background:#5DBC01;color:#0E351D;box-shadow:none;font:800 14px 'Plus Jakarta Sans',system-ui,sans-serif;letter-spacing:-.01em;white-space:nowrap}
.ntt-chat.ntt-coach::after{content:"";position:absolute;inset:-2px}
.ntt-chat.ntt-coach:focus-visible{outline:3px solid #0E351D;outline-offset:2px}
.ntt-chat.ntt-coach:active{background:#54A901}
@media (max-width:380px){.ntt-actions{gap:6px}.ntt-actions .rd-today-lvl{max-width:118px;padding:0 12px 0 10px}.ntt-chat.ntt-coach{padding:0 13px 0 10px}}
/* FR-7 Mind: voice switch centred on the title row, clear of the header row above */
.nt-page:has(.rd-mind) header h1{margin-top:26px!important}
#root .rd-mind-top{margin:-54px 0 18px}
#root .rd-mind-voice{position:relative;min-height:40px;height:40px;padding:0 5px 0 14px}
#root .rd-mind-voice::after{content:"";position:absolute;inset:-2px 0}`);
};
