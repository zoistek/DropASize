const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const gate=fs.readFileSync('web/gate.js','utf8');
const slice=(a,b)=>{const i=gate.indexOf(a),j=gate.indexOf(b,i);assert(i>=0&&j>i,'found '+a);return gate.slice(i,j)};
const tick=()=>new Promise(r=>setImmediate(r));
function phone(){
  const store=new Map();
  const ls={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k),clear:()=>store.clear()};
  const ctx={store,opened:[],premium:false,today:'2026-11-19',localStorage:ls,JSON,setTimeout:f=>f(),Error,Promise,
    window:{ReactNativeWebView:{postMessage(){}},ntOpenPaywall:o=>ctx.opened.push(o)},
    lsGet:k=>ls.getItem(k),lsSet:(k,v)=>ls.setItem(k,v),lsDel:k=>ls.removeItem(k),
    rest:async(m,p)=>{if(p!=='rpc/my_premium')throw Error('unexpected '+p);return ctx.premium}};
  ctx.locDay=()=>ctx.today;
  vm.createContext(ctx);
  vm.runInContext(slice('  function wipeLocal()','\n',),ctx);
  vm.runInContext(slice('  function paywallDue(','  function startApp(){'),ctx);
  return ctx;
}
(async()=>{
  // 1. sign-up / first log in: shows once
  let p=phone();p.session={user:{id:'user-a'}};vm.runInContext('session=this.session',p);
  await vm.runInContext('dailyPaywall()',p);assert.equal(p.opened.length,1);assert.equal(p.opened[0].welcome,true);
  // 2. same day again (app reopened, or logged out and back in): not again
  await vm.runInContext('dailyPaywall()',p);assert.equal(p.opened.length,1);
  vm.runInContext('wipeLocal()',p);assert(p.store.has('ntpaywall'),'logging out keeps the once-a-day note');
  await vm.runInContext('dailyPaywall()',p);assert.equal(p.opened.length,1,'log out + log in the same day: no second popup');
  // 3. next day: once more
  p.today='2026-11-20';await vm.runInContext('dailyPaywall()',p);await vm.runInContext('dailyPaywall()',p);assert.equal(p.opened.length,2);
  // 4. a different account on the same phone gets its own popup
  p.session={user:{id:'user-b'}};vm.runInContext('session=this.session',p);await vm.runInContext('dailyPaywall()',p);assert.equal(p.opened.length,3);
  // 5. Premium members never see it; logged out or website: never
  p=phone();p.premium=true;p.session={user:{id:'user-a'}};vm.runInContext('session=this.session',p);await vm.runInContext('dailyPaywall()',p);assert.equal(p.opened.length,0);assert(!p.store.has('ntpaywall'));
  p=phone();p.session=null;vm.runInContext('session=this.session',p);await vm.runInContext('dailyPaywall()',p);assert.equal(p.opened.length,0);
  p=phone();delete p.window.ReactNativeWebView;p.session={user:{id:'user-a'}};vm.runInContext('session=this.session',p);await vm.runInContext('dailyPaywall()',p);assert.equal(p.opened.length,0);
  // 6. log out: flushes, tells the server, wipes the phone (keeps the popup note), clears reminders, reloads
  p=phone();p.store.set('nt:food-log-2026-11-19','[1]');p.store.set('ntpaywall','{"user-a":"2026-11-19"}');
  const log=[];Object.assign(p,{session:{user:{id:'user-a'}},flush:async()=>log.push('flush'),authCall:async c=>log.push('server '+c),token:async()=>'t',saveSession:s=>log.push('session '+s),reloadApp:()=>log.push('reload'),dirty:{}});
  p.window.ReactNativeWebView.postMessage=m=>log.push('native '+JSON.parse(m).type);
  vm.runInContext('session=this.session;var dirty={};'+slice('  window.ntSignOut=async function(){','  window.ntDeleteServerData'),p);
  await p.window.ntSignOut();
  assert.deepEqual(log,['flush','server logout','session null','native private-reset','reload']);
  assert(!p.store.has('nt:food-log-2026-11-19'),'data wiped');assert(p.store.has('ntpaywall'),'popup note kept');
  assert(gate.includes('setTimeout(dailyPaywall,1500)'),'startApp schedules the popup');
  // 7. the popup offers the free plan and shows the new plan wording
  const html=fs.readFileSync('web/index.html','utf8'),src=html.match(/<script type="text\/plain" id="nt-app">([\s\S]*?)<\/script>/)[1];
  const card=src.slice(src.indexOf('/* DropASize Premium: the paywall'),src.indexOf('/* Account sheet'));
  let states=[],i=0,effects=[];const R={Fragment:'f',createElement:(t,pr,...k)=>({t,p:pr||{},k:k.flat(Infinity).filter(x=>x!==null&&x!==undefined&&x!==false)}),useState:v=>{const k=i++;if(!(k in states))states[k]=v;return[states[k],x=>states[k]=x]},useEffect:f=>effects.push(f)};
  const ui={React:R,window:{},Event:class{constructor(n){this.type=n}},Date,String,Object};ui.window.addEventListener=(n,f)=>ui.listener=f;ui.window.removeEventListener=()=>{};ui.window.dispatchEvent=()=>ui.listener&&ui.listener();
  vm.createContext(ui);vm.runInContext(card,ui);
  const text=n=>typeof n==='object'&&n?(n.k||[]).map(text).join(''):String(n??'');
  const all=(n,f)=>!n||typeof n!=='object'?[]:[...(f(n)?[n]:[]),...(n.k||[]).flatMap(c=>all(c,f))];
  ui.window.ntOpenPaywall({welcome:true});       // asked for before the app finished loading
  i=0;assert.equal(ui.NtPaywallHost(),null);effects.forEach(f=>f());effects=[];
  i=0;let tree=ui.NtPaywallHost();assert(text(tree).includes('Welcome! Try Premium'),'opens on mount with the welcome line');
  const cardNode=all(tree,n=>n.t===ui.NtPremiumCard)[0];assert(cardNode&&cardNode.p.onSkip,'free option offered');
  states=[];i=0;effects=[];const cardTree=ui.NtPremiumCard(cardNode.p);
  assert(text(cardTree).includes('Continue with the free plan')&&text(cardTree).includes('10 AI food logs and 10 short coach chats')&&text(cardTree).includes('20 AI recipes a day'));
  console.log('Daily Premium popup passed: once a day per account (survives log out), new day/new account, never for Premium or outside the app, free-plan button; log out flow intact');
})().catch(e=>{console.error(e);process.exitCode=1});
