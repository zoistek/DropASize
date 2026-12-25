// Eating out + Shop follow the sign-up answers: dish list, AI answers (checked, retried once, then dropped) and prompts.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('web/index.html','utf8'),fn=n=>{const i=html.lastIndexOf('function '+n+'(');assert(i>0,n);
  for(let j=html.indexOf('}',i);j>0;j=html.indexOf('}',j+1)){const t=html.slice(i,j+1);try{new vm.Script(t);return t}catch(e){}}};
const oi=html.search(/\bntOut=\[\[/),ntOut=JSON.parse(html.slice(oi+6,html.indexOf(']]',oi)+2).replace(/(\d)\.0\b/g,'$1'));
const store={'nt:profile':JSON.stringify({diet:'vegetarian',allergies:[],cuisines:[]})},set=(diet,allergies)=>{store['nt:profile']=JSON.stringify({diet,allergies,cuisines:[]});ctx.window.__ntAllergy=void 0};
const ctx={window:{},console,ntOut,ntFNum:v=>v==null?null:+v,Uo:()=>'',ntKcalLeft:()=>2000,localStorage:{getItem:k=>store[k]||null,setItem(){}},React:{createElement:()=>null}};
vm.createContext(ctx);vm.runInContext(fn('ntDietOk')+'\n'+fn('ntAllergyNow')+'\n'+fn('Ko')+'\n'+html.slice(html.indexOf('/*ntRf{*/'),html.indexOf('/*}ntFf*/')),ctx);
const list=()=>ctx.ntRfApply(ntOut.map(ctx.ntEoObj),ctx.ntRfPref()).map(o=>o.n),none=(L,rx,m)=>{const b=L.filter(n=>rx.test(n));assert.deepEqual(b,[],m)};
const MEAT=/chicken|lamb|beef|prawn|salmon|tuna|fish|bolognese|carbonara|seafood|ramen|breakfast|grill\b/i;
let L=list();assert(L.length>30);none(L,MEAT,'vegetarian');assert(!L.includes('Miso soup'));assert(L.includes('Saag paneer (curry only)'));
set('vegan',[]);L=list();assert(L.length>15);none(L,/paneer|naan|egg|pizza|latte|yoghurt|cheese|raita|halloumi/i,'vegan');none(L,MEAT);
set('no restrictions',['Peanuts']);L=list();none(L,/satay|pad thai|massaman|papaya/i,'peanuts');assert(L.includes('Chicken biryani (full)'));
set('no restrictions',['Gluten']);none(list(),/pizza|pasta|spaghetti|naan|chow mein|katsu|noodle|ramen|wrap|pitta|teriyaki|battered/i,'gluten hidden in dish names');
set('no restrictions',['Dairy']);none(list(),/tikka masala|pizza|caesar|latte|tiramisu|quesadilla/i,'dairy');
set('halal',[]);L=list();none(L,/carbonara|breakfast|tonkotsu/i,'halal');assert(L.some(n=>/tandoori/i.test(n)));
set('jain',[]);none(list(),/onion|potato|mushroom|dal|chips|egg/i,'jain');
set('no restrictions',[]);assert.equal(list().length,ntOut.length,'no answers hide nothing');
// unticking the diet shows everything again
set('vegetarian',[]);const P=ctx.ntRfPref();assert(ctx.ntRfApply(ntOut.map(ctx.ntEoObj),Object.assign({},P,{diet:[]})).some(o=>/chicken/i.test(o.n)));
// a saved restaurant dish keeps its warnings: with what we know about it (hid), or from our list for older saves
set('vegetarian',[]);const row=ntOut.find(r=>/bolognese/i.test(r[2])),hid=ctx.ntRfN(ctx.ntEoObj(row)).ing.split(' | '),w=f=>[...ctx.ntFoodWarn(f)].join();
assert.match(w({n:row[2],src:'Eating out',ing:[],alg:['gluten'],hid}),/Not vegetarian/);assert.match(w({n:row[2],src:'Eating out',ing:[],alg:['gluten']}),/Not vegetarian/);
assert.match(w({n:row[2],src:'Eating out',rf:ctx.ntEoObj(row)}),/Not vegetarian/);
set('no restrictions',['Sesame']);assert.match(w({n:'Rice bowl',src:'Eating out',alg:[],hid:[['Sesame oil',5]]}),/sesame/i);
// AI answers
const veg=n=>({name:n,kcal:'approx 300 kcal',protein:'20g',ing:['lentils'],alg:[]}),meat={name:'Kebab box',kcal:300,ing:['lamb'],alg:[]};
assert(ctx.ntFfBad(meat,P)&&!ctx.ntFfBad(veg('Dal'),P));assert(!ctx.ntFfBad({name:'Vegan sausages',ing:['pea protein'],alg:[]},P),'meat-free is fine');
assert(/Vegetarian/.test(ctx.ntFfRule(P)));set('no restrictions',['Peanuts']);const N=ctx.ntRfPref();
assert(/peanuts/.test(ctx.ntFfRule(N))&&/2000 kcal/.test(ctx.ntFfKc(N)));assert(ctx.ntFfBad({name:'Mystery bar'},N),'unknown allergens are not safe');assert(ctx.ntFfBad({name:'Noodles',ing:['rice noodles'],alg:['peanuts']},N));
(async()=>{let calls=0;ctx.Re=async()=>{calls++;return{picks:[veg('a'),veg('b'),veg('c'),meat]}};let r=await ctx.ntFfRun('x',P);assert.deepEqual([calls,r.picks.length],[1,3]);
 calls=0;ctx.Re=async()=>(calls++,calls===1?{meals:[veg('a'),meat]}:{meals:[veg('a'),veg('b')]});r=await ctx.ntFfRun('x',P);assert.deepEqual([calls,r.meals.length],[2,2]);
 ctx.Re=async()=>({meals:[veg('a'),meat]});r=await ctx.ntFfRun('x',P);assert.deepEqual([r.meals.length,r.total_kcal],[1,300]);
 ctx.Re=async()=>({picks:[meat]});await assert.rejects(ctx.ntFfRun('x',P),/fits your diet/);
 for(const s of ['Search restaurant or food','Search meals, food or restaurants','Search recipes, food or restaurants','NtFindMore,{q:F}'])assert(html.includes(s),s);
 // saved meals: each tab lists its own
 assert.deepEqual(['Eating out','Takeaway','Eating out · Scan menu','Picks','My day','Week','Coach'].map(ctx.ntSvTab),['out','out','out','shop','shop','shop',undefined]);
 // Shop search: a day or a week from the typed restaurant
 vm.runInContext('var Ye="UK",NT_WK_SLOTS=[["Breakfast",.25],["Lunch",.3],["Dinner",.35],["Snack",.1]];'+fn('ntWkPrompt')+';'+fn('ntWkFrom')+';'+fn('ntWkFits')+';'+html.slice(html.indexOf('var NT_WK_AT='),html.indexOf('\n',html.indexOf('var NT_WK_AT='))),ctx);
 const W=ctx.ntWkPrompt({days:7,shop:'Tesco',place:"Nando's",kcal:1600,diet:P});assert(/7 days/.test(W)&&/Nando's/.test(W)&&/really on its menu/.test(W)&&/Vegetarian: NO meat/.test(W)&&!/cooked at home/.test(W));JSON.parse(W.slice(W.indexOf('{"days"')));
 const H=ctx.ntWkPrompt({days:1,shop:'Tesco',kcal:1600,diet:P});assert(/1 day for/.test(H)&&/cooked at home from food sold at Tesco/.test(H));JSON.parse(H.slice(H.indexOf('{"days"')));
 assert(ctx.ntWkFits({n:'Halloumi wrap',k:700,ing:[]},560,P,"Nando's")&&!ctx.ntWkFits({n:'Halloumi wrap',k:700,ing:[]},480,P,"Nando's"));
 for(const s of ['h(NtSvRow,{onClick:()=>setPg("saved")})','go("savedmeals")','await ntSvRemove(done.sid)'])assert(html.includes(s),s);
 console.log('eatout-shop-filter ok')})().catch(e=>{console.error(e);process.exit(1)});
