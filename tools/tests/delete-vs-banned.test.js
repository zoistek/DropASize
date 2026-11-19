const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const gate=fs.readFileSync('web/gate.js','utf8');
const code=gate.slice(gate.indexOf('  var deleting=false;'),gate.indexOf('setInterval(checkStillExists,30000);')+'setInterval(checkStillExists,30000);'.length);
const tick=()=>new Promise(r=>setImmediate(r));
function make(status){
  const store={},log={reloads:0};let release;
  const ctx={window:{addEventListener(){}},document:{addEventListener(){}},setInterval(){},setTimeout:(f)=>{ctx.later=f;return 1},
    session:{access_token:'t',user:{id:'u'}},SB_URL:'https://x',SB_KEY:'k',dirty:{},saveDirty(){},saveSession(){},token:async()=>'t',
    lsSet:(k,v)=>store[k]=v,lsDel:k=>delete store[k],lsGet:k=>store[k]??null,reloadApp:()=>log.reloads++,Error,JSON,
    localStorage:{clear(){for(const k in store)delete store[k]}},
    wipeLocal(){const keep=store.ntpaywall;for(const k in store)delete store[k];if(keep)store.ntpaywall=keep},
    realFetch:async url=>{if(url.includes('/functions/v1/delete-account')){await new Promise(r=>release=r);return {ok:true}}
      if(url.includes('account_status'))return {ok:true,json:async()=>status};return {status:200,text:async()=>''}}};
  vm.createContext(ctx);vm.runInContext(code,ctx);
  return {ctx,store,log,finish:()=>release()};
}
(async()=>{
  // 1. while the app is deleting the account the server briefly reports "banned": that must be ignored
  let t=make('banned');const del=t.ctx.window.ntDeleteServerData();await tick();
  await vm.runInContext('checkStillExists()',t.ctx);assert.equal(t.log.reloads,0,'no reload during delete');assert(!t.store.ntbannotice,'no banned notice during delete');
  t.finish();await del;t.ctx.later();assert.equal(t.store.ntdeletednotice,'1','after delete: deleted notice');assert(!t.store.ntbannotice);assert.equal(t.log.reloads,1);
  // 2. account deleted elsewhere: deleted notice, never the banned one
  t=make('deleted');await vm.runInContext('checkStillExists()',t.ctx);assert.equal(t.store.ntdeletednotice,'1');assert(!t.store.ntbannotice);assert.equal(t.log.reloads,1);
  // 3. a real ban still shows the banned notice
  t=make('banned');await vm.runInContext('checkStillExists()',t.ctx);assert.equal(t.store.ntbannotice,'1');assert(!t.store.ntdeletednotice);
  // 4. the login screen words them differently
  const del1=gate.match(/ntdeletednotice'\)==='1'\)\{lsDel\('ntdeletednotice'\);showLogin\('([^']+)'/),ban=gate.match(/ntbannotice'\)==='1'\)\{showLogin\('([^']+)'/);
  assert(del1&&ban&&del1[1]!==ban[1]&&/deleted/i.test(del1[1])&&!/banned/i.test(del1[1]));
  console.log('Delete vs banned passed: delete in progress never reads as banned, deleted accounts get their own message, real bans keep theirs');
})().catch(e=>{console.error(e);process.exitCode=1});
