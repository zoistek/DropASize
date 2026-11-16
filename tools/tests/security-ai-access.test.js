const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),{stripTypeScriptTypes}=require('node:module');
(async()=>{
 for(const name of ['ai','ai-test','ai-feature-test'])for(const state of ['anonymous','banned','deleted','status-error']){
  let handler,calls=0;const client={auth:{getUser:async()=>({data:{user:state==='anonymous'?null:{id:'disposable'}}})},rpc:async()=>({data:state,error:state==='status-error'?Error('offline'):null})};
  const ctx={createClient:()=>client,Deno:{env:{get:()=>''},serve:fn=>handler=fn},Request,Response,console,fetch:async()=>{calls++;throw Error('Provider must not be called')}};vm.createContext(ctx);vm.runInContext(stripTypeScriptTypes(fs.readFileSync('supabase/functions/'+name+'/index.ts','utf8').replace(/^import .*;\n/gm,'')),ctx);
  const response=await handler(new Request('https://test.invalid',{method:'POST',body:JSON.stringify({messages:[{role:'user',content:'fixture'}]})}));assert.equal(response.status,state==='anonymous'?401:state==='status-error'?503:403,name+' '+state);assert.equal(calls,0);
 }
 console.log('All three AI entry points reject banned/deleted/anonymous callers and fail closed when status is unavailable, before provider access.');
})().catch(e=>{console.error(e);process.exitCode=1});
