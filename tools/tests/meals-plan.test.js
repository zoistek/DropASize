// 008 Part B (patch 106): Meals plan adds up to what is left today, clock meal type, calorie-filter sizing,
// cheapest ranking, Eating out fits/filters/AI list sanitising, and the day view wiring.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('web/index.html','utf8'),a=html.indexOf('id="nt-app"'),app=html.slice(a,html.indexOf('</script>',a));
const blk=(s,e)=>{const i=app.indexOf(s),j=app.indexOf(e);assert(i>0&&j>i,s);return app.slice(i,j)};
const store={};const ctx={window:{},CustomEvent:function(){},React:{},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v},console,ntOut:[['British','Takeaway','UK dish',500,30,40,20,0,0,'']]};vm.createContext(ctx);
vm.runInContext(blk('/*ntFood{*/','/*}ntFood*/')+blk('/*ntPlan{*/','/*}ntPlan*/')+blk('/*ntEo{*/','/*}ntEo*/'),ctx);
const sum=p=>Math.round(p.slots.reduce((s,q)=>s+p.b[q],0)),SH={Breakfast:.25,Lunch:.3,Dinner:.35,Snack:.1},at=h=>new Date(2026,11,17,h,30);

// clock: meal type now and the meals still ahead
assert.deepEqual([8,12,16,19,23].map(h=>ctx.ntSlotNow(at(h))),['Breakfast','Lunch','Snack','Dinner','Snack']);
assert.deepEqual(JSON.parse(JSON.stringify([8,12,19,23].map(h=>ctx.ntSlotsAhead(at(h))))),[['Breakfast','Lunch','Snack','Dinner'],['Lunch','Snack','Dinner'],['Dinner'],['Snack']]);

// totals: the plan always adds up to what is left (0, 1 and 3 items logged on a 2,000 kcal day; the client's 2,300 example)
for(const [left,ahead,sel] of [[2000,['Breakfast','Lunch','Snack','Dinner'],'Breakfast'],[1550,['Lunch','Snack','Dinner'],'Lunch'],[620,['Dinner'],'Dinner'],[2300,['Lunch','Snack','Dinner'],'Lunch']]){
 const p=ctx.ntMealPlan(left,SH,ahead,sel,null);assert.equal(sum(p),left,'adds up '+left);assert.deepEqual([...p.slots],ahead)}
let p=ctx.ntMealPlan(2300,SH,['Lunch','Snack','Dinner'],'Lunch',null);assert.equal(Math.round(p.b.Lunch),920);assert.equal(Math.round(p.b.Dinner),1073);assert.equal(Math.round(p.b.Snack),307);
// picking a meal type that has passed adds it to the plan, still adding up
p=ctx.ntMealPlan(1500,SH,['Lunch','Snack','Dinner'],'Breakfast',null);assert.deepEqual([...p.slots],['Breakfast','Lunch','Snack','Dinner']);assert.equal(sum(p),1500);
// calorie filter: sizes the picked meal inside its band, the rest share what remains
p=ctx.ntMealPlan(2000,SH,['Breakfast','Lunch','Snack','Dinner'],'Lunch',[300,500]);assert.equal(p.b.Lunch,500);assert.equal(sum(p),2000);
p=ctx.ntMealPlan(400,SH,['Dinner'],'Dinner',[700,2000]);assert.equal(p.b.Dinner,400,'never more than is left');
p=ctx.ntMealPlan(600,SH,['Dinner'],'Dinner',[50,300]);assert.equal(p.b.Dinner,300);assert.equal(sum(p),300,'spare shown when the only meal is capped');

// cheapest: ranked by estimated ingredient cost, a meal needs most ingredients priced
const items=[{id:1,food:{ing:[['Chicken breast',150],['Rice',80]]}},{id:2,food:{ing:[['Tofu',200],['Rice',80]]}},{id:3,food:{ing:[['Saffron',1],['Lobster',200],['Rice',50]]}}];
const R=ctx.ntCheapRank(items,{'Chicken breast':4.39,Rice:1.2,Tofu:2,Saffron:null,Lobster:null});
assert.deepEqual(R.map(x=>x.id),[2,1]);assert.equal(R[0].cost,3.2);

// Eating out: fits what is left, every filter, diet, ordering by protein per kcal
const rows=[['Indian','Takeaway','Tikka',280,40,6,10,0,0,''],['Indian','Takeaway','Masala',650,45,20,42,0,0,''],['Thai','Restaurant','Tofu curry',450,18,40,22,1,1,''],['British','Café','Jacket',380,22,55,8,1,0,''],['Thai','Restaurant','Big pad thai',900,35,110,30,0,0,'']];
const F0=Object.assign({},ctx.NT_EO_F0,{cu:[]}),names=(left,f,d)=>ctx.ntEoFit(rows,left,Object.assign({},F0,f),d).map(r=>r[2]);
assert.deepEqual(names(700,{}),['Tikka','Masala','Jacket','Tofu curry'],'under what is left, most protein per kcal first');
assert.deepEqual(names(1000,{max:400}),['Tikka','Jacket']);assert.deepEqual(names(1000,{p:30}),['Tikka','Masala','Big pad thai']);
assert.deepEqual(names(1000,{lc:true}),['Tikka','Masala']);assert.deepEqual(names(1000,{lf:true}),['Tikka','Jacket']);
assert.deepEqual(names(1000,{cu:['Thai']}),['Tofu curry','Big pad thai']);assert.deepEqual(names(1000,{ty:['Café']}),['Jacket']);
assert.deepEqual(names(1000,{},'vegan'),['Tofu curry']);assert.deepEqual(names(1000,{},'vegetarian'),['Jacket','Tofu curry']);assert.deepEqual(names(0,{}),[]);
assert.equal(ctx.ntEoCnt(Object.assign({},F0,{max:400,p:20,cu:['Thai']})),3);
const ch=ctx.ntEoChips(Object.assign({},F0,{p:20,cu:['Thai','Indian']}));assert.deepEqual(ch.map(x=>x.l),['20g+ protein','Thai','Indian']);assert.deepEqual([...ch[1].f.cu],['Indian']);assert.equal(ch[0].f.p,0);
// AI dish list: sanitised and kept per country; UK uses the built-in list
const V=ctx.ntEoValid([['Kenyan','Restaurant','Nyama choma (250g)','610','52','4','42',0,0,'Ask for kachumbari'],['x','y','',100],['bad'],['A','B','Huge',5000,1,1,1]]);
assert.equal(V.length,1);assert.deepEqual([...V[0]],['Kenyan','Restaurant','Nyama choma (250g)',610,52,4,42,0,0,'Ask for kachumbari']);
assert.equal(ctx.ntEoRows('uk'),ctx.ntOut);assert.equal(ctx.ntEoRows('ke'),null);store['nt:eo-dishes-ke']=JSON.stringify(V);assert.equal(ctx.ntEoRows('ke').length,1);
store['eo-filters']=JSON.stringify({p:30,ty:'bad'});const L=ctx.ntEoLoad();assert.equal(L.p,30);assert.deepEqual([...L.ty],[]);assert.equal(L.cu,null);

// wiring: day view uses the plan, filters stay on the day view and drive the options, AI list uses the Shop allowance
for(const s of ['t==="day"&&ce(React.Fragment,null,Le,slotsEl,We,carEl,restEl,','ntRfApply(cfAll(q),rfDay)','plan=ntMealPlan(left,','ms.length===1&&setSl(NT_SLOT_OF[ms[0]])','ce(NtCheapMeals,{slot:sl','"Cheapest options"','ntBrowseRecipes(sl,plan.b[sl]','Re("[DropASize:shop]\\nList 40 popular dishes','h(NtEoFilter,{f,cus,tys','ce(NtListBtn,{title:"Today\'s meals"'])assert(app.includes(s),'missing '+s);
assert(!app.includes('J("All");n("all")'),'applying a filter no longer leaves the day view');
console.log('meals-plan ok');
