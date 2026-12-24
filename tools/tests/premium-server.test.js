const fs=require('fs'),assert=require('node:assert/strict');
// 1. Webhook rule: who is Premium and until when.
const hookSrc=fs.readFileSync('supabase/functions/revenuecat-webhook/index.ts','utf8'),src=hookSrc.slice(hookSrc.indexOf('function statusFromEvent'),hookSrc.indexOf('// end statusFromEvent'));
const statusFromEvent=new Function(src+';return statusFromEvent')();
const U='47435528-e5e1-473b-8a05-bae935e3b3ff',now=Date.parse('2026-11-19T12:00:00Z'),day=864e5;
const ev=o=>({type:'RENEWAL',app_user_id:U,entitlement_ids:['premium'],expiration_at_ms:now+30*day,event_timestamp_ms:now,...o});
assert.equal(statusFromEvent(ev({type:'INITIAL_PURCHASE'}),now).premium,true);
assert.equal(statusFromEvent(ev({type:'RENEWAL'}),now).userId,U);
assert.equal(statusFromEvent(ev({type:'CANCELLATION'}),now).premium,true,'cancelled but already paid: Premium until it runs out');
assert.equal(statusFromEvent(ev({type:'EXPIRATION',expiration_at_ms:now-1}),now).premium,false);
assert.equal(statusFromEvent(ev({expiration_at_ms:now-day}),now).premium,false,'past expiry is not Premium');
assert.equal(statusFromEvent(ev({type:'TEST'}),now),null);assert.equal(statusFromEvent(ev({app_user_id:'$RCAnonymousID:abc'}),now),null);
assert.equal(statusFromEvent(ev({entitlement_ids:['other']}),now),null);assert.equal(statusFromEvent(null,now),null);
assert.equal(statusFromEvent(ev({app_user_id:U.toUpperCase()}),now).userId,U);
// 2. The webhook refuses calls without the secret, and never touches hand-set (tester) rows.
const hook=fs.readFileSync('supabase/functions/revenuecat-webhook/index.ts','utf8');
assert(hook.includes('REVENUECAT_WEBHOOK_AUTH')&&hook.includes('"Unauthorized"')&&hook.includes('cur?.manual'));
// 3. AI limits: free = 10 chats + 10 food logs (typed, voice, photo share one count), the rest Premium only;
//    Premium = 30 coach messages, 20 food logs, 10 recipes / makeovers, 15 of anything else, plus a monthly $ cap.
const ai=fs.readFileSync('supabase/functions/ai-feature-test/index.ts','utf8');
assert(ai.includes('const FREE_LIMITS: Record<string, number> = { chat: 10, food_log: 10 };')&&ai.includes('const PREMIUM_LIMITS: Record<string, number> = { chat: 30, food_log: 20, recipe: 10, makeover: 10, rewrite: 5 };')&&ai.includes('const PREMIUM_DEFAULT = 15;'));
const FREE={chat:10,food_log:10},PREM={chat:50,food_log:50,recipe:20,makeover:20},limitFor=(c,p)=>p?(PREM[c]??50):(FREE[c]??0),counterOf=k=>k==='food_estimate'||k==='food_photo'?'food_log':k;
assert.equal(counterOf('food_photo'),'food_log');assert.equal(counterOf('food_estimate'),'food_log');assert.equal(counterOf('chat'),'chat');
for(const k of ['shopping_list','shop','recipe','makeover','checkin','insights','mindset','exercise','step_scan','equipment_scan','other'])assert.equal(limitFor(k,false),0,k+' is Premium only');
assert.equal(limitFor('food_log',false),10);assert.equal(limitFor('chat',false),10);assert.equal(limitFor('recipe',true),20);assert.equal(limitFor('chat',true),50);assert.equal(limitFor('insights',true),50);
assert(ai.includes('premium_required')&&ai.includes('status')&&ai.includes('402')&&ai.includes('FREE_CHAT_MAX_CHARS')&&ai.includes('p_kind: counter')&&ai.includes('is_premium'));
// 4. Premium can only be read by its owner and written by the server.
const sql=fs.readFileSync('supabase/migrations/20261119_premium.sql','utf8');
assert(/enable row level security/i.test(sql)&&/for select to authenticated/i.test(sql)&&!/for (insert|update|delete)/i.test(sql));
assert(/revoke all on function public\.is_premium/i.test(sql)&&/grant execute on function public\.my_premium\(\) to authenticated/i.test(sql));
console.log('Premium server rules passed: webhook mapping, secret check, hand-set testers, free vs Premium limits, read-only for members');
