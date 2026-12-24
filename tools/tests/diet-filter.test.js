// node tools/tests/diet-filter.test.js [file=web/index.html]: 004 FR-13, diet + allergies hide clashing recipes (app) and reach the AI (server).
const fs=require('fs'),vm=require('vm'),assert=require('assert'),{stripTypeScriptTypes}=require('node:module');
const html=fs.readFileSync(process.argv[2]||__dirname+'/../../web/index.html','utf8');
const m=html.match(/\/\*ntDiet\{\*\/([\s\S]*?)\/\*\}ntDiet\*\//);assert(m,'ntDietOk is in the app (tools/redesign/92-food-recipes.js applied)');
const window={__ntAllergy:''};const ok=new Function('window',m[1]+';return ntDietOk')(window);
const r=(n,...ing)=>({n,ing});
const bacon=r('Bacon and egg muffin','2 rashers bacon','1 egg'),chicken=r('Chicken stir fry','150g chicken breast','1 pepper'),
  wine=r('Mushroom risotto','100ml white wine','80g arborio rice'),cheese=r('Cheese omelette','2 eggs','30g cheddar'),
  oatMilk=r('Overnight oats','200ml oat milk','40g oats'),dal=r('Red lentil dal','80g red lentils','1 onion','spinach'),
  coach={n:'Bowl',ing:[['Chicken breast',150],['Basmati rice',60]]},satay=r('Satay tofu','2 tbsp peanut butter','tofu'),wv=r('Salad','1 tbsp red wine vinegar','lettuce');
assert.equal(ok(bacon,'halal'),false,'halal -> no pork');assert.equal(ok(wine,'halal'),false,'halal -> no alcohol');assert.equal(ok(chicken,'halal'),true,'halal chicken is fine');assert.equal(ok(wv,'halal'),true,'wine vinegar is not wine');
assert.equal(ok(chicken,'vegetarian'),false,'vegetarian -> no chicken');assert.equal(ok(coach,'vegetarian'),false,'coach meals too');assert.equal(ok(dal,'vegetarian'),true);
assert.equal(ok(cheese,'no restrictions lactose'),false,'lactose -> no dairy');assert.equal(ok(oatMilk,'dairy-free'),true,'oat milk is not dairy');assert.equal(ok(cheese,'vegan'),false,'vegan -> no eggs/dairy');
assert.equal(ok(satay,'no restrictions nuts'),false,'nut allergy -> no peanut butter');
const cn=r('Stir fry','1 tbsp Light soy sauce','1 tsp Sesame oil');assert.equal(ok(cn,'no restrictions soy'),false,'soy allergy -> no soy sauce');assert.equal(ok(cn,'no restrictions sesame'),false,'sesame allergy -> no sesame oil');assert.equal(ok(dal,'no restrictions soy, sesame'),true);assert.equal(ok(satay,'no restrictions'),true,'no rules -> everything');
// server adds the member's rules to AI prompts
const source=stripTypeScriptTypes(fs.readFileSync(__dirname+'/../../supabase/functions/ai-feature-test/index.ts','utf8').replace(/^import .*;\r?\n/gm,''));
let handler,sent=null;const q={select:()=>q,eq:()=>q,in:async()=>({data:[{key:'profile',value:JSON.stringify({diet:'halal',allergies:['lactose']})}]})};
const admin={from:()=>q,auth:{getUser:async()=>({data:{user:{id:'u1'}}})},rpc:async n=>n==='account_status'?{data:'active'}:n==='is_premium'?{data:true}:n==='ai_feature_take'?{data:1}:n==='ai_gate'?{data:{paused:false,burst_ok:true}}:{data:null}};
const ctx={createClient:()=>admin,Deno:{env:{get:k=>({OPENAI_API_KEY:'t',OPENAI_MODEL:'m'}[k]||'t')},serve:f=>handler=f},Response,Request,console,fetch:async(u,o)=>{if(!u.includes('/moderations'))sent=JSON.parse(o.body);return Response.json({results:[{categories:{}}],choices:[{message:{content:'{}'}}]})}};
vm.createContext(ctx);vm.runInContext(source,ctx);
(async()=>{
 await handler(new Request('https://t/ai',{method:'POST',body:JSON.stringify({messages:[{role:'user',content:'Create ONE simple high-protein home recipe'}]})}));
 const sys=sent.messages.filter(x=>x.role==='system').map(x=>x.content).join('\n');assert(/diet: halal/.test(sys)&&/lactose/.test(sys),'recipe prompt carries diet + allergies');
 sent=null;await handler(new Request('https://t/ai',{method:'POST',body:JSON.stringify({messages:[{role:'user',content:'This is a photo of food or a meal'}]})}));
 assert(!sent.messages.some(x=>/MEMBER DIETARY RULES/.test(x.content)),'food logging is not filtered');
 q.in=async()=>({data:null,error:{message:'down'}});sent=null;const ce=console.error;console.error=()=>{};
 const fr=await handler(new Request('https://t/ai',{method:'POST',body:JSON.stringify({messages:[{role:'user',content:'Create ONE simple high-protein home recipe'}]})}));console.error=ce;
 assert.equal(fr.status,503,'failed diet lookup -> retry later');assert.equal(sent,null,'nothing sent to the model without the saved allergies');
 console.log('Diet filter passed: halal/vegetarian/lactose/nuts hide clashing recipes; server adds diet + allergies to AI prompts');
})().catch(e=>{console.error(e);process.exitCode=1});
