// 109: Compare shows one price per shop for the meal itself (AI estimate, cached on the phone 30 days).
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const app=fs.readFileSync('web/index.html','utf8');
const a=app.indexOf('var NT_MP_KEY='),b=app.indexOf('function NtMealCompare(');assert(a>0&&b>a);
const store={};const ctx={localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v}},Date,JSON,Math,Number,String,Object,
 qe:{uk:{name:'the UK',currency:'£',stores:[{name:'Tesco'},{name:'Aldi'},{name:'Zapp',type:'Rapid delivery'}]}}};
vm.createContext(ctx);vm.runInContext(app.slice(a,b),ctx);
// rows: numeric, de-duplicated by shop, sane, cheapest first
const r=ctx.ntMpRows({prices:[{shop:'Tesco',item:'Wrap',price:'3.5'},{shop:'aldi',item:'Wrap',price:2.456},{shop:'Aldi',price:1},{shop:'X',price:0},{shop:'',price:2},{shop:'Y',price:900},null]});
assert.deepEqual(JSON.parse(JSON.stringify(r)),[{shop:'aldi',item:'Wrap',price:2.46,lines:null,mac:null,miss:0},{shop:'Tesco',item:'Wrap',price:3.5,lines:null,mac:null,miss:0}]);
// v2: macros kept only when they add up (kcal within 15% of 4p+4c+9f)
assert.deepEqual(JSON.parse(JSON.stringify(ctx.ntMpMac({kcal:330,p:27,c:15,f:18}))),{k:330,p:27,c:15,f:18});
assert.equal(ctx.ntMpMac({kcal:600,p:27,c:15,f:18}),null);
assert.equal(ctx.ntMpMac({kcal:330,p:-1,c:15,f:18}),null);
assert.equal(ctx.ntMpMac({kcal:330,p:27,c:15}),null);
assert.equal(ctx.ntMpMac({kcal:400,p:25,c:null,f:33}),null);
assert.equal(ctx.ntMpMac({kcal:85,p:25,c:0,f:0}).k,85);
assert.equal(ctx.ntMpMac({kcal:117,p:25,c:0,f:0}),null);
assert.equal(ctx.ntMpMac({kcal:115,p:25,c:0,f:0}).k,115);
assert.equal(ctx.ntMpMac({kcal:400,p:1e308,c:0,f:0}),null);
assert.equal(ctx.ntMpMac({kcal:32.2,p:7,c:0,f:0}).k,32);
assert.equal(ctx.ntMpDiff({k:370,p:21},{k:330,p:27}),'40 kcal more, 6g less protein');
const w=ctx.ntMpRows({prices:[{shop:'Lidl',lines:[{t:'a',price:1.2},{t:'b',price:null},{t:'c',price:'0.555'}]}]})[0];assert.equal(w.price,1.76);assert.equal(w.miss,1);assert.equal(ctx.ntBdTotal(w.lines),1.76);
const sv=ctx.ntWeekSave([{shop:'Aldi',price:40},{shop:'Tesco',price:52.5}],'tesco');assert.equal(sv.save,12.5);assert.equal(sv.best.shop,'Aldi');assert.equal(ctx.ntWeekSave([{shop:'Aldi',price:40}],'Aldi').save,0);
assert.equal(ctx.ntNearUrl("Sainsbury's"),'https://www.google.com/maps/search/?api=1&query=Sainsbury'+"'"+'s%20near%20me');
assert.deepEqual(JSON.parse(JSON.stringify(ctx.ntMpRows(null))),[]);
// prompts: tagged for the "shop" allowance; recipes price one serving; shop items list shops; eating out picks places
const rec=ctx.ntMpPrompt({n:'Chicken curry'},[{q:'chicken breast',qty:'150 g',t:'chicken breast'}],'uk');
assert(rec.startsWith('[DropASize:shop]\n')&&rec.includes('ONE serving')&&rec.includes('- 150 g chicken breast')&&rec.includes('Shops: Tesco, Aldi.'));
const shop=ctx.ntMpPrompt({n:'Meal deal',src:'Picks',serv:'Tesco'},[],'uk');assert(shop.includes('at each shop')&&shop.includes('Shops: Tesco, Aldi.'));
const out=ctx.ntMpPrompt({n:'Quarter chicken',src:'Eating out',serv:'Nando’s · Chicken'},[],'uk');assert(out.includes('4 other popular chains')&&!out.includes('Shops:'));
const sm=ctx.ntMpPrompt({n:'Chicken pieces',src:'Eating out',serv:'Any (shop) · Supermarket'},[],'uk');assert(sm.includes('Shops: Tesco, Aldi.')&&!sm.includes('chains'));
// cache round trip
ctx.ntMpCache('k1',[{shop:'Aldi',price:1}]);assert.equal(ctx.ntMpCache('k1')[0].shop,'Aldi');assert.equal(ctx.ntMpCache('nope'),null);
console.log('meal-compare ok');
// 011 review: an omitted ingredient counts as not found; part totals never win "cheapest" or a saving
const pad=ctx.ntMpRows({prices:[{shop:'Aldi',lines:[{t:'rice',price:1}]},{shop:'Tesco',lines:[{t:'rice',price:2},{t:'chicken',price:8}]}]},[{t:'rice'},{t:'chicken'}]);
assert.equal(pad[0].shop,'Tesco');assert.equal(pad[1].miss,1);assert.equal(pad[1].lines.length,2);
const part=ctx.ntWeekSave(pad,'Tesco');assert.equal(part.best.shop,'Tesco');assert.equal(part.save,0);
assert.equal(ctx.ntWeekSave(pad,'Aldi').chosen,null);
