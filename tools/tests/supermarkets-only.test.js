// "Which supermarket?" and "Your supermarkets" list real shops only; delivery apps (Deliveroo, Zepto, Instacart...) stay out.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const h=fs.readFileSync('web/index.html','utf8');
const a=h.indexOf('const qe={'),b=h.indexOf(';window.ntQe=qe;');assert(a>0&&b>a,'country/shop data found');
const ctx={};vm.createContext(ctx);vm.runInContext(h.slice(a,b)+';globalThis.qe=qe;',ctx);
const isDelivery=s=>/^(Rapid|Delivery)/.test(s.type||'');
const known=['Deliveroo','Zepto','Blinkit','Swiggy Instamart','Talabat Mart','Noon Minutes','GrabMart','Checkers Sixty60','Flink','Instacart'];
for(const [cc,c] of Object.entries(ctx.qe)){
  const shops=c.stores.filter(s=>!isDelivery(s)).map(s=>s.name);
  assert(shops.length>=2,cc+': at least two supermarkets');
  known.forEach(n=>assert(!shops.includes(n),cc+': '+n+' must not be listed as a supermarket'));
}
// every place that offers a supermarket choice uses the filter
['function ntPickStores(saved){\n  var x=ntCountryInfo(),names=(x.c.stores||[]).filter(function(s){return!/^(Rapid|Delivery)/',
 'function ntShopOptions(){var x=ntCountryInfo(),all=(x.c.stores||[]).filter(function(s){return!/^(Rapid|Delivery)/',
 'tick all you use"),React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}},a.stores.filter(i=>!/^(Rapid|Delivery)/'
].forEach(x=>assert(h.includes(x),'filter missing: '+x.slice(0,40)));
assert(!h.includes('href:"https://deliveroo.co.uk/"}]'),'Rapid delivery is no longer hard-wired to UK Deliveroo');
console.log('Supermarkets only passed: no delivery apps in supermarket pickers for any country');
