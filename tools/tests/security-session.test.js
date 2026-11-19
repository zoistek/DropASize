const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
(async()=>{
 const gate=fs.readFileSync('web/gate.js','utf8'),app=fs.readFileSync('App.js','utf8');
 let source=gate.slice(gate.indexOf('  function lsGet(k)'),gate.indexOf('  /* ---------- auth'))+gate.slice(gate.indexOf('  window.ntSignOut=async function(){'),gate.indexOf('  window.ntDeleteServerData='));
 for(const offline of [false,true]){
  let cleared=false,signedOut=false,reloaded=false,sent=[];
  const ctx={window:{ReactNativeWebView:{postMessage:s=>sent.push(JSON.parse(s))}},session:{access_token:'mock'},dirty:{profile:true},flush:async()=>{},token:async()=> 'mock',authCall:async()=>{if(offline)throw Error('offline')},saveSession:x=>{signedOut=x===null},localStorage:{clear:()=>cleared=true},reloadApp:()=>{reloaded=true},JSON};vm.createContext(ctx);vm.runInContext(source,ctx);await ctx.window.ntSignOut();assert(cleared&&signedOut&&reloaded);assert.equal(Object.keys(ctx.dirty).length,0);assert.deepEqual(sent,[{type:'private-reset',id:'logout'}]);
 }
 for(const change of ['logout','new-account']){
  let finish,saves=0;const c={session:{refresh_token:'mock-refresh',expires_at:0},authCall:()=>new Promise(resolve=>finish=resolve),saveSession:()=>saves++,Date,Error};vm.createContext(c);vm.runInContext(gate.slice(gate.indexOf('  var refreshing=null;'),gate.indexOf('  async function rest(')),c);const pending=c.token();c.session=change==='logout'?null:{refresh_token:'other',expires_at:0};finish({access_token:'fixture'});await assert.rejects(pending,/session changed/);assert.equal(saves,0);
 }
 const ctx={BASE_URL:'https://app.nourishthrive.local/'};vm.createContext(ctx);vm.runInContext(app.slice(app.indexOf('function isOwnPage('),app.indexOf('// Reminders')),ctx);
 for(const url of ['https://app.nourishthrive.local','https://app.nourishthrive.local/','https://app.nourishthrive.local/#profile','about:blank'])assert(ctx.isOwnPage(url));
 for(const url of [undefined,'','https://evil.invalid/','https://app.nourishthrive.local.evil.invalid/','data:text/html,<script>bad</script>','blob:https://evil.invalid/uuid','javascript:bad()'])assert(!ctx.isOwnPage(url),String(url));
 const code=app.slice(app.indexOf('async function handleMessage('),app.indexOf('export default function App('));let cancelled=0;
 const bridge={Notifications:{cancelAllScheduledNotificationsAsync:async()=>cancelled++},JSON};vm.createContext(bridge);vm.runInContext(code,bridge);await bridge.handleMessage(JSON.stringify({type:'private-reset',id:'logout'}),null,()=>{});assert.equal(cancelled,1);
 assert(app.includes('if (!isOwnPage(e.nativeEvent.url)) return;'));assert(app.includes('allowFileAccess={false}'));assert(app.includes('mixedContentMode="never"'));assert.equal(JSON.parse(fs.readFileSync('app.json')).expo.android.allowBackup,false);
 console.log('Security session checks passed: offline/online logout clears cache, cancels reminders; untrusted bridge origins and navigation denied; cloud backup disabled.');
})().catch(e=>{console.error(e);process.exitCode=1});
