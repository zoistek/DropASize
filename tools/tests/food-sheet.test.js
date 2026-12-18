// 008 Part A (patch 105): one food sheet everywhere, estimated price, compare list, full macros, revert to AI plan.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('web/index.html','utf8'),a=html.indexOf('id="nt-app"'),app=html.slice(a,html.indexOf('</script>',a));
const blk=app.slice(app.indexOf('/*ntFood{*/'),app.indexOf('/*}ntFood*/'));assert(blk.length>1000,'ntFood block');
const fn=name=>{const i=app.indexOf('function '+name+'(');assert(i>0,name);let d=0;for(let j=app.indexOf('{',i);;j++){if(app[j]==='{')d++;else if(app[j]==='}'&&!--d)return app.slice(i,j+1)}};
const lit=m=>{const i=app.indexOf(m)+m.length-1;let d=0;for(let j=i;;j++){if(app[j]==='{')d++;else if(app[j]==='}'&&!--d)return app.slice(i,j+1)}};
const store={};const ctx={window:{},CustomEvent:function(){},React:{},ee:async k=>store[k]??null,console};vm.createContext(ctx);
vm.runInContext(`var Qo=${lit('Qo={')},bn=${lit('bn={')};${fn('Mn')}${blk}`,ctx);

// numbers: AI strings and blanks
assert.equal(ctx.ntFNum('approx 450 kcal'),450);assert.equal(ctx.ntFNum('1,250'),1250);assert.equal(ctx.ntFNum(''),null);assert.equal(ctx.ntFNum(null),null);assert.equal(ctx.ntFNum('2.35g'),2.4);
// price queries drop the quantity
for(const [i,o] of [['150g chicken breast','chicken breast'],['2 x 400g tins chopped tomatoes','400g tins chopped tomatoes'],['1 tbsp olive oil','olive oil'],['Rolled oats','Rolled oats'],['3 eggs','eggs'],['Greek yoghurt (0%)','Greek yoghurt']])assert.equal(ctx.ntFoodQ(i),o,i);
// ingredients: coach [name,g] pairs and AI strings; water and spices are not priced
const ing=ctx.ntFoodIng({ing:[['Chicken breast',152.4],['Spices & fresh herbs',5],'Water','200g rice']});
assert.deepEqual(ing.map(x=>x.q),['Chicken breast','rice']);assert.equal(ing[0].qty,'152 g');
// saved builds: picks, whole day, my day plan and a recipe all become openable foods
const L=ctx.ntBuildFoods({picks:[{name:'Protein pot',kcal:'approx 180',protein:'20g'}],meals:[{slot:'Lunch',name:'Sushi',kcal:350,p:15}],plan:[{meal:'Dinner',name:'Stir fry',kcal:500,p:40,buy:['2 chicken breasts']}],title:'Chilli',per_serving:{kcal:420,p:35,c:30,f:12,fib:9}});
assert.deepEqual(L.map(x=>x.n),['Protein pot','Sushi','Stir fry','Chilli']);assert.equal(L[0].p,'20g');assert.equal(L[3].fib,9);assert.deepEqual(L[2].ing,['2 chicken breasts']);assert.equal(L[1].slot,'Lunch');

// shopping list from meals: grams add up across meals, aisles from the food table, eggs counted, spices skipped, AI strings keep their quantity
vm.runInContext(`${fn('cmRound')}var cmD=()=>({fd:{"Chicken breast":{g:"Protein"},"Whole eggs":{g:"Protein"},"Spinach":{g:"Vegetables"},"Oats":{g:"Starchy carbs"}}}),saved=[],ntPickStores=()=>["Tesco"],ntSaveList=async(x,src,shop)=>{saved.push([x,src,shop]);return Object.assign({},x,{_listId:"l1"})};`,ctx);
const sec=ctx.ntListSections([{n:'A',ing:[['Chicken breast',150],['Spinach',80.4],['Spices & fresh herbs',5],['Whole eggs',100]]},{n:'B',ing:[['Chicken breast',100],['Oats',40]]},{n:'C',ing:['200g rice']},{n:'Protein pot'}]);
assert.deepEqual(JSON.parse(JSON.stringify(sec)),[{aisle:'Protein',items:[{item:'Chicken breast',qty:'250 g'},{item:'Whole eggs',qty:'2 eggs'}]},{aisle:'Vegetables',items:[{item:'Spinach',qty:'80 g'}]},{aisle:'Starchy carbs',items:[{item:'Oats',qty:'40 g'}]},{aisle:'Other',items:[{item:'rice',qty:'200g'},{item:'Protein pot',qty:''}]}]);

// revert: AI plan from profile with the latest check-in weight
(async()=>{
 const r=await ctx.ntMakeList("Today's meals",[{n:'A',ing:[['Oats',40]]}]);assert.equal(r._listId,'l1');assert.equal(ctx.saved[0][1],"Meals: Today's meals");assert.equal(ctx.saved[0][2],'Tesco');
 await assert.rejects(ctx.ntMakeList('x',[]),/Nothing to add/);
 for(const s of ['ce(NtListBtn,{title:"Today\'s meals"','ce(NtListBtn,{title:w.n,label:"Shopping list"','h(NtListBtn,{title:n,foods:[f]','React.createElement(NtFoodHost,{go:n})'])assert(app.includes(s),'missing '+s);
 store.profile=JSON.stringify({age:45,height:165,weight:90,goal:70,activity:'lightly active',style:'high protein',sex:'female'});
 store.checkins=JSON.stringify([{weight:88},{weight:86.5}]);
 const t=await ctx.ntAiTarget(),m=ctx.Mn(45,165,86.5,70,'lightly active','high protein','female');
 assert.deepEqual(JSON.parse(JSON.stringify(t)),{calories:m.calories,protein:m.protein,carbs:m.carbs,fat:m.fat});
 store.checkins=null;assert.equal((await ctx.ntAiTarget()).calories,ctx.Mn(45,165,90,70,'lightly active','high protein','female').calories,'falls back to profile weight');
 store.profile=JSON.stringify({age:45,height:165,weight:90,goal:70,maintenance:{}});const mt=await ctx.ntAiTarget();assert.equal(mt.carbs,null,'maintenance lets the fill rule set carbs');
 store.profile=JSON.stringify({age:45});assert.equal(await ctx.ntAiTarget(),null,'incomplete profile: no revert');

 // every food list opens the sheet
 const opens=(app.match(/ntOpenFood\(/g)||[]).length;assert(opens>=8,'entry points '+opens);
 for(const s of ['src:"Coach\'s meals"','src:"Recipes"','src:"Eating out"','src:t==="takeaway"?"Takeaway":"Picks"','src:"My day"','src:"Week"','h(NtBuildFoods,{r:build.result'])assert(app.includes(s),'missing '+s);
 // sheet: price is always labelled an estimate; compare reuses NtPriceCompare with a list
 assert(blk.includes('"Estimated price. "')&&blk.includes('Not a live shop price.'));assert(blk.includes('h(NtPriceCompare,{list:{title:n,sections:'));
 assert(blk.includes('v==null?"–"'),'missing values show a dash');
 // Shop AI asks for full macros; saved AI recipes keep them
 assert.equal((app.match(/"fib": "approx g fibre"/g)||[]).length,2);assert(app.includes('"sug":number,"salt":number,"why"'));assert(app.includes('"fib": number, "sug": number, "salt": number, "buy"'));
 assert(app.includes('fib:x.fib??ps.fib??null'));
 // goals sheet has the revert control; price client and migration exist; compare stays premium on the server
 assert(app.includes('h(NtGoalsAi,{g:g'));assert(html.includes("rpc/price_estimate"));
 const sql=fs.readFileSync('supabase/migrations/20261217_price_estimate.sql','utf8');
 assert(/grant execute on function public\.price_estimate\(text, text\[\]\) to authenticated/.test(sql)&&/from public, anon/.test(sql));
 assert(!/'stores'|store_prices where[^;]*jsonb_object_agg/.test(sql),'estimate never returns per-shop prices');
 console.log('food-sheet ok',opens,'entry points');
})().catch(e=>{console.error(e);process.exit(1)});
