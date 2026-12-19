// 004 FR-9: every sign-up answer is saved (user_data 'signup-answers') and the coach panel shows it with readable labels.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('web/index.html','utf8'),admin=fs.readFileSync('web/admin.html','utf8');
assert(html.includes('/* rd 94-signup-save */'),'patch 94 applied');
assert(html.includes('try{await te("signup-answers",JSON.stringify(window.ntSignupAnswers(ue,'),'answers saved at the end of sign-up');
assert(fs.readFileSync('web/appHtml.js','utf8').includes('ntSignupAnswers'),'Android bundle rebuilt');
// helper + launch fill for members who signed up earlier
const s=html.indexOf('/* DropASize signup answers: */'),code=html.slice(s,html.indexOf('</script>',s));
const store={'nt:profile':JSON.stringify({name:'Ann',age:'40',height:'170',heightUnit:'ft',weight:'90',goal:'75',health:{cond:true,cleared:true},why:{statement:'Kids'},c1:true,paid:true}),'nt:training-prefs':'{"daysN":3,"mins":45,"place":"gym"}'};
let ready;const c={addEventListener:(n,f)=>{if(n==='nt-auth-ready')ready=f},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>store[k]=v}};c.window=c;
vm.createContext(c);vm.runInContext(code,c);
const a=c.window.ntSignupAnswers({name:'Bo',age:'30',goal:'',diet:'vegan',stores:['Tesco']},{daysN:5},'ABC-1234','signup');
assert.equal(a.source,'signup');assert.equal(a.diet,'vegan');assert.deepEqual(a.train,{daysN:5});assert.equal(a.inviteTyped,'ABC-1234');assert(!('goal' in a),'empty answers skipped');
ready();const f=JSON.parse(store['nt:signup-answers']);
assert.equal(f.source,'launch');assert.equal(f.heightUnit,'ft');assert.deepEqual(f.train,{daysN:3,mins:45,place:'gym'});assert(!('paid' in f)&&!('c1' in f),'only quiz answers');
// allergies: chosen chips + 'anything else' text become profile.allergies and reach signup-answers
assert.deepEqual([...c.window.ntAllergyList(['None','Nuts','Eggs'],' kiwi, Mustard ,,Nuts')],['Nuts','Eggs','kiwi','Mustard']);assert.deepEqual([...c.window.ntAllergyList(['None'],'')],[]);
assert.deepEqual(JSON.parse(JSON.stringify(c.window.ntAllergySplit(['Gluten','kiwi']))),{sel:['Gluten'],other:'kiwi'});assert.deepEqual(JSON.parse(JSON.stringify(c.window.ntAllergySplit([]))),{sel:['None'],other:''});
assert.deepEqual([...c.window.ntSignupAnswers({name:'C',allergies:['Soy']}).allergies],['Soy'],'signup-answers keeps allergies');
assert(html.includes('allergies:ntAllergyList(W.allergySel,W.allergyOther),allergySel:void 0,allergyOther:void 0,'),'quiz saves profile.allergies');
assert(html.includes('b===6.5&&React.createElement(React.Fragment,null,qH2("Any food allergies or intolerances?")')&&html.includes('x(b===6?6.5:b===6.5?7:b+1)'),'allergy step sits after diet');
assert(html.includes('React.createElement(NtAllergySettings,{chip:v'),'allergies editable in Settings');
store['nt:signup-answers']='{"keep":1}';ready();assert.equal(store['nt:signup-answers'],'{"keep":1}','existing record never overwritten');
// coach panel rendering
const fn=n=>{const i=admin.indexOf(n),e=admin.indexOf('\n',i),l=admin.slice(i,e);return /[};]$/.test(l)?l:admin.slice(i,admin.indexOf('\n}\n',i)+2)};
const ctx={};vm.createContext(ctx);
vm.runInContext(['function esc(','function fmtDate(','function isDateStr(','function words(','function show(','function kvGrid(','function obj(','function arr(','var COUNTRY=','var TIER=','var WORDS=','var MOOD=','var SU_SKIP=','function cap(','function signupAnswersHtml('].map(fn).join('\n')+'\n'+
  admin.slice(admin.indexOf('var SU_ORDER='),admin.indexOf('var SU_SKIP='))+admin.slice(admin.indexOf('function suValue('),admin.indexOf('function signupAnswersHtml(')),ctx);
assert(!admin.includes('sign-up answers stay private')&&!admin.includes('r.shared===false'),'every coach sees the answers');
assert.match(ctx.signupAnswersHtml({shared:true,answers:null}),/No sign-up answers/);
const out=ctx.signupAnswersHtml({shared:true,answers:{v:1,source:'signup',at:'2026-12-14T10:00:00Z',age:'40',cookPref:'some',sleep:'5-6',health:{ed:true},train:{daysN:3,mins:45,place:'both'},consent:{privacyPolicy:true,emails:false},allergies:['Peanuts','kiwi'],country:'uk',extra:'x'}});
for(const t of ['Saved when they finished sign-up','Age','Cooks a bit','5–6 h','Eating disorder','3 days a week · 45 min a session · home and gym','Privacy policy, No marketing emails','United Kingdom','Extra','Allergies','Peanuts, kiwi'])assert(out.includes(t),'shows '+t);
assert(admin.includes("loadSignupAnswers(M);")&&admin.includes("rpc/coach_signup_answers"),'overview loads answers');
const sql=fs.readFileSync('supabase/migrations/20261214_signup_answers.sql','utf8');
assert(/public\.is_coach\(\)/.test(sql)&&/member_shares_with_coach/.test(sql)&&/revoke all on function public\.coach_signup_answers/.test(sql),'coach-only, consent-gated RPC');
// the effective definition is the later migration (every coach, any share setting): still coach-only, cycle data out, no anon access
const sql2=fs.readFileSync('supabase/migrations/20261214b_signup_answers_all_coaches.sql','utf8');
assert(/when public\.is_coach\(\) then/.test(sql2)&&/'cycleOn','cycleLen','periodStart','cycle','symptoms'/.test(sql2)&&/revoke all on function public\.coach_signup_answers\(uuid\) from public, anon;/.test(sql2)&&/grant execute on function public\.coach_signup_answers\(uuid\) to authenticated;/.test(sql2),'final RPC: coach-only, cycle data stripped, no anon');
console.log('Signup answers: saved at sign-up, filled on launch, allergies saved, coach panel labels passed');
