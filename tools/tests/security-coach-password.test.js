const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),{stripTypeScriptTypes}=require('node:module');
const code=stripTypeScriptTypes(fs.readFileSync('supabase/functions/coach-account/index.ts','utf8').replace(/^import .*;\n/gm,''));
function fixture({active='active',coach=true,main=false,target='member',statusError=false}={}){
 let handler;const state={changed:0,revoked:0};
 const chain={select(){return this},eq(){return this},maybeSingle:async()=>({data:{role:target}})};
 const caller={auth:{getUser:async()=>({data:{user:{id:'actor'}}})},rpc:async name=>({data:name==='account_status'?active:name==='is_coach'?coach:main,error:statusError&&name==='account_status'?Error('offline'):null})};
 const admin={from:()=>chain,rpc:async()=>{state.revoked++;return{}},auth:{admin:{updateUserById:async()=>{state.changed++;return{}}}}};
 const c={createClient:(u,k,o)=>o?caller:admin,Deno:{env:{get:()=>''},serve:h=>handler=h},Request,Response,console:{log(){},error(){}}};vm.createContext(c);vm.runInContext(code,c);
 return {state,call:()=>handler(new Request('https://test.invalid',{method:'POST',body:JSON.stringify({action:'set_password',user_id:'11111111-1111-4111-8111-111111111111',password:'disposable-fixture-only'})}))};
}
(async()=>{
 for(const config of [{active:'banned'},{active:'deleted'},{coach:false},{target:'coach'},{}]){const f=fixture(config);assert.equal((await f.call()).status,403);assert.equal(f.state.changed,0)} // {}: a regular coach can't reset a member either
 let f=fixture({statusError:true});assert.equal((await f.call()).status,503);assert.equal(f.state.changed,0);
 for(const config of [{main:true},{target:'coach',main:true}]){f=fixture(config);assert.equal((await f.call()).status,200);assert.equal(f.state.changed,1);assert.equal(f.state.revoked,1)}
 console.log('Coach password checks passed: active server role, main-admin-only coach reset, target checks and refresh-session revocation; no real credentials changed.');
})().catch(e=>{console.error(e);process.exitCode=1});
