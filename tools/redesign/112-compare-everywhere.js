// Spec 009 part C: a "Cheapest that fits" button at the bottom of Eating out, Shop (Picks, Takeaway, My day) and every
// Saved build. One AI estimate ("shop" allowance, Premium, server-gated) prices each food: ready-made at the cheapest
// restaurant/shop that sells it, home-made (has ingredients) at the cheapest supermarket. Foods over the calories
// left drop out. Tapping a row opens the food sheet, which keeps its own single-meal Compare.
// shortcut: cache is per phone (nt:meal-prices, 30 days) like 109; move to a server table when Supabase access is back.
module.exports = (p) => {
  p.one('function NtCheapMeals(props){', String.raw`function ntCheapPrompt(foods,cc,where,usual){var C=qe[cc]||qe.uk,cur=(C.currency||"£").trim(),stores=(C.stores||[]).filter(function(s){return!/^(Rapid|Delivery)/.test(s.type||"")}).map(function(s){return s.name}).slice(0,8);
 return"[DropASize:shop]\nYou are a food price analyst in "+C.name+". For each numbered item, estimate the typical current price of ONE portion in "+cur+" and the cheapest well-known place to get it. Ready-made items: the cheapest restaurant, takeaway chain or supermarket that sells it or something very close. Items marked HOME: what it costs to make one portion from its ingredients at the cheapest of these supermarkets: "+stores.join(", ")+"."+(where&&where.length?" Only use these places: "+ntEoWhereTxt(where)+".":"")+" Also give \"usual\": what the same thing typically costs "+(usual?"at "+usual:"at an average place")+".\nItems:\n"+
  foods.map(function(f,i){var ing=ntFoodIng(f);return(i+1)+". "+(ing.length?"HOME "+f.n+": "+ing.map(function(x){return(x.qty?x.qty+" ":"")+x.t}).join(", "):f.n+(f.serv||f.src?" ("+[f.src,f.serv].filter(Boolean).join(" · ")+")":""))}).join("\n")+
  '\nReturn JSON only: {"prices":[{"i":1,"price":3.5,"where":"Aldi","usual":4.2}]}'}
function NtCheapBtn(props){var h=React.createElement,S=React.useState(!1),open=S[0],setOpen=S[1];if(!props.foods||!props.foods.length)return null;
 return h(React.Fragment,null,h("button",{type:"button",className:"rd-btn rd-cheap-btn"+(props.small?" soft":""),onClick:function(){setOpen(!0)}},props.label||"Cheapest that fits"),open&&h(NtCheapSheet,{foods:props.foods,left:props.left,title:props.title,total:props.total,where:props.where,onClose:function(){setOpen(!1)}}))}
function NtCheapSheet(props){var h=React.createElement,S=React.useState(null),st=S[0],setSt=S[1],T=React.useState(0),tick=T[0],setTick=T[1];
 React.useEffect(function(){var live=!0;setSt(null);(async function(){var cc="uk";try{cc=JSON.parse(await ee("user-locale")||"{}").country||"uk"}catch(e){}if(!qe[cc])cc="uk";var cur=(qe[cc].currency||"£").trim(),left=props.left;
  if(left==null){try{var tg=Number(JSON.parse(await ee("daily-target")||"{}").calories)||0,eat=(ntLog(ntDayKey(0))||[]).reduce(function(a,x){return a+(Number(x&&x.kcal)||0)},0);left=tg?Math.max(0,tg-eat):null}catch(e){left=null}}
  var all=props.foods.slice(0,25),fit=left==null||props.total?all:all.filter(function(f){return!(Number(f.k)>left)}),use=fit.length?fit:all,
   us=ntUsualShop(),key="cheap|"+cc+"|"+(props.where||[]).join(",")+"|"+us+"|"+use.map(function(f){var j=JSON.stringify([f.n,f.k,f.s||f.serv||"",f.src||"",f.ing||f.ings||""]),hh=0;for(var q=0;q<j.length;q++)hh=(hh*31+j.charCodeAt(q))|0;return hh.toString(36)}).join("|"),rows=ntMpCache(key);rows&&(rows=rows.map(function(x){return Object.assign({},x,{f:use[x.i-1]||x.f})}));
  try{if(!rows){var r=await Re(ntCheapPrompt(use,cc,props.where,us),0,Math.min(2500,300+use.length*60));rows=((r&&r.prices)||[]).map(function(x){var f=use[(+x.i||0)-1];return f&&+x.price>0&&+x.price<500?{i:+x.i,f:f,price:Math.round(+x.price*100)/100,where:String(x.where||"").slice(0,40),usual:+x.usual>0?Math.round(+x.usual*100)/100:0}:null}).filter(Boolean);
    var seen={};rows=rows.filter(function(x){return seen[x.i]?!1:(seen[x.i]=1)}).sort(function(a,b){return a.price-b.price});rows.length&&ntMpCache(key,rows)}
   rows=rows.filter(function(x){return left==null||props.total||!fit.length||!(Number(x.f.k)>left)});
   live&&setSt({cur:cur,rows:rows,left:left,over:!fit.length,us:us})}catch(e){live&&setSt({cur:cur,err:e&&e.message||"Couldn’t get prices. Check your connection and try again."})}})();return function(){live=!1}},[tick]);
 var m=function(v){return ntPcMoney(st.cur,v)},rows=st&&st.rows||[],best=rows[0];
 return h(React.Fragment,null,h("div",{className:"rd-scrim",onClick:props.onClose}),h("div",{className:"rd-sheet rd-fs rd-cheap",role:"dialog","aria-modal":"true","aria-label":"Cheapest that fits",tabIndex:-1,ref:function(el){el&&!el.contains(document.activeElement)&&el.focus({preventScroll:!0})},onKeyDown:function(e){e.key==="Escape"&&props.onClose()}},
  h("div",{className:"rd-fs-h"},h("div",{style:{flex:1,minWidth:0}},h("div",{className:"rd-fs-k"},props.title||"Food"),h("h2",null,"Cheapest that fits")),h("button",{type:"button",className:"rd-cal-nav","aria-label":"Close",onClick:props.onClose},h("svg",{width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.2,strokeLinecap:"round","aria-hidden":"true"},h("path",{d:"M6 6l12 12M18 6L6 18"})))),
  !st?h("p",{className:"rd-mut",role:"status"},"Checking prices…")
  :st.err?h("div",{className:"pc-card pc-empty"},h("b",null,"Couldn’t get prices"),h("p",null,st.err),h("button",{type:"button",className:"pc-cta",onClick:function(){setTick(tick+1)}},"Try again"),/premium|upgrade/i.test(st.err)&&h(NtPcTeaser,{cur:st.cur}))
  :!rows.length?h("p",{className:"rd-mut"},"No prices for these yet. Try again later.")
  :h(React.Fragment,null,
   h("section",{className:"pc-hero rd-cheap-hero","aria-label":"Cheapest"},h("div",{className:"pc-hero-l"},props.total?"The whole day, cheapest":st.over?"Cheapest (none fit your calories left)":"Cheapest within "+Math.round(st.left||0).toLocaleString()+" kcal left"),h("div",{className:"pc-hero-n"},m(props.total?rows.reduce(function(a,x){return a+x.price},0):best.price)),props.total?h("div",{className:"pc-hero-t"},rows.length," foods, each from its cheapest place."):h("div",{className:"pc-hero-t"},best.f.n,best.where?" at "+best.where:"",". ",Math.round(Number(best.f.k)||0)," kcal.")),!props.total&&best.usual>best.price&&h("p",{className:"rd-save"},"Buy it at ",best.where||"the cheapest place"," and save ",h("b",null,m(best.usual-best.price))," today",st.us?" (vs "+st.us+")":"","."),
   props.total&&rows.length>1&&h("p",{className:"rd-cheap-note"},"The whole day: about ",h("b",null,m(rows.reduce(function(a,x){return a+x.price},0))),", buying each at its cheapest place."),props.total&&rows.reduce(function(a,x){return a+Math.max(0,x.usual-x.price)},0)>0&&h("p",{className:"rd-save"},"Buy each at its cheapest place and save ",h("b",null,m(rows.reduce(function(a,x){return a+Math.max(0,x.usual-x.price)},0)))," today."),
   rows.map(function(x,i){return h("button",{key:i,type:"button",className:"rd-cheap-row",onClick:function(){props.onClose();ntOpenFood(x.f)}},h("span",{className:"rd-cheap-i"},i+1),h("span",{className:"rd-cheap-n"},h("b",null,x.f.n),h("small",null,Math.round(Number(x.f.k)||0)," kcal",x.where?" · "+x.where:"",x.usual>x.price?" · save "+m(x.usual-x.price):"")),h("b",{className:"rd-cheap-p"},m(x.price)))}),
   h("p",{className:"rd-cheap-note",role:"note"},h("b",null,"Estimated prices. "),"AI estimates, not live prices. Real prices vary by branch, offers and size. Tap one to compare shops for it."))))}
function NtCheapMeals(props){`);

  // Eating out: bottom of the dish list
  p.one('cc!=="uk"&&h("button",{type:"button",className:"rd-link",disabled:busy,onClick:getLocal}',
    'fits.length>0&&h(NtCheapBtn,{title:"Eating out",left,foods:fits.slice(0,25).map(r=>({n:r[2],k:r[3],p:r[4],c:r[5],f:r[6],serv:r[0]+" · "+r[1],src:"Eating out"}))}),cc!=="uk"&&h("button",{type:"button",className:"rd-link",disabled:busy,onClick:getLocal}');

  // Shop: one button under whichever result is showing (Picks, whole day, Takeaway, My day); flex order puts it last
  p.one('return React.createElement("div",null,React.createElement("div",{className:"rd-seg ntc-seg rd-eo-modes"',
    'return React.createElement("div",{className:"rd-shop-root"},!y&&React.createElement(NtCheapBtn,{total:t==="myday"||t==="shop"&&O==="fullday",title:t==="takeaway"?"Takeaway":t==="myday"?"My day":"Picks",foods:(t==="myday"&&Z?ntBuildFoods(Z):t==="shop"&&O==="fullday"&&G?ntBuildFoods(G):(t==="shop"||t==="takeaway")&&u?ntBuildFoods(u):[]).map(x=>Object.assign({src:t==="takeaway"?"Takeaway":t==="myday"?"My day":"Picks",serv:t==="takeaway"?d:o},x))}),React.createElement("div",{className:"rd-seg ntc-seg rd-eo-modes"');

  // Saved: each build
  p.one('h(NtBuildFoods,{r:build.result,src:build.source}),',
    'h(NtBuildFoods,{r:build.result,src:build.source}),h(NtCheapBtn,{small:!0,total:/day/i.test(build.source||""),title:build.source,foods:ntBuildFoods(build.result).map(x=>Object.assign({src:build.source},x))}),');

  p.css(String.raw`#root .rd-cheap-btn{width:100%;margin:14px 0 6px;min-height:48px}
#root .rd-shop-root{display:flex;flex-direction:column}#root .rd-shop-root>*{flex-shrink:0}#root .rd-shop-root>.rd-cheap-btn{order:99}
#root .rd-cheap-hero{margin:4px 0 12px}
#root .rd-save{margin:0 0 12px;padding:12px 14px;border-radius:14px;background:#EEF6E6;color:#0E351D;font-size:15px;line-height:1.4}#root .rd-save b{color:#2E7D0A}`);
};
