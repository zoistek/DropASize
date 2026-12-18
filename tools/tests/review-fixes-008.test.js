// 008 review fixes: cheapest ranking scales partly priced meals, Swap walks every option, meal type skips eaten meals,
// shop meal deals stay in Eating out, the food sheet keeps its state on re-render, only Premium feeds the price queue.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('web/index.html','utf8'),a=html.indexOf('id="nt-app"'),app=html.slice(a,html.indexOf('</script>',a));
const blk=(s,e)=>{const i=app.indexOf(s),j=app.indexOf(e,i);assert(i>0&&j>i,s);return app.slice(i,j)};
const ctx={window:{},React:{},console};vm.createContext(ctx);
vm.runInContext(blk('/*ntFood{*/','/*}ntFood*/')+blk('/*ntPlan{*/','/*}ntPlan*/'),ctx);
const meal=(id,ing)=>({id,n:id,food:{ing:ing.map(q=>[q,100])}});
const m={a:2,b:2,c:2,d:1,e:1};
const r=ctx.ntCheapRank([meal('full',['a','b','c']),meal('part',['d','e','x','y','z'].slice(0,4))],m);
// "part" has 2 of 4 priced (50%) so it is not ranked; with 3 of 5 it is scaled to a full estimate
assert.deepEqual(r.map(x=>x.id),['full']);
const r2=ctx.ntCheapRank([meal('full',['a','b','c']),meal('part',['d','e','a','x','y'])],m);
const part=r2.find(x=>x.id==='part');assert.equal(part.cost,4*5/3,'unpriced items are not counted as free');
assert.deepEqual(r2.map(x=>x.id),['full','part']);
assert(app.includes('async function Z(w){const F=cfR(w)'),'Swap walks the stable order');
assert(app.includes('sl=slP||ahead[0]||nowS'),'meal type defaults to the next meal still to eat');
assert(app.includes('cus.includes("Any (shop)")?["Any (shop)"]'),'shop meal deals stay in the default cuisines');
assert(app.includes('key:f.__k')&&!app.includes('String(f.k)+Date.now()'),'food sheet key is fixed when opened');
assert(/if est is null and public\.is_premium\(auth\.uid\(\)\)/.test(fs.readFileSync('supabase/migrations/20261217_price_estimate.sql','utf8')));
console.log('review-fixes-008 ok');
