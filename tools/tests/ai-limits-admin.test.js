// AI limits from the admin panel (ai_limit_for) win over the built-in ones; a DB failure falls back to the built-in ones.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),{stripTypeScriptTypes}=require('node:module');
const source=stripTypeScriptTypes(fs.readFileSync(__dirname+'/../../supabase/functions/ai-feature-test/index.ts','utf8').replace(/^import .*;\n/gm,''));
let handler,dbLimit=null,dbDown=false;const used=new Map(),asked=[];
const mock={auth:{getUser:async()=>({data:{user:{id:'m1'}}})},rpc:async(name,p)=>{
 if(name==='account_status')return {data:'active'};if(name==='ai_gate')return {data:{paused:false,burst_ok:true}};
 if(name==='is_premium')return {data:false};if(name==='ai_spend_add'||name==='ai_feature_refund'||name==='ai_month_left'||name==='ai_month_add')return {data:null};
 if(name==='ai_limit_for'){asked.push(p);return dbDown?{error:{message:'down'}}:{data:dbLimit}}
 if(name==='ai_feature_take'){const n=used.get(p.p_kind)||0;if(n>=p.p_limit)return {data:-1};used.set(p.p_kind,n+1);return {data:n+1}}
 throw Error('Unexpected RPC '+name)}};
const ctx={createClient:()=>mock,Deno:{env:{get:k=>({OPENAI_API_KEY:'x',OPENAI_MODEL:'m'}[k]||'x')},serve:f=>handler=f},Response,Request,console:{log(){},error(){}},
 fetch:async u=>u.includes('/moderations')?Response.json({results:[{categories:{}}]}):Response.json({id:'a',choices:[{message:{content:'ok'},finish_reason:'stop'}]})};
vm.createContext(ctx);vm.runInContext(source,ctx);
const call=t=>handler(new Request('https://t/ai',{method:'POST',body:JSON.stringify({messages:[{role:'user',content:t}]})}));
const recipe='Create ONE simple high-protein home recipe';
(async()=>{
 // free member, recipe is Premium-only by default; the admin gave this member 2 a day
 dbLimit=2;assert.equal((await call(recipe)).status,200);assert.equal((await call(recipe)).status,200);
 const r=await call(recipe),rm=(await r.json()).error;assert.equal(r.status,429);assert.equal(rm.type,'daily_limit');assert(/today's 2 recipe builds/.test(rm.message));assert(!/Upgrade/.test(rm.message),'own limit: upgrading would not help');
 assert.deepEqual({...asked[0]},{p_user:'m1',p_kind:'recipe',p_premium:false});
 // admin sets 0 for this member: turned off, no upgrade pitch
 dbLimit=0;const o=await call(recipe),om=(await o.json()).error;assert.equal(o.status,403);assert.equal(om.type,'feature_off');assert(/Recipe builds are turned off/.test(om.message));
 // nothing set / DB down: built-in limits (free recipe = 0, free chat = 10)
 dbLimit=null;assert.equal((await call(recipe)).status,402);
 dbDown=true;const c=await call('Her message: hi');assert.equal(c.status,200);assert.equal(c.headers.get('x-ai-limit'),'10');
 console.log('ai-limits-admin ok');
})().catch(e=>{console.error(e);process.exit(1)});
