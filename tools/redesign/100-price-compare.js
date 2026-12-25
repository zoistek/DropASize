// 100-price-compare (spec 005): Food > "Compare" tab + "Compare prices" on every saved shopping list.
// Prices are AI ESTIMATES from Supabase (rpc price_compare, premium-gated on the server; free accounts get a blurred teaser).
// Maths lives in ntPriceCalc (pure, tested in tools/tests/price-compare.test.js).
module.exports = (p) => {
  // window.ntPriceRpc lives in web/gate.js (build.js injects it)
  const CODE = String.raw`/*ntPrice{*/
var NT_PC_UNIT=/^(?:g|kg|grams?|ml|l|litres?|oz|lbs?|tbsp|tsp|cups?)\b/i;
// "2 x 400g tins" -> 2, "3 eggs" -> 3, "500g chicken" -> 1
function ntPcCount(s){var m=/^\s*(\d{1,2})\s*(?:x|×)?\s+(.*)$/i.exec(String(s||""));if(!m||NT_PC_UNIT.test(m[2]))return 1;var n=+m[1];return n>=1&&n<=99?n:1}
function ntPriceCalc(res,pick,usual,people){
 var all=(res&&res.stores)||[],S=(pick&&pick.length?all.filter(function(s){return pick.indexOf(s)>=0}):all.slice());
 if(usual&&all.indexOf(usual)>=0&&S.indexOf(usual)<0)S.push(usual);
 var items=(res&&res.items)||[],ok=[],miss=[],mul=Math.max(1,people||1);
 items.forEach(function(it){var pr=it.prices||{};if(S.length&&S.every(function(s){return typeof pr[s]==="number"}))ok.push({q:it.q,product:it.product,unit:it.unit,n:ntPcPacks(it.qty?it.qty+" "+it.q:it.q,it.unit)*mul,p:pr});else miss.push(it.q)});
 var tot={};S.forEach(function(s){tot[s]=ok.reduce(function(a,it){return a+it.p[s]*it.n},0)});
 var rank=S.slice().sort(function(a,b){return tot[a]-tot[b]}),best=rank[0];
 var rows=rank.map(function(s){return{store:s,total:tot[s],diff:tot[s]-tot[best],items:ok.map(function(it){var lo=Math.min.apply(null,S.map(function(x){return it.p[x]}));return{q:it.q,unit:it.unit,n:it.n,price:it.p[s]*it.n,best:it.p[s]<=lo}})}});
 var u=usual&&tot[usual]!=null?usual:null,weekly=u?Math.max(0,tot[u]-tot[best]):0,split=null;
 for(var i=0;i<S.length;i++)for(var j=i+1;j<S.length;j++){var a=S[i],b=S[j],t=0,A=[],B=[];ok.forEach(function(it){if(it.p[a]<=it.p[b]){t+=it.p[a]*it.n;A.push(it.q)}else{t+=it.p[b]*it.n;B.push(it.q)}});
  if(A.length&&B.length&&(!split||t<split.total))split={a:a,b:b,total:t,A:A,B:B}}
 if(split){split.save=tot[best]-split.total;if(split.save<Math.max(.01,tot[best]*.03))split=null}
 return{rows:rows,ok:ok.length,miss:miss,best:best,usual:u,weekly:weekly,split:split}}
// shortcut: a count only multiplies when explicit ("2 x 400g tins") or the product is sold singly; pack sizes are not converted (500g vs a 1kg bag), upgrade if users ask.
function ntPcPacks(s,unit){var c=ntPcCount(s);return c>1&&(/\d\s*(x|\u00D7)\s/i.test(s)||/^(each|single|1)$/i.test(String(unit||"").trim()))?c:1}

var NT_PC_PER=[["w","Week",1],["m","Month",52/12],["h","6 months",26],["y","Year",52]];
function ntPcMoney(c,n){return c+(Math.round(n*100)/100).toLocaleString("en-GB",{minimumFractionDigits:2,maximumFractionDigits:2})}
function NtPcResult({r,cur,budget}){const h=React.createElement,[per,setPer]=React.useState("w"),[open,setOpen]=React.useState(null),[sp,setSp]=React.useState(!1),P=NT_PC_PER.find(x=>x[0]===per),m=n=>ntPcMoney(cur,n),max=Math.max.apply(null,r.rows.map(x=>x.total))||1,bt=r.rows[0]?r.rows[0].total:0;
 if(!r.ok)return h("div",{className:"pc-card pc-empty"},h("b",null,"No prices for these items yet"),h("p",null,"We’re adding them now. Try again later or add common items like milk, eggs or rice."));
 return h("div",{className:"pc-res"},
  h("section",{className:"pc-hero","aria-label":"Potential savings"},
   h("div",{className:"pc-hero-l"},r.weekly>0?"You could save":"Best value"),
   r.weekly>0?h("div",{className:"pc-hero-n"},m(r.weekly*P[2])):h("div",{className:"pc-hero-n pc-hero-s"},r.best),
   h("div",{className:"pc-hero-t"},r.weekly>0?(per==="w"?"each week":per==="m"?"a month on average":per==="h"?"over six months":"a year (projection)")+" shopping at "+r.best+" instead of "+r.usual+(r.usual===r.best?"":", your usual shop"):r.usual===r.best?r.best+", your usual shop, is already the cheapest for this list.":"Cheapest for this list."),
   r.weekly>0&&h("div",{className:"pc-seg",role:"tablist","aria-label":"Savings period"},NT_PC_PER.map(x=>h("button",{key:x[0],type:"button",role:"tab","aria-selected":per===x[0],className:per===x[0]?"on":"",onClick:()=>setPer(x[0])},x[1])))),
  budget>0&&h("div",{className:"pc-card pc-bud"},h("div",{className:"pc-bud-t"},h("span",null,r.best+" total"),h("b",null,m(bt)," of ",m(budget))),h("div",{className:"pc-bar"+(bt>budget?" over":"")},h("i",{style:{width:Math.min(100,bt/budget*100)+"%"}})),h("div",{className:"pc-bud-n"},bt>budget?m(bt-budget)+" over your budget":m(budget-bt)+" left in your budget")),
  h("h3",{className:"pc-h"},"Shops, cheapest first"),
  h("div",{className:"pc-card pc-list"},r.rows.map((s,i)=>{const on=open===s.store;return h("div",{key:s.store,className:"pc-row"+(i===0?" best":"")},
   h("button",{type:"button",className:"pc-row-b","aria-expanded":on,onClick:()=>setOpen(on?null:s.store)},
    h("span",{className:"pc-row-n"},h("b",null,s.store),h("small",null,i===0?"Cheapest":"+"+m(s.diff),s.store===r.usual&&i!==0?" \xB7 your usual":"")),
    h("span",{className:"pc-row-t"},m(s.total)),h("span",{className:"pc-row-bar","aria-hidden":"true"},h("i",{style:{width:Math.max(6,s.total/max*100)+"%"}}))),
   on&&h("ul",{className:"pc-items"},s.items.map((it,k)=>h("li",{key:k},h("span",null,it.n>1?it.n+" \xD7 ":"",it.q,it.unit&&h("small",null,it.unit)),h("span",{className:"pc-ip"},it.best&&h("em",null,"Lowest"),m(it.price))))))})),
  r.split&&h("div",{className:"pc-card pc-split"},h("div",{className:"pc-split-t"},h("b",null,"Split your shop"),h("span",null,"Save ",m(r.split.save)," more")),
   h("p",null,"Buy each item where it’s cheapest between ",r.split.a," and ",r.split.b,": ",h("b",null,m(r.split.total))," instead of ",m(bt),"."),
   h("button",{type:"button",className:"pc-link","aria-expanded":sp,onClick:()=>setSp(!sp)},sp?"Hide items":"Show what to buy where"),
   sp&&h("div",{className:"pc-split-g"},[[r.split.a,r.split.A],[r.split.b,r.split.B]].map(x=>h("div",{key:x[0]},h("b",null,x[0]),h("p",null,x[1].join(", ")))))),
  r.miss.length>0&&h("p",{className:"pc-miss"},r.miss.length," item",r.miss.length===1?"":"s"," not priced yet: ",r.miss.join(", "),". We’re adding them."),
  h("p",{className:"pc-warn",role:"note"},h("b",null,"Estimated prices. "),"These are AI estimates, not live shop prices. Real prices vary by branch, offers and pack size. Savings assume you buy this list every week."))}
function NtPcTeaser({cur}){const h=React.createElement,m=n=>ntPcMoney(cur,n);return h("div",{className:"pc-teaser"},
 h("div",{className:"pc-teaser-blur","aria-hidden":"true"},h("div",{className:"pc-hero"},h("div",{className:"pc-hero-l"},"You could save"),h("div",{className:"pc-hero-n"},m(412.36)),h("div",{className:"pc-hero-t"},"a year")),h("div",{className:"pc-card pc-list"},[1,2,3].map(i=>h("div",{key:i,className:"pc-row"},h("div",{className:"pc-row-b"},h("span",{className:"pc-row-n"},h("b",null,"Shop"),h("small",null,"+"+m(i*2))),h("span",{className:"pc-row-t"},m(40+i*3))))))),
 h("div",{className:"pc-teaser-c"},h("b",null,"See which shop is cheapest"),h("p",null,"Compare prices is part of Premium."),h("button",{type:"button",className:"pc-cta",onClick:()=>window.ntOpenPaywall&&window.ntOpenPaywall()},"See Premium")))}
// One view for both entry points. list = a saved shopping list (items fixed, no people), else the Compare tab.
function NtPriceCompare({list,onClose}){const h=React.createElement,S=React.useState,
 [cc,setCc]=S("uk"),[items,setItems]=S(()=>list?ntPcListItems(list):[]),[txt,setTxt]=S(""),[pick,setPick]=S([]),[people,setPeople]=S(1),[bud,setBud]=S(""),
 [usual,setUsual]=S(""),[ask,setAsk]=S(!1),[res,setRes]=S(null),[busy,setBusy]=S(!1),[err,setErr]=S(""),[lists,setLists]=S([]),ready=React.useRef(!1),req=React.useRef(0);
 React.useEffect(()=>{req.current++;setBusy(!1)},[cc,items]);
 React.useEffect(()=>{Promise.all([Promise.resolve(ee("user-locale")).catch(()=>null),Promise.resolve(ee("price-prefs")).catch(()=>null)]).then(([l,pp])=>{let c="uk",x={};try{c=JSON.parse(l||"{}").country||c}catch{}try{x=JSON.parse(pp||"{}")||{}}catch{}
  c=qe[x.country]?x.country:qe[c]?c:"uk";setCc(c);x.usual&&x.usual[c]&&setUsual(x.usual[c]);!list&&x.people&&setPeople(x.people);ready.current=x}).catch(()=>{});list||ntLists().then(setLists).catch(()=>{})},[]);
 const C=qe[cc]||qe.uk,cur=(C.currency||"").trim(),stores=(C.stores||[]).filter(s=>!/^(Rapid|Delivery)/.test(s.type||"")).map(s=>s.name);
 function save(x){const o=Object.assign({},ready.current||{},x);ready.current=o;te("price-prefs",JSON.stringify(o))}
 function setCountry(c){setCc(c);setPick([]);setRes(null);const u=((ready.current||{}).usual||{})[c]||"";setUsual(u);save({country:c})}
 function setU(s){setUsual(s);save({usual:Object.assign({},(ready.current||{}).usual,{[cc]:s})})}
 function add(){const v=txt.trim();if(!v)return;setItems(a=>a.concat(v.split(/\s*,\s*/).filter(Boolean)).slice(0,80));setTxt("");setRes(null)}
 async function go(u){if(!items.length){setErr("Add at least one item.");return}if(!(u||usual)){setAsk(!0);return}setAsk(!1);setErr("");setBusy(!0);const my=++req.current;
  try{const qs=items.map(x=>typeof x==="string"?x:x.q),r=await window.ntPriceRpc(cc,qs);if(my!==req.current)return;const qm=Object.create(null);items.forEach(o=>{if(typeof o==="object"){const k=o.q.trim().slice(0,120);(qm[k]=qm[k]||[]).push(o.qty)}});r&&Array.isArray(r.items)&&r.items.forEach(it=>{const a=qm[it.q];it.qty=a&&a.length?a.shift():void 0});setRes(r);list||save({people})}
  catch(e){my===req.current&&setErr(e&&e.message||"Couldn’t compare. Check your connection and try again.")}finally{my===req.current&&setBusy(!1)}}
 const calc=res&&res.premium?ntPriceCalc(res,pick,usual,list?1:people):null,B=parseFloat(bud)||0;
 const chips=h("div",{className:"pc-chips",role:"group","aria-label":"Shops to compare"},h("button",{type:"button",className:pick.length?"":"on","aria-pressed":!pick.length,onClick:()=>setPick([])},"All shops"),
  stores.map(s=>{const on=pick.indexOf(s)>=0;return h("button",{key:s,type:"button",className:on?"on":"","aria-pressed":on,onClick:()=>setPick(a=>on?a.filter(x=>x!==s):a.concat(s))},s)}));
 const body=h("div",{className:"pc"},
  !list&&h("div",{className:"pc-intro"},h("h2",null,"Compare prices"),h("p",null,"Find the cheapest shop for your list. Prices are estimates.")),
  list&&h("div",{className:"pc-intro"},h("h2",null,list.title||"Shopping list"),h("p",null,items.length," item",items.length===1?"":"s"," \xB7 prices are estimates")),
  !list&&h("div",{className:"pc-card pc-form"},
   h("label",{className:"pc-l",htmlFor:"pc-add"},"Items"),
   h("div",{className:"pc-add"},h("input",{id:"pc-add",value:txt,placeholder:"e.g. milk, eggs, rice",onChange:e=>setTxt(e.target.value.slice(0,200)),onKeyDown:e=>{e.key==="Enter"&&add()}}),h("button",{type:"button",onClick:add,disabled:!txt.trim()},"Add")),
   items.length>0&&h("div",{className:"pc-tags"},items.map((x,i)=>h("span",{key:i},x,h("button",{type:"button","aria-label":"Remove "+x,onClick:()=>{setItems(a=>a.filter((_,k)=>k!==i));setRes(null)}},"\xD7")))),
   lists.length>0&&h("select",{className:"pc-sel pc-from",value:"","aria-label":"Add items from a saved shopping list",onChange:e=>{const l=lists.find(x=>x.id===e.target.value);l&&(setItems(ntPcListItems(l).map(x=>(x.qty?x.qty+" ":"")+x.q).slice(0,80)),setRes(null))}},h("option",{value:""},"Use a saved shopping list…"),lists.slice(0,20).map(l=>h("option",{key:l.id,value:l.id},l.title+" \xB7 "+new Date(l.savedAt).toLocaleDateString("en-GB",{day:"numeric",month:"short"})))),
   h("div",{className:"pc-2 pc-1"},
    h("label",null,h("span",{className:"pc-l"},"Country"),h("select",{className:"pc-sel",value:cc,onChange:e=>setCountry(e.target.value)},Object.keys(qe).map(k=>h("option",{key:k,value:k},qe[k].name)))),
    h("label",null,h("span",{className:"pc-l"},"Your usual shop"),h("select",{className:"pc-sel",value:usual,onChange:e=>setU(e.target.value)},h("option",{value:""},"Choose…"),stores.map(s=>h("option",{key:s,value:s},s))))),
   h("div",{className:"pc-2"},
    h("div",null,h("span",{className:"pc-l"},"People"),h("div",{className:"pc-step",role:"group","aria-label":"People"},h("button",{type:"button","aria-label":"Fewer people",disabled:people<=1,onClick:()=>setPeople(Math.max(1,people-1))},"\u2212"),h("b",{"aria-live":"polite"},people," ",people===1?"person":"people"),h("button",{type:"button","aria-label":"More people",disabled:people>=20,onClick:()=>setPeople(Math.min(20,people+1))},"+"))),
    h("label",null,h("span",{className:"pc-l"},"Weekly budget"),h("span",{className:"pc-money"},h("i",null,cur),h("input",{type:"number",inputMode:"decimal",min:0,value:bud,placeholder:"Optional",onChange:e=>setBud(e.target.value.slice(0,7))}))))),
  h("div",{className:"pc-card pc-form"},h("span",{className:"pc-l"},"Shops to compare"),chips,list&&h("label",{className:"pc-ul"},h("span",{className:"pc-l"},"Your usual shop"),h("select",{className:"pc-sel",value:usual,onChange:e=>setU(e.target.value)},h("option",{value:""},"Choose…"),stores.map(s=>h("option",{key:s,value:s},s))))),
  ask&&h("div",{className:"pc-card pc-ask",role:"dialog","aria-label":"Your usual shop"},h("b",null,"Where do you usually shop?"),h("p",null,"We’ll show how much you could save against it. You can change it any time."),
   h("div",{className:"pc-chips"},stores.map(s=>h("button",{key:s,type:"button",onClick:()=>{setU(s);go(s)}},s)))),
  err&&h("p",{className:"pc-err",role:"alert"},err),
  !ask&&h("button",{type:"button",className:"pc-cta",onClick:()=>go(),disabled:busy||!items.length},busy?"Comparing…":res?"Compare again":"Compare prices"),
  res&&res.premium===!1&&h(NtPcTeaser,{cur}),
  calc&&h(NtPcResult,{r:calc,cur,budget:list?0:B}));
 if(!list)return body;
 return h("div",{className:"pc-sheet",role:"dialog","aria-modal":"true","aria-label":"Compare prices"},h("div",{className:"pc-sheet-h"},h("button",{type:"button",onClick:onClose,"aria-label":"Back"},"←"),h("b",null,"Compare prices")),body)}
function ntPcListItems(l){const o=[];(l.sections||[]).forEach(S=>(S.items||[]).forEach(I=>{I&&I.item&&o.push({q:String(I.item),qty:String(I.qty||"")})}));return o.slice(0,80)}
/*}ntPrice*/
`;
  p.one('function NtShopLists(){', CODE + 'function NtShopLists(){');

  // Food tab + header maps
  p.one('["lists","Lists"]]', '["lists","Lists"],["compare","Compare"]]');
  p.one('["plan","coach","recipes","recipe","out","eatsmart","fast","lists"].includes(t)', '["plan","coach","recipes","recipe","out","eatsmart","fast","lists","compare"].includes(t)');
  p.one('group:["coach","plan","recipes","recipe","out","eatsmart","fast","lists"]', 'group:["coach","plan","recipes","recipe","out","eatsmart","fast","lists","compare"]');
  p.all('eatsmart:"Food",fast:"Food",lists:"Food"', 'eatsmart:"Food",fast:"Food",lists:"Food",compare:"Food"', 2);
  p.one('fast:"fast",lists:"checkin",', 'fast:"fast",lists:"checkin",compare:"eatsmart",');
  p.one('t==="lists"&&React.createElement(NtSafe,{key:"t===\\"lists\\""},React.createElement(NtShopLists,null))',
    't==="lists"&&React.createElement(NtSafe,{key:"t===\\"lists\\""},React.createElement(NtShopLists,null)),t==="compare"&&React.createElement(NtSafe,{key:"t===\\"compare\\""},React.createElement(NtPriceCompare,null))');

  // Lists: "Compare prices" beside "Copy whole list"; opens the same view as a full-screen sheet
  p.one('function NtShopLists(){const[t,n]=p(null),', 'function NtShopLists(){const[pcL,setPcL]=p(null),[t,n]=p(null),');
  p.one('"\\u{1F4CB} Copy whole list"),',
    '"\\u{1F4CB} Copy whole list"),React.createElement("button",{type:"button",className:"pc-open",onClick:()=>setPcL(l)},"Compare prices"),pcL&&React.createElement(NtPriceCompare,{list:pcL,onClose:()=>setPcL(null)}),');

  p.css(String.raw`.pc{display:flex;flex-direction:column;gap:12px;padding-bottom:24px;color:#0E351D}
.pc-intro h2{font-size:22px;font-weight:800;letter-spacing:-.02em;margin:2px 0 4px}.pc-intro p{margin:0;font-size:13.5px;color:#5B6660}
.pc-card{background:#fff;border-radius:18px;padding:14px;box-shadow:0 0 0 1px rgba(15,36,24,.06)}
.pc-form{display:flex;flex-direction:column;gap:12px}
.pc-l{display:block;font-size:12.5px;font-weight:700;color:#5B6660;margin-bottom:6px}
.pc-add{display:flex;gap:8px}.pc-add input,.pc-sel,.pc-money{flex:1;min-width:0;height:44px;border-radius:12px;border:1.5px solid #E1E7DD;background:#fff;padding:0 12px;font:inherit;font-size:15px;color:#0E351D}
.pc-add button{flex:none;height:44px;padding:0 18px;border-radius:12px;border:0;background:#0E351D;color:#fff;font:inherit;font-weight:700;font-size:14px}.pc-add button:disabled{opacity:.4}
.pc-sel{width:100%;-webkit-appearance:none;appearance:none;background:#fff url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%278%27%3E%3Cpath d=%27M1 1l5 5 5-5%27 fill=%27none%27 stroke=%27%230E351D%27 stroke-width=%272%27/%3E%3C/svg%3E") no-repeat right 14px center;padding-right:34px;text-overflow:ellipsis}
.pc-2.pc-1{grid-template-columns:1fr}
.pc-step{display:flex;align-items:center;justify-content:space-between;height:44px;border-radius:12px;background:#F1F4EE;padding:0 4px}.pc-step button{width:40px;height:40px;border:0;background:none;font-size:20px;font-weight:700;color:#0E351D;border-radius:10px}.pc-step button:disabled{opacity:.3}.pc-step b{font-size:14px;white-space:nowrap}.pc-from{color:#3E7A00;font-weight:700}
.pc-tags{display:flex;flex-wrap:wrap;gap:6px}.pc-tags span{display:inline-flex;align-items:center;gap:2px;background:#EEF6E4;border-radius:999px;padding:4px 4px 4px 12px;font-size:13.5px;font-weight:600}
.pc-tags button{border:0;background:none;width:28px;height:28px;border-radius:50%;font-size:17px;color:#5B6660;line-height:1}
.pc-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pc-2>*{min-width:0}
.pc-money{display:flex;align-items:center;gap:6px}.pc-money i{font-style:normal;font-weight:700;color:#5B6660}.pc-money input{border:0;outline:0;min-width:0;flex:1;font:inherit;font-size:15px;color:#0E351D;background:none}
.pc-chips{display:flex;flex-wrap:wrap;gap:6px}.pc-chips button{border:1.5px solid #E1E7DD;background:#fff;border-radius:999px;padding:0 13px;min-height:36px;font:inherit;font-size:13.5px;font-weight:600;color:#0E351D}
.pc-chips button.on{background:#0E351D;border-color:#0E351D;color:#fff}
.pc-ul{margin-top:2px}
.pc-ask{background:#EEF6E4;box-shadow:none}.pc-ask b{font-size:15.5px}.pc-ask p{margin:4px 0 10px;font-size:13px;color:#4A5650}
.pc-err{margin:0;color:#B42318;font-size:13.5px;font-weight:600}
.pc-cta{width:100%;height:50px;border:0;border-radius:999px;background:#5DBC01;color:#fff;font:inherit;font-size:16px;font-weight:800}.pc-cta:disabled{opacity:.5}
.pc-res{display:flex;flex-direction:column;gap:12px;margin-top:4px}
.pc-hero{background:#0E351D;color:#fff;border-radius:22px;padding:18px 16px 14px}
.pc-hero-l{font-size:13px;font-weight:700;color:#BFE59A}.pc-hero-n{font-size:40px;font-weight:800;letter-spacing:-.03em;line-height:1.1;margin:2px 0 4px;font-variant-numeric:tabular-nums}.pc-hero-s{font-size:30px}
.pc-hero-t{font-size:13.5px;line-height:1.4;color:#DCEBD3}
.pc-seg{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:rgba(255,255,255,.1);border-radius:999px;padding:4px;margin-top:14px}
.pc-seg button{border:0;background:none;color:#DCEBD3;border-radius:999px;min-height:34px;font:inherit;font-size:12.5px;font-weight:700;padding:0 2px}.pc-seg button.on{background:#fff;color:#0E351D}
.pc-bud-t{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;color:#5B6660}.pc-bud-t b{color:#0E351D;font-variant-numeric:tabular-nums}
.pc-bar{height:8px;border-radius:99px;background:#EEF2EA;margin:8px 0 6px;overflow:hidden}.pc-bar i{display:block;height:100%;background:#5DBC01;border-radius:99px}.pc-bar.over i{background:#E8862A}
.pc-bud-n{font-size:12.5px;font-weight:700;color:#3E7A00}.pc-bar.over+.pc-bud-n{color:#B45309}
.pc-h{font-size:15px;font-weight:800;margin:6px 2px 0}
.pc-list{padding:4px 0}
.pc-row+.pc-row{border-top:1px solid #EEF2EA}
.pc-row-b{display:grid;grid-template-columns:1fr auto;gap:2px 10px;width:100%;border:0;background:none;text-align:left;padding:12px 14px;font:inherit;color:#0E351D}
.pc-row-n b{display:block;font-size:15px}.pc-row-n small{font-size:12.5px;color:#5B6660;font-weight:600}.pc-row.best .pc-row-n small{color:#3E7A00;font-weight:800}
.pc-row-t{font-size:16px;font-weight:800;align-self:center;font-variant-numeric:tabular-nums}
.pc-row-bar{grid-column:1/-1;height:4px;border-radius:9px;background:#F1F4EE;margin-top:6px;overflow:hidden}.pc-row-bar i{display:block;height:100%;background:#C9D6C1;border-radius:9px}.pc-row.best .pc-row-bar i{background:#5DBC01}
.pc-items{list-style:none;margin:0;padding:0 14px 10px}.pc-items li{display:flex;justify-content:space-between;gap:10px;padding:7px 0;font-size:13.5px}
.pc-items small{display:block;color:#7A847E;font-size:11.5px}.pc-ip{white-space:nowrap;font-weight:700;font-variant-numeric:tabular-nums}.pc-ip em{font-style:normal;color:#3E7A00;font-size:11.5px;font-weight:800;margin-right:6px}
.pc-split{background:#EEF6E4;box-shadow:none}.pc-split-t{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.pc-split-t b{font-size:15.5px}.pc-split-t span{font-size:13px;font-weight:800;color:#3E7A00;white-space:nowrap}
.pc-split>p{margin:6px 0 4px;font-size:13.5px;line-height:1.45;color:#2F3D35}
.pc-link{border:0;background:none;padding:6px 0;font:inherit;font-size:13.5px;font-weight:800;color:#3E7A00}
.pc-split-g{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px}.pc-split-g p{margin:2px 0 0;font-size:12.5px;line-height:1.45;color:#2F3D35}
.pc-miss{margin:0;font-size:12.5px;color:#5B6660;line-height:1.45}
.pc-warn{margin:0;font-size:12.5px;line-height:1.5;color:#5B6660;background:#FFF7E6;border-radius:14px;padding:10px 12px}.pc-warn b{color:#8A5300}
.pc-empty b{font-size:15px}.pc-empty p{margin:4px 0 0;font-size:13px;color:#5B6660}
.pc-teaser{position:relative}.pc-teaser-blur{filter:blur(6px);opacity:.7;pointer-events:none;display:flex;flex-direction:column;gap:12px}
.pc-teaser-c{position:absolute;left:12px;right:12px;top:50%;transform:translateY(-50%);background:#fff;border-radius:20px;padding:18px 16px;text-align:center;box-shadow:0 12px 32px rgba(14,53,29,.18)}
.pc-teaser-c b{font-size:17px}.pc-teaser-c p{margin:4px 0 12px;font-size:13.5px;color:#5B6660}
.pc-open{border:1.5px solid #5DBC01;background:#fff;color:#3E7A00;border-radius:999px;padding:7px 14px;font-weight:800;font-size:13px;font-family:inherit;cursor:pointer}
.pc-sheet{position:fixed;inset:0;z-index:2000;background:#F3F6F1;overflow-y:auto;padding:calc(env(safe-area-inset-top,0px) + 6px) 16px calc(env(safe-area-inset-bottom,0px) + 16px);font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.pc-sheet-h{display:flex;align-items:center;gap:8px;height:48px;margin-bottom:4px}.pc-sheet-h button{width:44px;height:44px;border:0;background:#fff;border-radius:50%;font-size:20px;color:#0E351D;box-shadow:0 0 0 1px rgba(15,36,24,.06)}.pc-sheet-h b{font-size:16px}`);
};
