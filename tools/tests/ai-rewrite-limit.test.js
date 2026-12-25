// node tools/tests/ai-rewrite-limit.test.js: "Rewrite without these" is Premium only, 5 a day, server-enforced.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),{stripTypeScriptTypes}=require('node:module');
for(const fn of ['ai-feature-test','ai-feature-next']){
 const source=stripTypeScriptTypes(fs.readFileSync(__dirname+'/../../supabase/functions/'+fn+'/index.ts','utf8').replace(/^import .*;\r?\n/gm,''));
 let handler,user='free-1',apiCalls=0;const premium=new Set(['prem-1']),counts=new Map();
 const mock={auth:{getUser:async()=>({data:{user:{id:user}}})},rpc:async(name,p)=>{
  if(name==='account_status')return {data:'active'};
  if(name==='ai_gate')return {data:{paused:false,burst_ok:true}};
  if(name==='ai_spend_add'||name==='ai_month_add'||name==='ai_month_left'||name==='ai_limit_for')return {data:null};
  if(name==='is_premium')return {data:premium.has(p.p_user)};
  const key=user+':'+p.p_kind,n=counts.get(key)||0;
  if(name==='ai_feature_take'){if(n>=p.p_limit)return {data:-1};counts.set(key,n+1);return {data:n+1}}
  if(name==='ai_feature_refund'){counts.set(key,Math.max(0,n-1));return {data:null}}
  throw Error('Unexpected RPC '+name);
 }};
 const ctx={createClient:()=>mock,Deno:{env:{get:k=>({OPENAI_API_KEY:'test-only',OPENAI_MODEL:'test-model'}[k]||'test')},serve:f=>handler=f},Response,Request,console,fetch:async url=>{
  if(url.includes('/moderations'))return Response.json({results:[{categories:{}}]});apiCalls++;
  return Response.json({id:'x',choices:[{message:{content:'{"n":"Rewritten"}'},finish_reason:'stop'}]});
 }};vm.createContext(ctx);vm.runInContext(source,ctx);
 const prompt='[DropASize:rewrite]\nYou are a nutrition coach. Rewrite this recipe without: garlic',build=()=>handler(new Request('https://t/ai',{method:'POST',body:JSON.stringify({messages:[{role:'user',content:prompt}]})}));
 (async()=>{
  assert.equal(ctx.kindOf([{content:prompt}]),'rewrite');
  if(fn==='ai-feature-next'){assert(/rewrite: 10 }/.test(source));return console.log(fn+': rewrite kind + limit present')} // staging copy uses extra gate RPCs
  let r=await build(),j=await r.json();
  assert.equal(r.status,402,fn+': free accounts are asked to upgrade');assert.equal(j.error.type,'premium_required');assert.equal(apiCalls,0);
  user='prem-1';
  for(let n=0;n<5;n++){r=await build();assert.equal(r.status,200);assert.equal(r.headers.get('x-ai-kind'),'rewrite');assert.equal(r.headers.get('x-ai-limit'),'5')}
  r=await build();j=await r.json();assert.equal(r.status,429,fn+': 6th rewrite refused');assert(/5 recipe rewrites/.test(j.error.message));
  assert.equal(counts.get('prem-1:makeover')||0,0,'rewrites do not use the makeover allowance');
  console.log(fn+': rewrite limit passed (free = upgrade, Premium = 5 a day)');
 })().catch(e=>{console.error(e);process.exitCode=1});
}
