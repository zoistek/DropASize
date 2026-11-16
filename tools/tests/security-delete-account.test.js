const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),{stripTypeScriptTypes}=require('node:module');
const source=stripTypeScriptTypes(fs.readFileSync('supabase/functions/delete-account/index.ts','utf8').replace(/^import .*;\n/gm,''));
function fixture(fail='',user='disposable'){
 const state={files:Array.from({length:1002},(_,i)=>'disposable/'+i+'.jpg').concat('disposable/nested/photo.jpg'),deleted:false,events:[],target:null};
 const result=(op,data)=>fail===op?{error:Error(op),data:null}:{error:null,data};
 const chain={delete(){state.events.push('shared-delete');return this},select(){return this},update(){state.events.push('squads-update');return this},eq(){return this},maybeSingle:async()=>result('squads-read',{data:{members:{disposable:'a'}}}),then(resolve){resolve(result(state.events.at(-1),null))}};
 const admin={rpc:async()=>{state.events.push('revoke');return result('revoke',null)},from:()=>chain,storage:{from:()=>({list:async prefix=>{
  const children=new Map();for(const name of state.files){if(!name.startsWith(prefix+'/'))continue;const tail=name.slice(prefix.length+1),head=tail.split('/')[0];children.set(head,{name:head,id:tail.includes('/')?null:head})}return result('list',[...children.values()].slice(0,1000))},remove:async paths=>{if(fail!=='remove')state.files=state.files.filter(x=>!paths.includes(x));return result('remove',null)}})},auth:{admin:{updateUserById:async()=>{state.events.push('ban');return result('ban',{})},deleteUser:async uid=>{state.target=uid;if(fail!=='auth-delete')state.deleted=true;state.events.push('auth-delete');return result('auth-delete',{})}}}};
 let handler;const context={createClient:(url,key,opts)=>opts?{auth:{getUser:async()=>({data:{user:user?{id:user}:null}})}}:admin,Deno:{env:{get:()=>''},serve:fn=>handler=fn},Request,Response,console:{log(){},error(){}}};vm.createContext(context);vm.runInContext(source,context);
 return {state,call:async()=>handler(new Request('https://test.invalid',{method:'POST',body:JSON.stringify({user_id:'someone-else'})}))};
}
(async()=>{
 let f=fixture();assert.equal((await f.call()).status,200);assert(f.state.deleted);assert.equal(f.state.target,'disposable');assert.equal(f.state.files.length,0);assert.deepEqual(f.state.events.slice(0,2),['ban','revoke']);
 for(const op of ['ban','revoke','list','remove','shared-delete','squads-read','squads-update','auth-delete']){f=fixture(op);assert.equal((await f.call()).status,500,op);assert(!f.state.deleted,op)}
 f=fixture('',null);assert.equal((await f.call()).status,401);assert.equal(f.state.events.length,0);
 console.log('Deletion checks passed: caller-only deletion, pre-cleanup session revocation, >1000 files and nested folders, every cleanup failure blocks success. Only mocked disposable data used.');
})().catch(e=>{console.error(e);process.exitCode=1});
