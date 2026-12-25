// node tools/tests/ai-feature-limits.test.js: runs the real handler against mocked services.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),{stripTypeScriptTypes}=require('node:module');
let source=fs.readFileSync(__dirname+'/../../supabase/functions/ai-feature-test/index.ts','utf8').replace(/^import .*;\n/gm,'');
source=stripTypeScriptTypes(source);
let handler,user='member-a',fail=false,apiCalls=0,active=true,premiumDown=false;const premiumUsers=new Set(),monthLeft=new Map(),monthAdds=[];
const counts=new Map(),mockClient={auth:{getUser:async()=>({data:{user:user?{id:user}:null}})},rpc:async(name,p)=>{
 if(name==='account_status')return {data:active?'active':'banned'};
 if(name==='ai_gate')return {data:{paused:false,burst_ok:true}};
 if(name==='ai_spend_add'||name==='ai_limit_for')return {data:null};
 if(name==='ai_month_left')return {data:monthLeft.has(p.p_user)?monthLeft.get(p.p_user):null};
 if(name==='ai_month_add'){monthAdds.push(p);return {data:null}}
 if(name==='is_premium')return premiumDown?{error:{message:'db down'}}:{data:premiumUsers.has(p.p_user)};
 const key=user+':'+p.p_kind,n=counts.get(key)||0;
 if(name==='ai_feature_take'){if(n>=p.p_limit)return {data:-1};counts.set(key,n+1);return {data:n+1}}
 if(name==='ai_feature_refund'){counts.set(key,Math.max(0,n-1));return {data:null}}
 throw Error('Unexpected RPC '+name);
}};
const ctx={createClient:()=>mockClient,Deno:{env:{get:k=>({OPENAI_API_KEY:'test-only',OPENAI_MODEL:'test-model'}[k]||'test')},serve:fn=>handler=fn},Response,Request,console,fetch:async(url)=>{
 if(url.includes('/moderations'))return Response.json({results:[{categories:{}}]});apiCalls++;
 if(fail)return Response.json({error:'offline'},{status:503});
 return Response.json({id:'answer',choices:[{message:{content:'{"heading":"Saved meal"}'},finish_reason:'stop'}]});
}};vm.createContext(ctx);vm.runInContext(source,ctx);
const build=prompt=>handler(new Request('https://test/ai',{method:'POST',body:JSON.stringify({messages:[{role:'user',content:prompt}],max_tokens:1000})}));
(async()=>{
 const premiumOnly={shopping_list:'[DropASize:shopping_list] Make list',shop:'[DropASize:shop] Takeaway',recipe:'Create ONE simple high-protein home recipe',makeover:'You are a nutrition coach. Here is the current recipe',checkin:'You are a warm, supportive weight-loss coach',insights:'You are a warm UK weight-loss coach',mindset:'You are a warm, wise weight-loss mindset coach',exercise:'Teach a woman how to do the exercise',step_scan:'This is a photo or screenshot of a fitness tracker',equipment_scan:"This is a photo of someone's home workout equipment",other:'An unknown new feature'};
 const estimate='You are a nutrition coach in the UK. A client just ate',photo='This is a photo of food or a meal';
 // FREE account
 for(const [kind,prompt] of Object.entries(premiumOnly)){
   const before=apiCalls,r=await build(prompt),j=await r.json();
   assert.equal(r.status,402,kind+' is Premium only');assert.equal(j.error.type,'premium_required',kind);assert(/Upgrade to Premium/.test(j.error.message),'tells a free account to upgrade');assert.equal(r.headers.get('x-ai-premium'),'0');
   assert.equal(apiCalls,before,kind+' must not reach the AI provider');assert(!counts.has('member-a:'+kind),kind+' must not use up any allowance');
 }
 // food logging: typed/voice estimates and photos share ONE allowance of 10
 for(let n=0;n<6;n++){const r=await build(estimate);assert.equal(r.status,200);assert.equal(r.headers.get('x-ai-kind'),'food_log');assert.equal(r.headers.get('x-ai-limit'),'10')}
 for(let n=0;n<4;n++){const r=await build(photo);assert.equal(r.status,200);assert.equal(r.headers.get('x-ai-kind'),'food_log')}
 let r=await build(estimate),j=await r.json();assert.equal(r.status,429);assert.equal(j.error.type,'daily_limit');assert.equal(r.headers.get('x-ai-premium'),'0');assert(/Upgrade to Premium for 20 a day/.test(j.error.message));assert.equal((await build(photo)).status,429,'photo counts too');
 // coach chat: 10 a day, short messages only
 for(let n=0;n<10;n++)assert.equal((await build('Her message: help with lunch')).status,200);
 assert.equal((await build('Her message: another question')).status,429);
 user='member-c';r=await build('Her message: '+'x'.repeat(700));j=await r.json();assert.equal(r.status,400);assert.equal(j.error.type,'chat_too_long');assert.equal(counts.get('member-c:chat')||0,0,'a refused long chat costs nothing');
 // Shop modes still map to one bucket, the weekly shopping list to another
 assert.equal(ctx.kindOf([{content:'[DropASize:shop] My day'}]),'shop');assert.equal(ctx.kindOf([{content:'[DropASize:shop] Takeaway'}]),'shop');assert.equal(ctx.kindOf([{content:'[DropASize:shopping_list] Week list'}]),'shopping_list');
 // PREMIUM account: 10 recipes and 10 makeovers, 30 coach messages, 20 food logs, 15 of everything else
 user='member-p';premiumUsers.add('member-p');
 const allowance={recipe:10,makeover:10,food_log:20};
 for(const [kind,prompt] of Object.entries({...premiumOnly,food_log:estimate})){
   const n=allowance[kind]||15,results=await Promise.all(Array.from({length:n},()=>build(prompt)));
   assert(results.every(x=>x.status===200),kind);assert(results.every(x=>x.headers.get('x-ai-premium')==='1'));
   assert.equal((await build(prompt)).status,429,kind+' request '+(n+1));
 }
 for(let n=0;n<30;n++)assert.equal((await build('Her message: help with lunch')).status,200);assert.equal((await build('Her message: more')).status,429);
 assert.equal((await build('Her message: '+'x'.repeat(700))).status===400,false,'Premium chats may be long');
 // monthly $ cap: every answer adds its cost; a member with nothing left is stopped before the AI is called, coaches (null) never are
 assert(monthAdds.length>0&&monthAdds.every(a=>a.p_user&&a.p_usd>=0),'every answer adds to the month');
 user='member-m';premiumUsers.add('member-m');monthLeft.set('member-m',0);const beforeCap=apiCalls;r=await build('Her message: hi');j=await r.json();
 assert.equal(r.status,429);assert.equal(j.error.type,'monthly_limit');assert.equal(j.error.message,"You've used this month's AI allowance. It resets on the 1st.");assert.equal(apiCalls,beforeCap);assert.equal(counts.get('member-m:chat')||0,0,'a capped request uses no daily allowance');
 monthLeft.set('member-m',0.5);assert.equal((await build('Her message: hi')).status,200);monthLeft.delete('member-m');
 // failures refund the right allowance
 user='member-b';assert.equal((await build(estimate)).status,200);fail=true;assert.equal((await build(photo)).status,502);assert.equal(counts.get('member-b:food_log'),1,'a failed photo scan gives its food log back');fail=false;
 // Premium lookup trouble: ask to retry, never silently downgrade or upgrade
 premiumDown=true;assert.equal((await build(estimate)).status,503);premiumDown=false;
 active=false;const callsBeforeBan=apiCalls;assert.equal((await build('blocked request')).status,403);assert.equal(apiCalls,callsBeforeBan);active=true;
 user=null;assert.equal((await build('no login')).status,401);
 const gate=fs.readFileSync(__dirname+'/../../web/gate.js','utf8');assert(gate.includes("SB_URL+'/functions/v1/ai-feature-test'"));
 const app=fs.readFileSync(__dirname+'/../../web/index.html','utf8');assert(app.includes('Free: 10 Coach chats a day. Premium: 30.'),'chat screen shows the free 10 a day');assert(!app.includes('20 Coach messages per account'),'old 20 a day copy is gone');
 console.log('Feature limits passed: free = 10 food logs + 10 short chats and "upgrade" for everything else; Premium = 30 chats, 20 food logs, 10 recipes, 15 of the rest, $ cap a month; refunds, retry on lookup trouble, authentication');
})().catch(e=>{console.error(e);process.exitCode=1});
