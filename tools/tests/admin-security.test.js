const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
(async()=>{
 const html=fs.readFileSync('web/admin.html','utf8');
 for(const role of ['active-coach','member','banned','deleted','status-error']){
  let rendered=0,note='',checks=[];const c={session:{user:{email:'fixture@example.invalid'}},location:{hash:''},state:{tab:'members'},rest:async(method,path)=>{checks.push(path);if(path.includes('account_status')){if(role==='status-error')throw Error('offline');return ['banned','deleted'].includes(role)?role:'active'}return role==='active-coach'},saveSession:v=>c.session=v,loginView:v=>note=v,render:()=>rendered++};vm.createContext(c);vm.runInContext(html.slice(html.indexOf('async function start(){'),html.indexOf('/* ---------- shell ---------- */')),c);await c.start();assert.equal(rendered,role==='active-coach'?1:0);if(role!=='active-coach')assert.equal(c.session,null);if(['banned','deleted','status-error'].includes(role))assert.equal(checks.length,1);
 }
 for(const change of ['logout','other-account']){
  let finish,saves=0;const c={session:{expires_at:0,refresh_token:'fixture-only'},auth:()=>new Promise(resolve=>finish=resolve),saveSession:()=>saves++,Date,Error};vm.createContext(c);vm.runInContext(html.slice(html.indexOf('var refreshing=null;'),html.indexOf('async function rest(')),c);const pending=c.token();c.session=change==='logout'?null:{refresh_token:'other-fixture'};finish({access_token:'fixture'});await assert.rejects(pending,/session changed/);assert.equal(saves,0);
 }
 assert(html.includes("await auth('logout',{},await token())"));assert(html.includes('state.users=null;state.member=null;loginView()'));
 console.log('Admin security passed: active coach access, member/ban/deletion/status-error denial, stale refresh rejection and logout cache reset.');
})().catch(e=>{console.error(e);process.exitCode=1});
