// Spec 011 US1 + US4: every shop in a compare list opens. Food you cook shows each ingredient's price at that shop and a
// total that is the sum of those lines; ready-made food shows the product and its price. Every shop row has "Nearest",
// a plain Google Maps link (the app's onShouldStartLoadWithRequest hands https links to the phone, so the Maps app opens
// if installed, else the browser). `chosen` (week plan) turns the hero into "You chose X ... you'd save £Z".
module.exports = (p) => {
  // the AI also returns one price per ingredient; "whole" foods (a week) are priced as amounts to buy, not one serving
  p.one(`ask=ing.length?'what it costs to make ONE serving of "'+n+'" at home with these ingredients, buying them at each shop. Count only the share of each pack used in one serving, not whole packs.`,
    `ask=ing.length?(f.whole?'what these ingredient amounts for "'+n+'" cost at each shop. Count only the share of each pack that gets used, not whole packs.':'what it costs to make ONE serving of "'+n+'" at home with these ingredients, buying them at each shop. Count only the share of each pack used in one serving, not whole packs.')+' For each shop give "lines": one price per ingredient, in the same order as listed, null if that shop does not sell it.`);
  p.one(`Return JSON only: {"prices":[{"shop":"...","item":"...","price":2.5}]}'}`,
    `Return JSON only: {"prices":[{"shop":"...","item":"...","price":2.5'+(ing.length?',"lines":[{"t":"...","price":0.4}]':'')+'}]}'}`);
  p.span('function ntMpRows(r){', 'function NtFoodSheet(props){', String.raw`function ntNearUrl(shop){return"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(String(shop||"").trim()+" near me")}
function NtNear(props){var h=React.createElement;return props.shop?h("a",{className:"nt-near",href:ntNearUrl(props.shop),target:"_blank",rel:"noopener noreferrer","aria-label":"Nearest "+props.shop+" on Google Maps",onClick:function(e){e.stopPropagation()}},
 h("svg",{width:15,height:15,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},h("path",{d:"M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"}),h("circle",{cx:12,cy:9.5,r:2.5})),"Nearest"):null}
function ntBdTotal(ln){return Math.round((ln||[]).reduce(function(a,l){return a+(l&&l.price>0?l.price:0)},0)*100)/100}
// chosen shop vs cheapest: {best, chosen, save} (save 0 = chosen is already cheapest); null chosen if it wasn't priced
function ntWeekSave(rows,chosen){var full=(rows||[]).filter(function(x){return!x.miss}),b=full[0];if(!b)return null;var c=chosen&&full.filter(function(x){return x.shop.toLowerCase()===String(chosen).toLowerCase()})[0]||null,d=c?Math.round((c.price-b.price)*100)/100:0;return{best:b,chosen:c,save:d>.004?d:0}}
function ntMpRows(r,want){var seen={};return((r&&r.prices)||[]).map(function(x){var got=Array.isArray(x&&x.lines)?x.lines:null,ln=got&&(got.length||want)?(want&&want.length?want.map(function(w,k){return got[k]||{t:w.t,price:null}}):got.slice(0,120)).map(function(l){var v=Number(l&&l.price);return{t:String(l&&l.t||"").trim().slice(0,80),price:v>0&&v<500?Math.round(v*100)/100:null}}):null;
  return{shop:String(x&&x.shop||"").trim().slice(0,40),item:String(x&&x.item||"").trim().slice(0,80),price:ln?ntBdTotal(ln):Math.round(Number(x&&x.price)*100)/100,lines:ln,miss:ln?ln.filter(function(l){return l.price==null}).length:0}})
 .filter(function(x){if(!x.shop||!(x.price>0)||x.price>(x.lines?5e3:500)||seen[x.shop.toLowerCase()])return!1;seen[x.shop.toLowerCase()]=1;return!0}).sort(function(a,b){return(a.miss?1:0)-(b.miss?1:0)||a.price-b.price})}
function NtMealCompare(props){var h=React.createElement,f=props.food||{},ing=props.ing||[],S=React.useState(null),st=S[0],setSt=S[1],T=React.useState(0),tick=T[0],setTick=T[1],O=React.useState(null),open=O[0],setOpen=O[1];
 React.useEffect(function(){var live=!0;setSt(null);(async function(){var cc="uk";try{cc=JSON.parse(await ee("user-locale")||"{}").country||"uk"}catch(e){}if(!qe[cc])cc="uk";
  var cur=(qe[cc].currency||"£").trim(),key="v2|"+cc+"|"+String(f.n||"")+"|"+(f.src||"")+"|"+(f.serv||"")+"|"+ing.map(function(x){return x.qty+(x.t||x.q)}).join(","),rows=ntMpCache(key);
  try{if(!rows){rows=ntMpRows(await Re(ntMpPrompt(f,ing,cc),0,Math.min(8e3,700+ing.length*110)),ing.length?ing:null);rows.length&&ntMpCache(key,rows)}live&&setSt({cur:cur,rows:rows})}
  catch(e){live&&setSt({cur:cur,err:e&&e.message||"Couldn’t get prices. Check your connection and try again."})}})();return function(){live=!1}},[tick]);
 var m=function(v){return ntPcMoney(st.cur,v)},rows=st&&st.rows||[],full=rows.filter(function(x){return!x.miss}),best=full[0]||rows[0],worst=full[full.length-1]||best,max=rows.length?Math.max.apply(null,rows.map(function(x){return x.price})):1,out=ntMpOut(f),ws=props.chosen?ntWeekSave(rows,props.chosen):null,
  lab=function(s,k){var x=s.lines&&s.lines.length===ing.length&&ing[k];return x?(x.qty?x.qty+" ":"")+x.t:s.lines[k].t},
  detail=function(s){return s.lines&&s.lines.length?h("ul",{className:"pc-items"},s.lines.map(function(l,k){return h("li",{key:k},h("span",null,lab(s,k)),h("span",{className:"pc-ip"+(l.price==null?" pc-nf":"")},l.price==null?"Not found":m(l.price)))}),
    h("li",{className:"pc-tot"},h("span",null,"Total at ",s.shop),h("span",{className:"pc-ip"},m(s.price))),s.miss>0&&h("li",{className:"pc-miss"},h("span",null,"The total leaves out ",s.miss===1?"1 item":s.miss+" items"," not found here.")))
   :h("ul",{className:"pc-items"},h("li",null,h("span",null,s.item||String(f.n||"This food")),h("span",{className:"pc-ip"},m(s.price))))},
  body=!st?h("p",{className:"pc-busy",role:"status"},"Checking prices…")
  :st.err?h("div",{className:"pc-card pc-empty"},h("b",null,"Couldn’t get prices"),h("p",null,st.err),h("button",{type:"button",className:"pc-cta",onClick:function(){setTick(tick+1)}},"Try again"),/premium|upgrade/i.test(st.err)&&h(NtPcTeaser,{cur:st.cur}))
  :!rows.length?h("div",{className:"pc-card pc-empty"},h("b",null,"No prices for this one"),h("p",null,"We couldn’t find a price for it. Try again later."),h("button",{type:"button",className:"pc-cta",onClick:function(){setTick(tick+1)}},"Try again"))
  :h("div",{className:"pc-res"},
   h("p",{className:"pc-note-top",role:"note"},"Prices are estimates and may differ in store."),
   ws&&ws.chosen?h("section",{className:"pc-hero","aria-label":"Your shop vs cheapest"},h("div",{className:"pc-hero-l"},ws.save?"You could save":"Good choice"),h("div",{className:"pc-hero-n"},ws.save?m(ws.save):m(ws.chosen.price)),
     h("div",{className:"pc-hero-t"},ws.save?"You chose "+ws.chosen.shop+". "+(props.what||"This")+" costs "+m(ws.chosen.price)+" there. At "+ws.best.shop+" it's "+m(ws.best.price)+", so you'd save "+m(ws.save)+".":ws.chosen.shop+" is already the cheapest for "+(props.what||"this").toLowerCase()+"."))
   :h("section",{className:"pc-hero","aria-label":"Cheapest"},h("div",{className:"pc-hero-l"},ing.length?"Cheapest to make":"Cheapest"),h("div",{className:"pc-hero-n"},m(best.price)),
    h("div",{className:"pc-hero-t"},(props.per||(ing.length?"per serving, shopping at ":"at "))+best.shop+(worst&&worst.price>best.price?". Up to "+m(worst.price-best.price)+" less than elsewhere.":".")+(best.miss?" Some items weren't priced, so this is a part total.":""))),
   !props.chosen&&(function(){var us=ntUsualShop(),u=full.filter(function(x){return us&&x.shop.toLowerCase()===us.toLowerCase()})[0]||worst,d=u&&!best.miss?u.price-best.price:0;return d>.004&&h("p",{className:"rd-save"},"Buy at ",best.shop," and save ",h("b",null,m(d))," ",props.period||"today", u.shop!==worst.shop||us?" (vs "+u.shop+")":"",".")})(),
   h("h3",{className:"pc-h"},(props.chosen?"Your week":props.title?"Whole day":ing.length?"One serving":out?"Where to get it":"Shops")+", cheapest first. Tap a shop to see "+(ing.length?"every item.":"what you'd buy.")),
   h("div",{className:"pc-card pc-list"},rows.map(function(s,i){var on=open===s.shop,mine=props.chosen&&s.shop.toLowerCase()===String(props.chosen).toLowerCase();return h("div",{key:s.shop,className:"pc-row"+(i===0?" best":"")+(on?" on":"")},
    h("button",{type:"button",className:"pc-row-b","aria-expanded":on,onClick:function(){setOpen(on?null:s.shop)}},
     h("span",{className:"pc-row-n"},h("b",null,s.shop),h("small",null,s.miss?"Missing "+(s.miss===1?"1 item":s.miss+" items"):s===best?"Cheapest":"+"+m(s.price-best.price),mine?" · your pick":"",!ing.length&&s.item&&!props.chosen?" · "+s.item:"")),
     h("span",{className:"pc-row-t"},m(s.price),h("span",{className:"pc-chev","aria-hidden":"true"},on?"▴":"▾")),h("span",{className:"pc-row-bar","aria-hidden":"true"},h("i",{style:{width:Math.max(6,s.price/max*100)+"%"}}))),
    on&&detail(s),h("div",{className:"pc-row-x"},h(NtNear,{shop:s.shop})))})));
 return h("div",{className:"pc-sheet",role:"dialog","aria-modal":"true","aria-label":"Compare prices"},h("div",{className:"pc-sheet-h"},h("button",{type:"button",onClick:props.onClose,"aria-label":"Back"},"←"),h("b",null,"Compare prices")),
  h("div",{className:"pc"},h("div",{className:"pc-intro"},h("h2",null,props.title||String(f.n||"Food")),h("p",null,props.sub||(ing.length?"Price for one serving at each shop":f.serv||f.src||"Price at each shop"))),body))}
function NtFoodSheet(props){`);
  // shopping-list compare (100): Nearest under each store row
  p.one('on&&h("ul",{className:"pc-items"}', 'h("div",{className:"pc-row-x"},h(NtNear,{shop:s.store})),on&&h("ul",{className:"pc-items"}');
  // cheapest-that-fits (112): Nearest beside each place
  p.one('rows.map(function(x,i){return h("button",{key:i,type:"button",className:"rd-cheap-row",onClick:function(){props.onClose();ntOpenFood(x.f)}},h("span",{className:"rd-cheap-i"},i+1),h("span",{className:"rd-cheap-n"},h("b",null,x.f.n),h("small",null,Math.round(Number(x.f.k)||0)," kcal",x.where?" · "+x.where:"",x.usual>x.price?" · save "+m(x.usual-x.price):"")),h("b",{className:"rd-cheap-p"},m(x.price)))}),',
    'rows.map(function(x,i){return h("div",{key:i,className:"rd-cheap-rw"},h("button",{type:"button",className:"rd-cheap-row",onClick:function(){props.onClose();ntOpenFood(x.f)}},h("span",{className:"rd-cheap-i"},i+1),h("span",{className:"rd-cheap-n"},h("b",null,x.f.n),h("small",null,Math.round(Number(x.f.k)||0)," kcal",x.where?" · "+x.where:"",x.usual>x.price?" · save "+m(x.usual-x.price):"")),h("b",{className:"rd-cheap-p"},m(x.price))),x.where&&h(NtNear,{shop:x.where}))}),');
  p.css(`#root .nt-near{display:inline-flex;align-items:center;gap:5px;min-height:40px;padding:0 14px;border-radius:999px;border:1.5px solid var(--line,#dfe6dc);background:#fff;color:#0E351D;font:700 13px/1 'Plus Jakarta Sans',system-ui,sans-serif;text-decoration:none;-webkit-tap-highlight-color:transparent}
#root .nt-near:active{background:#EEF6E6}#root .nt-near svg{color:#5DBC01}
#root .pc-row-x{padding:0 14px 12px}#root .pc-row.on{background:#F7FAF4}
#root .pc-chev{margin-left:6px;font-size:12px;color:var(--mut,#5b6b60)}
#root .pc-items li.pc-tot{border-top:1.5px solid var(--line,#dfe6dc);font-weight:800;padding-top:10px;margin-top:4px}
#root .pc-items .pc-nf{color:var(--mut,#5b6b60);font-weight:600}#root .pc-items li.pc-miss{color:var(--mut,#5b6b60);font-size:12.5px}
#root .pc-note-top{margin:0 0 12px;font-size:12.5px;color:var(--mut,#5b6b60)}
#root .rd-cheap-rw{display:flex;flex-direction:column;gap:6px;margin-bottom:8px}#root .rd-cheap-rw .rd-cheap-row{margin-bottom:0}#root .rd-cheap-rw .nt-near{align-self:flex-start;margin-left:40px}`);
};
