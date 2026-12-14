// node tools/calm-polish.js  -> applies the 002 calm-polish edits to web/index.html once (each edit must match exactly once).
const fs = require('fs'), path = require('path');
const F = path.join(__dirname, '..', 'web', 'index.html');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('/* calm polish 002 */')) { console.log('already applied'); process.exit(0); }
const one = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('want 1 match, got ' + n + ': ' + a.slice(0, 90)); s = s.replace(a, () => b); };
const all = (a, b) => { const n = s.split(a).length - 1; if (n < 1) throw new Error('no match: ' + a.slice(0, 90)); s = s.split(a).join(b); };
// replace from `start` through the first `end` after it
const span = (start, end, b) => {
  const i = s.indexOf(start); if (i < 0 || s.indexOf(start, i + 1) >= 0) throw new Error('span start not unique: ' + start.slice(0, 90));
  const j = s.indexOf(end, i); if (j < 0) throw new Error('span end missing: ' + end.slice(0, 90));
  s = s.slice(0, i) + b + s.slice(j + end.length);
};
const lk = '{border:"none",background:"none",padding:"8px 6px",color:e.ink,fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"inherit",textDecoration:"underline",textUnderlineOffset:3,textDecorationColor:"rgba(15,36,24,.25)"}';

// ---- Food header: the shop line shows only in Shop; the picker it opens keeps "Order online"
one('["plan","coach","recipes","recipe","out","eatsmart","fast","lists"].includes(t)&&React.createElement(NtShopLine', '["eatsmart"].includes(t)&&React.createElement(NtShopLine');
one('React.createElement(Do,null)', 'React.createElement(Do,{showOrder:!0})');

// ---- Shop: no limit sentence, no big country card (the shop line above has Change)
span('React.createElement("p",{style:{fontSize:12,color:e.mut,margin:"0 0 12px"}},"5 Shop builds daily', 'React.createElement(Do,{showOrder:!0})),', '');
one('r&&r!=="no restrictions"&&React.createElement("div",{style:{fontSize:12,color:e.leaf,fontWeight:600,textAlign:"center",marginBottom:12}}',
    'r&&!/^(no restrictions|none)$/i.test(r)&&React.createElement("div",{style:{fontSize:12,color:e.leaf,fontWeight:600,textAlign:"center",marginBottom:12}}');
// Shop modes: one segmented control instead of five outlined boxes
span('[{id:"myday",label:"\\u{1F3AF} My day"}', 'cursor:"pointer"}},D.label))),',
  '[{id:"myday",label:"My day"},{id:"shop",label:"Picks"},{id:"takeaway",label:"Takeaway"},{id:"weekshop",label:"Week"},{id:"savedbuilds",label:"Saved"}].map(D=>React.createElement("button",{key:D.id,onClick:()=>{n(D.id),v(null),w("")},style:{flex:1,padding:"9px 0",fontSize:13,fontWeight:700,fontFamily:"\'Plus Jakarta Sans\', system-ui, sans-serif",borderRadius:11,border:"none",background:t===D.id?"#FFFFFF":"transparent",color:t===D.id?e.ink:e.mut,boxShadow:t===D.id?"0 1px 3px rgba(15,36,24,.12)":"none",cursor:"pointer"}},D.label))),');
one('React.createElement("div",{style:{display:"flex",gap:6,marginBottom:16,flexWrap:"wrap"}},[{id:"myday"', 'React.createElement("div",{className:"ntc-seg",style:{display:"flex",gap:2,marginBottom:16,background:"#E9EEE5",borderRadius:14,padding:3}},[{id:"myday"');

// ---- Coach's meals: picture slot + title + one line; See recipe / Swap as links, one main button
span('return React.createElement("div",{style:q},React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:8}}', '"portion \\xD7",ne.f.toFixed(2))),',
  'return React.createElement("div",{style:q},React.createElement("div",{style:{display:"flex",gap:14,alignItems:"center"}},React.createElement("div",{"data-photo":w.id,"aria-hidden":!0,style:{width:64,height:64,borderRadius:16,background:e.leafLight,display:"flex",alignItems:"center",justifyContent:"center",fontSize:30,flexShrink:0,overflow:"hidden"}},(cmSplit.find(T=>T[0]===(B||w.m))||[])[2]||"\\u{1F37D}"),React.createElement("div",{style:{flex:1,minWidth:0}},React.createElement("div",{style:{fontSize:12,fontWeight:700,color:e.leaf}},B||w.m),React.createElement("div",{style:{fontFamily:"\'Plus Jakarta Sans\', system-ui, sans-serif",fontSize:16.5,fontWeight:700,margin:"2px 0 3px",lineHeight:1.25}},w.n),React.createElement("div",{style:{fontSize:13,color:e.mut}},Math.round(ne.k)," kcal \\xB7 ",Math.round(ne.p),"g protein"))),');
span('React.createElement("div",{style:{display:"flex",gap:8,marginTop:12}},React.createElement("button",{onClick:()=>p(ye?"":B||w.id),style:{...he(!1),flex:1}}', 'h[B]?"\\u2713 Logged":"Ate this")));}',
  'React.createElement("div",{style:{display:"flex",gap:4,marginTop:10,alignItems:"center"}},React.createElement("button",{onClick:()=>p(ye?"":B||w.id),style:' + lk + '},ye?"Hide recipe":"See recipe"),B&&React.createElement("button",{onClick:()=>Z(B),style:' + lk + '},"Swap"),React.createElement("span",{style:{flex:1}}),B&&React.createElement("button",{disabled:!!h[B],onClick:()=>U(B,w,ne),style:{...he(!!h[B]),padding:"9px 18px",background:h[B]?e.leafLight:e.berry,color:h[B]?e.leaf:"#fff",borderColor:h[B]?e.leafLight:e.berry}},h[B]?"\\u2713 Logged":"Ate this")));}');
span('Le=React.createElement("div",{style:{...q,background:"#0E351D",color:"#fff",boxShadow:"none"}}', 'Eating out has ready-made and takeaway picks that fit.")),',
  'Le=React.createElement("div",{style:{display:"flex",alignItems:"baseline",justifyContent:"space-between",gap:8,margin:"2px 2px 14px"}},React.createElement("div",{style:{fontFamily:"\'Plus Jakarta Sans\', system-ui, sans-serif",fontSize:24,fontWeight:800}},$.toLocaleString()," ",React.createElement("span",{style:{fontSize:14,fontWeight:600,color:e.mut}},"kcal a day")),o.cookPref==="rarely"&&React.createElement("span",{style:{fontSize:12.5,color:e.mut}},"Short on time? See Eating out")),');
one('"Food I love ",d.length?"":"(showing all cuisines)"', '"Cuisines"');
one('React.createElement("b",{style:{color:e.ink}},j),g?" (just for now)":" (from your profile)"', 'React.createElement("b",{style:{color:e.ink}},/^(none|no restrictions)$/i.test(j)?"any":j),g?" (for now)":""');
span('"When you cook your own meal, use about "', 'kg)."))),', '"About ",React.createElement("b",null,xe," g raw")," chicken, fish or lean meat per main meal."))),');

// ---- Recipes: no per-card badge, no section subtitle or count
one('d>=8&&React.createElement("span",{style:{position:"absolute",left:8,top:8', '!1&&React.createElement("span",{style:{position:"absolute",left:8,top:8');
all('t),n&&React.createElement("div",{style:{fontSize:12,color:e.mut}},n)),React.createElement("span",{style:{fontSize:12,color:e.mut,flexShrink:0}},o.length)),', 't)),null),');
one('"One dinner for everyone. Recipes scale to 4, you log only your portion."', '"Recipes scale to 4. You log your portion."');

// ---- Today: why card in sentence case, no extra lines; target note only when it is the default
one("h('small',null,done?'Your why \\u00b7 ritual done today':'Your why \\u00b7 tap to start your ritual'),", "h('small',null,done?'Your why \\u00b7 done today':'Your why'),");
one("who?h('span',{className:'ntt-why-who'},'For '+(who==='Me'?'me':who.charAt(0).toLowerCase()+who.slice(1))):null,", '');
span('React.createElement("p",{style:{fontSize:11.5,color:e.mut,margin:"0 0 16px",textAlign:"center"}},o&&o.calories!==1400?"Target from your plan"', '` \\xB7 \\u{1F331} ${o.diet}`:""),',
  '(!o||o.calories===1400)&&React.createElement("p",{style:{fontSize:11.5,color:e.mut,margin:"0 0 16px",textAlign:"center"}},"Using a default target. Set yours in Preferences."),');

// ---- Train, Progress, Mind: one short line
span('"Answer 5 quick questions. We build your weekly workouts', 'weeks.")', '"5 quick questions, then a weekly plan made for you.")');
one('React.createElement("p",{style:{margin:"2px 0 6px",fontSize:12,color:e.mut}},"Points only for your weight-loss formula. Never for the scale."),', '');
one(':React.createElement("div",{style:u},React.createElement("div",{style:{fontSize:12,fontWeight:700,color:e.berry}},"\\u{1F48C} Letter to Future Me")',
    ':!d?React.createElement("button",{onClick:()=>h(!0),style:{...u,width:"100%",textAlign:"left",border:"none",cursor:"pointer",display:"flex",alignItems:"center",gap:12,fontFamily:"inherit",color:e.ink}},React.createElement("span",{style:{fontSize:26}},"\\u{1F48C}"),React.createElement("span",{style:{flex:1}},React.createElement("b",{style:{display:"block",fontSize:15}},"Letter to Future Me"),React.createElement("span",{style:{fontSize:12.5,color:e.mut}},"Write to yourself for a hard day")),React.createElement("span",{style:{fontSize:20,color:e.mut}},"\\u203A")):React.createElement("div",{style:u},React.createElement("div",{style:{fontSize:12,fontWeight:700,color:e.berry}},"\\u{1F48C} Letter to Future Me")');
one('"Today you\'re motivated. Write what you\'d want to hear when it feels hard. We\'ll keep it sealed and give it back to you on a tough day, or at day 90."', '"We keep it sealed until a tough day, or day 90."');

// ---- Global: outlined grey buttons become soft filled ones; uppercase labels calmer
one('.ntt-why small{display:block;font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#8FD14F;margin-bottom:6px}',
    '.ntt-why small{display:block;font-size:12.5px;font-weight:700;letter-spacing:0;text-transform:none;color:#8FD14F;margin-bottom:4px}');
one('.nt-cta{background:#5DBC01;color:#0E351D;box-shadow:none}',
    '.nt-cta{background:#5DBC01;color:#0E351D;box-shadow:none}\n/* calm polish 002 */\n#root button[style*="1.5px solid rgb(230, 234, 227)"],#root button[style*="1.5px solid rgb(231, 234, 230)"]{border-color:transparent!important;background:#EEF2EA!important}\n#root .ntc-seg button{background-clip:padding-box}');

fs.writeFileSync(F, s);
console.log('calm polish applied');
