// 008 Part C (patch 107): create food / create recipe. Ingredient parsing, food-table macros per serving,
// the AI prompt lands in the food_estimate allowance, the saved item keeps full macros in ai-recipes,
// and Save opens it in Recipes > My recipes.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('web/index.html','utf8'),a=html.indexOf('id="nt-app"'),app=html.slice(a,html.indexOf('</script>',a));
const blk=(s,e)=>{const i=app.indexOf(s),j=app.indexOf(e,i);assert(i>0&&j>i,s);return app.slice(i,j)};
const store={},prompts=[],events=[];
const fd={'Chicken breast':{p:23,c:0,f:1.5,k:106},'Whole eggs':{p:12.6,c:1,f:9.5,k:143},'Egg whites':{p:11,c:.7,f:.2,k:52},'Olive oil':{p:0,c:0,f:100,k:884},
 'Basmati rice (dry)':{p:8,c:78,f:1,k:350},'Brown rice (dry)':{p:8,c:76,f:3,k:360},'Rice vinegar':{p:0,c:0,f:0,k:0},'Onions':{p:1.1,c:9,f:.1,k:40},'Oats':{p:13,c:60,f:7,k:380}};
const ctx={window:{dispatchEvent:e=>events.push(e)},CustomEvent:function(t,o){this.type=t;this.detail=o&&o.detail},React:{},console,
 cmD:()=>({fd}),qe:{uk:{name:'the UK'}},ee:async k=>store[k]??null,te:async(k,v)=>{store[k]=v},
 Re:async(t)=>{prompts.push(t);return{k:'312.4',p:24.36,c:30,f:'9',fib:4,sug:6.04,salt:1.2}}};
vm.createContext(ctx);
const norm=blk('function ntAiNorm(','var NT_AI_MSGS');
vm.runInContext(blk('/*ntPlan{*/','/*}ntPlan*/')+blk('/*ntMake{*/','/*}ntMake*/')+norm,ctx);

// parsing a typed ingredient line into grams
const P=l=>JSON.parse(JSON.stringify(ctx.ntIngParse(l)));
assert.deepEqual(P('150g chicken breast'),{g:150,name:'chicken breast'});
assert.deepEqual(P('2 eggs'),{g:100,name:'eggs'});
assert.deepEqual(P('1 tbsp olive oil'),{g:15,name:'olive oil'});
assert.deepEqual(P('0,5 kg basmati rice'),{g:500,name:'basmati rice'});
assert.deepEqual(P('200 g of onions'),{g:200,name:'onions'});
assert.equal(ctx.ntIngParse('2 garlic cloves'),null,'a count with no unit is not guessed');
assert.equal(ctx.ntIngParse('chicken breast'),null);

// finding the food-table entry
assert.equal(ctx.ntFdFind('chicken breast fillets'),'Chicken breast');
assert.equal(ctx.ntFdFind('large eggs'),'Whole eggs');
assert.equal(ctx.ntFdFind('egg whites'),'Egg whites');
assert.equal(ctx.ntFdFind('red onion'),'Onions');
assert.equal(ctx.ntFdFind('basmati'),'Basmati rice (dry)');
assert.equal(ctx.ntFdFind('rice'),null,'ambiguous names go to the AI');
assert.equal(ctx.ntFdFind('oat milk'),null,'oats is not oat milk');
assert.notEqual(ctx.ntFdFind('cooked basmati rice'),'Basmati rice (dry)','cooked never uses dry macros');
assert.notEqual(ctx.ntFdFind('egg noodles'),'Whole eggs','egg noodles are not eggs');

// macros per serving from the food table: 300g chicken + 4 eggs + 1 tbsp oil, serves 2
let m=ctx.ntRecMacros(['300g chicken breast','4 eggs','1 tbsp olive oil','salt and pepper'],2);
assert.deepEqual(JSON.parse(JSON.stringify(m)),{k:Math.round((318+286+132.6)/2),p:Math.round((69+25.2)/2),c:Math.round(2/2),f:Math.round((4.5+19+15)/2),miss:[]});
m=ctx.ntRecMacros(['300g chicken breast','2 garlic cloves','100g rice'],1);
assert.deepEqual([...m.miss],['2 garlic cloves','100g rice'],'unmatched lines are reported, not guessed');

// AI estimate: food_estimate allowance on the server (same regexes as supabase/functions/ai-feature-next)
(async()=>{
 let x=await ctx.ntMakeAi('recipe','Chicken curry','',['300g chicken breast','1 jar curry sauce'],2);
 const t=prompts[0];
 assert(/^You are a nutrition coach in /.test(t)&&/A client (just ate|checked an AI reading)/.test(t),'counts as a food estimate');
 assert(t.includes('serves 2')&&t.includes('- 1 jar curry sauce')&&t.includes('"fib"')&&t.includes('"salt"'));
 const srv=fs.readFileSync('supabase/functions/ai-feature-next/index.ts','utf8');assert(srv.includes('return "food_estimate"'),'server bucket still exists');
 await ctx.ntMakeAi('food','Protein bar','1 bar (60g)',[],1);assert(prompts[1].includes('one serving of "Protein bar" (1 bar (60g))'));

 // building the saved item: validation and full macros
 const d={name:' Chicken curry ',lines:['300g chicken breast','1 jar curry sauce',''],steps:'Brown the chicken\n\nAdd the sauce',mac:{k:'312.4',p:'24.36',c:'30',f:'9',fib:'4',sug:'',salt:'1.25'},slot:'Dinner'};
 assert.equal(ctx.ntMakeItem('recipe',{...d,name:''}),'Give it a name.');
 assert.equal(ctx.ntMakeItem('recipe',{...d,lines:[]}),'Add your ingredients, one per line.');
 assert(/^Add the calories/.test(ctx.ntMakeItem('recipe',{...d,mac:{...d.mac,k:''}})));
 const it=JSON.parse(JSON.stringify(ctx.ntMakeItem('recipe',d)));
 assert.deepEqual(it,{n:'Chicken curry',k:312,p:24.4,c:30,f:9,fib:4,sug:null,salt:1.3,meal:'Dinner',ing:['300g chicken breast','1 jar curry sauce'],steps:['Brown the chicken','Add the sauce']});
 assert.deepEqual(JSON.parse(JSON.stringify(ctx.ntMakeItem('recipe',{...d,serv:2}))).ing,['150g chicken breast','0.5 jar curry sauce'],'ingredients saved per serving');
 const food=JSON.parse(JSON.stringify(ctx.ntMakeItem('food',{name:'Protein bar',serving:'1 bar (60g)',mac:{k:220,p:20,c:'',f:7,fib:'',sug:'',salt:''},slot:'Snack'})));
 assert.deepEqual(food.ing,['1 bar (60g) Protein bar']);assert.equal(food.c,0);assert.equal(food.meal,'Snack');

 // saving a custom recipe: stored in ai-recipes as "My recipe" with full macros, and the event that opens it
 const r=await ctx.ntSaveAi(it,'My recipe');assert(/^ai-/.test(r._aiId));
 const L=JSON.parse(store['ai-recipes']);assert.equal(L.length,1);
 const s=L[0];assert.equal(s.id,r._aiId);assert.equal(s.source,'My recipe');assert.equal(s.n,'Chicken curry');
 assert.deepEqual([s.k,s.p,s.c,s.f,s.fib,s.sug,s.salt],[312,24,30,9,4,null,1.3]);assert.deepEqual(s.ing,it.ing);assert.equal(s.meal,'Dinner');
 assert(events.some(e=>e.type==='nt-ai-saved'));

 // wiring: host in the app shell, Save opens My recipes, own items never hidden by the diet filter, Meals entry point
 assert(app.includes('React.createElement(NtFoodHost,{go:n}),React.createElement(NtCreateHost,{go:n}),'));
 assert(app.includes('window.ntRecOpen=id;props.go&&props.go("recipes")'));
 assert(app.includes('window.addEventListener("nt-rec-open",f);f();'));
 assert(app.includes('aiOk=aiL.filter(k=>/^My (recipe|food)$/.test(k.source)||'));
 assert(app.includes('["ai","My recipes"]')&&!app.includes('Made for you'));
 assert(app.includes('React.createElement("div",null,Oe,React.createElement(NtMakeRow,null),'));
 assert(app.includes('carEl,restEl,ce(NtMakeOwn,null),'));
 assert(app.includes('sug:k.sg??k.sug,salt:k.salt,'),'recipes sheet shows own sugar and salt');
 console.log('create-food ok');
})().catch(e=>{console.error(e);process.exit(1)});
