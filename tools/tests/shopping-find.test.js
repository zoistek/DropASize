// Shopping list: "Find" opens a shop searching for one item; "Copy whole list" copies what's still needed.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const h=fs.readFileSync('web/index.html','utf8');
const a=h.indexOf('const NT_FIND='),b=h.indexOf('function NtShopLists(){');assert(a>0&&b>a,'helpers sit before NtShopLists');
const qe={uk:{stores:[{name:'Tesco',emoji:'t'},{name:'Lidl',emoji:'l'},{name:"Sainsbury's",emoji:'s'}]},in:{stores:[{name:'Zepto',emoji:'z'},{name:'DMart',emoji:'d'}]},ke:{stores:[{name:'Naivas',emoji:'n'}]}};
const ctx={qe,document:{},navigator:{}};vm.createContext(ctx);vm.runInContext(h.slice(a,b),ctx);
const names=c=>JSON.parse(JSON.stringify(ctx.ntFindShops(c).map(s=>s.name))),uk=names('uk');
assert.deepStrictEqual(uk,['Tesco',"Sainsbury's",'Uber Eats'],'UK: shops with a search link, plus Uber Eats; Lidl has none');
assert(ctx.ntFindShops('uk')[0].u.startsWith('https://www.tesco.com/shop/en-GB/search?query='));
assert.deepStrictEqual(names('in'),['Zepto'],'India: no Uber Eats');
assert.deepStrictEqual(names('ke'),[],'no supported shops -> Find is hidden');
assert.deepStrictEqual(names('xx'),['Tesco',"Sainsbury's",'Uber Eats'],'unknown country falls back to UK shops');
const l={title:'Week list',sections:[{aisle:'Dairy',items:[{item:'Greek yogurt',qty:'500g',done:false},{item:'Milk',qty:'',done:true}]},{aisle:'Veg',items:[{item:'Spinach',qty:'1 bag',done:true}]}]};
assert.strictEqual(ctx.ntListText(l),'Week list\n\nDairy\n- 500g Greek yogurt','copies only what is still needed');
l.sections.forEach(S=>S.items.forEach(I=>I.done=true));
assert(ctx.ntListText(l).includes('- Milk')&&ctx.ntListText(l).includes('- 1 bag Spinach'),'all ticked -> copies everything');
assert(h.includes('"\\u{1F4CB} Copy whole list"')&&h.includes('"aria-label":"Find "+I.item'),'buttons are on the list screen');
console.log('Shopping find passed: per-country shops, Uber Eats where it sells groceries, copy only what is needed');
