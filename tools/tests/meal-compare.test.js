// 109: Compare shows one price per shop for the meal itself (AI estimate, cached on the phone 30 days).
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const app=fs.readFileSync('web/index.html','utf8');
const a=app.indexOf('var NT_MP_KEY='),b=app.indexOf('function NtMealCompare(');assert(a>0&&b>a);
const store={};const ctx={localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v}},Date,JSON,Math,Number,String,Object,
 qe:{uk:{name:'the UK',currency:'£',stores:[{name:'Tesco'},{name:'Aldi'},{name:'Zapp',type:'Rapid delivery'}]}}};
vm.createContext(ctx);vm.runInContext(app.slice(a,b),ctx);
// rows: numeric, de-duplicated by shop, sane, cheapest first
const r=ctx.ntMpRows({prices:[{shop:'Tesco',item:'Wrap',price:'3.5'},{shop:'aldi',item:'Wrap',price:2.456},{shop:'Aldi',price:1},{shop:'X',price:0},{shop:'',price:2},{shop:'Y',price:900},null]});
assert.deepEqual(JSON.parse(JSON.stringify(r)),[{shop:'aldi',item:'Wrap',price:2.46},{shop:'Tesco',item:'Wrap',price:3.5}]);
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
