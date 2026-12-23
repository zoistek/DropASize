// Owner feedback: Compare on a food sheet showed "No prices" for Shop and Eating out items and an ingredient
// shopping list for recipes. Compare now shows ONE price for the meal at each shop: what one serving costs to make
// (recipes, meals) or what the item costs (shop, takeaway, eating out: the place it is from and similar elsewhere).
// AI estimate ("shop" allowance, Premium), saved on the phone for 30 days so the same meal is not asked again.
// shortcut: cache is per phone, not shared between members; move to a server table when Supabase access is back.
module.exports = (p) => {
  p.one('function NtFoodSheet(props){', String.raw`var NT_MP_KEY="nt:meal-prices",NT_MP_TTL=30*864e5;
function ntMpCache(k,v){var all={};try{all=JSON.parse(localStorage.getItem(NT_MP_KEY)||"{}")||{}}catch(e){}
 if(v===undefined){var x=all[k];return x&&Date.now()-x.t<NT_MP_TTL?x.r:null}
 all[k]={t:Date.now(),r:v};var ks=Object.keys(all);ks.length>150&&ks.sort(function(a,b){return all[a].t-all[b].t}).slice(0,ks.length-150).forEach(function(q){delete all[q]});
 try{localStorage.setItem(NT_MP_KEY,JSON.stringify(all))}catch(e){}}
// eating out / takeaway dishes compare restaurants; "Any (shop) · Supermarket" items compare supermarkets
function ntMpOut(f){return(f.src==="Eating out"||f.src==="Takeaway")&&!/\b(shop|supermarket)\b/i.test(String(f.serv||""))}
function ntMpPrompt(f,ing,cc){var C=qe[cc]||qe.uk,cur=(C.currency||"£").trim(),stores=(C.stores||[]).filter(function(s){return!/^(Rapid|Delivery)/.test(s.type||"")}).map(function(s){return s.name}).slice(0,8),
  n=String(f.n||"this food"),where=[f.src,f.serv].filter(Boolean).join(" · "),out=ntMpOut(f),
  ask=ing.length?'what it costs to make ONE serving of "'+n+'" at home with these ingredients, buying them at each shop. Count only the share of each pack used in one serving, not whole packs.\nIngredients:\n- '+ing.map(function(x){return(x.qty?x.qty+" ":"")+x.t}).join("\n- ")+"\nShops: "+stores.join(", ")+'. "item" is the dish name.'
  :out?'the price of ONE "'+n+'"'+(where?" ("+where+")":"")+" at the place it is from, and of the closest similar dish at 4 other popular chains in "+C.name+'. "shop" is the restaurant or chain, "item" is the dish there.'
  :'the price of ONE "'+n+'"'+(where?" ("+where+")":"")+" at each shop, or the closest item that shop sells.\nShops: "+stores.join(", ")+'. "item" is the product at that shop.';
 return"[DropASize:shop]\nYou are a food price analyst in "+C.name+". Estimate "+ask+'\nTypical current prices in '+cur+'. Leave out a shop that sells nothing similar. Return JSON only: {"prices":[{"shop":"...","item":"...","price":2.5}]}'}
function ntMpRows(r){var seen={};return((r&&r.prices)||[]).map(function(x){return{shop:String(x&&x.shop||"").trim().slice(0,40),item:String(x&&x.item||"").trim().slice(0,80),price:Math.round(Number(x&&x.price)*100)/100}})
 .filter(function(x){if(!x.shop||!(x.price>0)||x.price>500||seen[x.shop.toLowerCase()])return!1;seen[x.shop.toLowerCase()]=1;return!0}).sort(function(a,b){return a.price-b.price})}
function NtMealCompare(props){var h=React.createElement,f=props.food||{},ing=props.ing||[],S=React.useState(null),st=S[0],setSt=S[1],T=React.useState(0),tick=T[0],setTick=T[1];
 React.useEffect(function(){var live=!0;setSt(null);(async function(){var cc="uk";try{cc=JSON.parse(await ee("user-locale")||"{}").country||"uk"}catch(e){}if(!qe[cc])cc="uk";
  var cur=(qe[cc].currency||"£").trim(),key=cc+"|"+String(f.n||"")+"|"+(f.src||"")+"|"+(f.serv||"")+"|"+ing.map(function(x){return x.qty+x.q}).join(","),rows=ntMpCache(key);
  try{if(!rows){rows=ntMpRows(await Re(ntMpPrompt(f,ing,cc),0,700));rows.length&&ntMpCache(key,rows)}live&&setSt({cur:cur,rows:rows})}
  catch(e){live&&setSt({cur:cur,err:e&&e.message||"Couldn’t get prices. Check your connection and try again."})}})();return function(){live=!1}},[tick]);
 var m=function(v){return ntPcMoney(st.cur,v)},rows=st&&st.rows||[],best=rows[0],max=rows.length?rows[rows.length-1].price:1,out=ntMpOut(f),
  body=!st?h("p",{className:"pc-busy",role:"status"},"Checking prices…")
  :st.err?h("div",{className:"pc-card pc-empty"},h("b",null,"Couldn’t get prices"),h("p",null,st.err),h("button",{type:"button",className:"pc-cta",onClick:function(){setTick(tick+1)}},"Try again"),/premium|upgrade/i.test(st.err)&&h(NtPcTeaser,{cur:st.cur}))
  :!rows.length?h("div",{className:"pc-card pc-empty"},h("b",null,"No prices for this one"),h("p",null,"We couldn’t find a price for it. Try again later."),h("button",{type:"button",className:"pc-cta",onClick:function(){setTick(tick+1)}},"Try again"))
  :h("div",{className:"pc-res"},
   h("section",{className:"pc-hero","aria-label":"Cheapest"},h("div",{className:"pc-hero-l"},ing.length?"Cheapest to make":"Cheapest"),h("div",{className:"pc-hero-n"},m(best.price)),
    h("div",{className:"pc-hero-t"},(ing.length?"per serving, shopping at ":"at ")+best.shop+(rows.length>1&&rows[rows.length-1].price>best.price?". Up to "+m(rows[rows.length-1].price-best.price)+" less than elsewhere.":"."))),
   h("h3",{className:"pc-h"},ing.length?"One serving, cheapest first":out?"Where to get it, cheapest first":"Shops, cheapest first"),
   h("div",{className:"pc-card pc-list"},rows.map(function(s,i){return h("div",{key:s.shop,className:"pc-row"+(i===0?" best":"")},h("div",{className:"pc-row-b"},
    h("span",{className:"pc-row-n"},h("b",null,s.shop),h("small",null,ing.length||!s.item?(i===0?"Cheapest":"+"+m(s.price-best.price)):s.item)),
    h("span",{className:"pc-row-t"},m(s.price)),h("span",{className:"pc-row-bar","aria-hidden":"true"},h("i",{style:{width:Math.max(6,s.price/max*100)+"%"}}))))})),
   h("p",{className:"pc-warn",role:"note"},h("b",null,"Estimated prices. "),"AI estimates, not live prices. Real prices vary by branch, offers and size."));
 return h("div",{className:"pc-sheet",role:"dialog","aria-modal":"true","aria-label":"Compare prices"},h("div",{className:"pc-sheet-h"},h("button",{type:"button",onClick:props.onClose,"aria-label":"Back"},"←"),h("b",null,"Compare prices")),
  h("div",{className:"pc"},h("div",{className:"pc-intro"},h("h2",null,String(f.n||"Food")),h("p",null,ing.length?"Price for one serving at each shop":f.serv||f.src||"Price at each shop")),body))}
function NtFoodSheet(props){`);
  p.one('cmp&&h(NtPriceCompare,{list:{title:n,sections:[{items:items.map(function(x){return{item:x.q,qty:x.qty}})}]},onClose:function(){setCmp(!1)}}))}',
    'cmp&&h(NtMealCompare,{food:f,ing:ing,onClose:function(){setCmp(!1)}}))}');
  p.css('#root .pc-busy{padding:24px 4px;color:var(--mut,#5b6b60)}#root .pc-empty .pc-cta{margin-top:12px}#root div.pc-row-b{box-sizing:border-box}');
};
