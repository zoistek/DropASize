// Spec 010 R4: Eating out = search + Filters + "Where to buy", 6 dishes that fit the calories left (swipe one to swap,
// Undo, "Show other dishes"), and one button, "Find the cheapest meal": AI suggests the cheapest dishes and the places that sell them,
// inside the calories left, diet, allergies, filters and "Where to buy".
// Works for every country: places come from the country's shop list and the AI is told the country and currency.
module.exports = (p) => {
  p.one('function NtCheapMeals(props){', String.raw`function ntUsualShop(){try{var l=JSON.parse(localStorage.getItem("nt:user-locale")||"{}")||{},c=qe[l.country]||qe.uk;return(l.stores||[]).filter(function(n){return!(c.stores||[]).some(function(s){return s.name===n&&/^(Rapid|Delivery)/.test(s.type||"")})})[0]||""}catch(e){return""}}
function ntEoWhereTxt(w){return(w||[]).map(function(x){return x==="@r"?"any restaurant or café":x==="@t"?"any takeaway":x}).join(", ")}
function ntEoFiltTxt(f,diet){var r=[];f.max&&r.push("at most "+f.max+" kcal");f.p&&r.push("at least "+f.p+" g protein");f.lc&&r.push("low carb");f.lf&&r.push("low fat");(f.cu||[]).length&&r.push("cuisine: "+f.cu.join(" or "));(f.ty||[]).length&&r.push("from: "+f.ty.join(" or "));diet&&!/^(none|no restrictions)$/i.test(diet)&&r.push("diet: "+diet);return r.join("; ")}
function ntEoNutOk(x,f){var k=+x.kcal||0;return!(f.max&&k>f.max)&&!(f.p&&(+x.p||0)<f.p)&&!(f.lc&&k&&(+x.c||0)*4>k*.26)&&!(f.lf&&k&&(+x.f||0)*9>k*.3)}
function NtCheaper(props){var h=React.createElement,S=React.useState(null),st=S[0],setSt=S[1],T=React.useState(0),tick=T[0],setTick=T[1];
 React.useEffect(function(){var live=!0;setSt(null);(async function(){var cc=props.cc||"uk",C=qe[cc]||qe.uk,cur=(C.currency||"£").trim(),ft=ntEoFiltTxt(props.f||{},props.diet),wh=ntEoWhereTxt(props.where),
  key="cheaper|"+cc+"|"+Math.round(props.left/50)+"|"+ft+"|"+wh+"|"+ntAllergyNow(),rows=ntMpCache(key);
  try{if(!rows){var r=await Re("[DropASize:shop]\nYou are a food price analyst in "+C.name+". Suggest 6 of the cheapest filling meals someone can buy ready to eat there (restaurants, takeaways, cafés or supermarket ready meals), each under "+Math.round(props.left)+" kcal"+(ft?" and "+ft:"")+"."+(wh?" Only from: "+wh+".":"")+" Use real chains or shops that exist in "+C.name+"."+Ee(props.diet||"no restrictions")+" Typical current prices in "+cur+'. Cheapest first. Return JSON only: {"items":[{"dish":"...","place":"...","price":3.5,"kcal":450,"p":30,"c":40,"f":15}]}',0,900);
    rows=((r&&r.items)||[]).filter(function(x){return x&&x.dish&&+x.price>0&&+x.price<500&&!(+x.kcal>props.left)&&ntEoNutOk(x,props.f||{})&&ntDietOk({n:x.dish,ing:[]},String(props.diet||"")+" "+ntAllergyNow())}).map(function(x){return{n:String(x.dish).slice(0,80),where:String(x.place||"").slice(0,40),price:Math.round(+x.price*100)/100,k:+x.kcal||0,p:+x.p||0,c:+x.c||0,f:+x.f||0}}).sort(function(a,b){return a.price-b.price});rows.length&&ntMpCache(key,rows)}
   live&&setSt({cur:cur,rows:rows})}catch(e){live&&setSt({cur:cur,err:e&&e.message||"Couldn’t get ideas. Check your connection and try again."})}})();return function(){live=!1}},[tick]);
 var m=function(v){return ntPcMoney(st.cur,v)},rows=st&&st.rows||[];
 return h(React.Fragment,null,h("div",{className:"rd-scrim",onClick:props.onClose}),h("div",{className:"rd-sheet rd-fs rd-cheap",role:"dialog","aria-modal":"true","aria-label":"Cheapest meals",tabIndex:-1,onKeyDown:function(e){e.key==="Escape"&&props.onClose()}},
  h("div",{className:"rd-fs-h"},h("div",{style:{flex:1,minWidth:0}},h("div",{className:"rd-fs-k"},"Eating out"),h("h2",null,"Cheapest meals")),h("button",{type:"button",className:"rd-cal-nav","aria-label":"Close",onClick:props.onClose},h("svg",{width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.2,strokeLinecap:"round","aria-hidden":"true"},h("path",{d:"M6 6l12 12M18 6L6 18"})))),
  h("p",{className:"rd-cheap-note"},"Cheap meals under ",Math.round(props.left).toLocaleString()," kcal, and where to get them."),
  !st?h("p",{className:"rd-mut",role:"status"},"Finding cheap meals…")
  :st.err?h("div",{className:"pc-card pc-empty"},h("b",null,"Couldn’t get ideas"),h("p",null,st.err),h("button",{type:"button",className:"pc-cta",onClick:function(){setTick(tick+1)}},"Try again"),/premium|upgrade/i.test(st.err)&&h(NtPcTeaser,{cur:st.cur}))
  :!rows.length?h("p",{className:"rd-mut"},"Nothing found. Try fewer filters.")
  :h(React.Fragment,null,rows.map(function(x,i){return h("button",{key:x.n+x.where,type:"button",className:"rd-cheap-row",onClick:function(){props.onClose();ntOpenFood({n:x.n,k:x.k,p:x.p,c:x.c,f:x.f,serv:x.where,src:"Eating out"})}},h("span",{className:"rd-cheap-i"},i+1),h("span",{className:"rd-cheap-n"},h("b",null,x.n),h("small",null,x.where?x.where+" · ":"",Math.round(x.k)," kcal")),h("b",{className:"rd-cheap-p"},m(x.price)))}),
   h("p",{className:"rd-cheap-note",role:"note"},h("b",null,"Estimated prices. "),"AI estimates, not live prices. Real prices vary by branch and offers."))))}
function NtCheapMeals(props){`);

  p.one('[err,setErr]=React.useState(""),[,bump]=React.useState(0);',
    '[err,setErr]=React.useState(""),[,bump]=React.useState(0),[eq,setEq]=React.useState(""),[off,setOff]=React.useState(0),[skip,setSkip]=React.useState({}),[eoU,setEoU]=React.useState(null),[chp,setChp]=React.useState(!1),[wh,setWh0]=React.useState(()=>{try{return JSON.parse(localStorage.getItem("nt:eo-where")||"[]")||[]}catch{return[]}}),setWh=v=>{setWh0(v);setOff(0);try{localStorage.setItem("nt:eo-where",JSON.stringify(v))}catch{}};');

  // search + where narrow the dishes; 6 at a time from what is not swiped away
  p.one('fits=ntEoFit(rows,left,f,pr.diet),shown=more?fits:fits.slice(0,8)',
    String.raw`eqL=eq.trim().toLowerCase(),whShops=wh.filter(x=>x[0]!=="@"),whOk=r=>!wh.length||wh.includes("@r")&&/Restaurant|Café/.test(r[1])||wh.includes("@t")&&r[1]==="Takeaway"||whShops.length>0&&r[1]==="Supermarket",
  dok=String(pr.diet||"")+" "+ntAllergyNow(),fits=ntEoFit(rows,left,f,pr.diet).filter(r=>ntDietOk({n:r[2],ing:[]},dok)&&whOk(r)&&(!eqL||(r[2]+" "+r[0]).toLowerCase().includes(eqL))),pool=fits.filter(r=>!skip[r[2]]),shown=Array.from({length:Math.min(6,pool.length)},(_,i)=>pool[(off+i)%pool.length]),
  swipe=r=>{setSkip(s=>({...s,[r[2]]:1}));setEoU(r[2]);clearTimeout(window.__eoT);window.__eoT=setTimeout(()=>setEoU(null),5e3)},
  whList=[["@r","Restaurants"],["@t","Takeaways"]].concat(((qe[cc]&&qe[cc].stores)||[]).filter(s=>!/^(Rapid|Delivery)/.test(s.type||"")).map(s=>[s.name,s.name]))`);

  p.one('fits.length?shown.map((r,i)=>row(r,i===0))',
    'fits.length?(shown.length?shown.map((r,i)=>h("div",Object.assign({key:r[2],className:"rd-eo-sw"},ntSwipe(()=>swipe(r))),row(r,i===0&&!eqL))):h("div",{className:"rd-card rd-eo-box"},h("p",null,"You hid all these dishes."),h("button",{type:"button",className:"rd-link",onClick:()=>{setSkip({});setOff(0)}},"Show them again")))');
  p.one('fits.length>8&&h("button",{className:"rd-link rd-eo-more",onClick:()=>setMore(!more)},more?"Show less":"Show "+(fits.length-8)+" more")',
    'pool.length>6&&h("button",{className:"rd-link rd-eo-more",onClick:()=>setOff(off+6)},"Show other dishes")');

  p.one('h("div",{className:"rd-sh"},h("h2",null,"Dishes that fit")',
    String.raw`h("input",{type:"search",className:"rd-eo-q",placeholder:"Search dishes",value:eq,"aria-label":"Search dishes",onChange:e=>{setEq(e.target.value);setOff(0)}}),
   h("div",{className:"rd-eo-wh",role:"group","aria-label":"Where to buy"},h("b",null,"Where to buy"),h("div",{className:"rd-eo-whc"},h("button",{type:"button",className:"rd-dp-chip"+(wh.length?"":" on"),"aria-pressed":!wh.length,onClick:()=>setWh([])},"Anywhere"),whList.map(([k,l])=>h("button",{key:k,type:"button",className:"rd-dp-chip"+(wh.includes(k)?" on":""),"aria-pressed":wh.includes(k),onClick:()=>setWh(wh.includes(k)?wh.filter(x=>x!==k):wh.concat(k))},l)))),
   h("div",{className:"rd-sh"},h("h2",null,"Dishes that fit")`);

  // bottom: cheapest + cheaper options (replaces the 112 button)
  p.one('fits.length>0&&h(NtCheapBtn,{title:"Eating out",left,foods:fits.slice(0,25).map(r=>({n:r[2],k:r[3],p:r[4],c:r[5],f:r[6],serv:r[0]+" · "+r[1],src:"Eating out"}))}),',
    'h("div",{className:"rd-eo-cta"},h("button",{type:"button",className:"rd-btn",onClick:()=>setChp(!0)},"Find the cheapest meal")),chp&&h(NtCheaper,{cc,left,f,diet:pr.diet,where:wh,onClose:()=>setChp(!1)}),eoU&&h("div",{className:"rd-dp-toast",role:"status"},h("span",null,"Dish hidden"),h("button",{type:"button",onClick:()=>{setSkip(s=>{const n={...s};delete n[eoU];return n});setEoU(null)}},"Undo")),');

  // R6: plain saving line on every shop compare, measured against the usual shop (else the dearest)
  p.one('h("h3",{className:"pc-h"},props.title?"Whole day, cheapest first"',
    '(function(){var us=ntUsualShop(),u=rows.filter(function(x){return us&&x.shop.toLowerCase()===us.toLowerCase()})[0]||rows[rows.length-1],d=u.price-best.price;return d>.004&&h("p",{className:"rd-save"},"Buy at ",best.shop," and save ",h("b",null,m(d))," ",props.period||"today",u.shop!==rows[rows.length-1].shop||us?" (vs "+u.shop+")":"",".")})(),h("h3",{className:"pc-h"},props.title?"Whole day, cheapest first"');
  p.css(String.raw`#root .rd-eo-q{width:100%;box-sizing:border-box;margin:14px 0 0;min-height:48px;padding:0 16px;border:1px solid #d9e1d4;border-radius:14px;background:#fff;font:inherit;font-size:16px;color:#0E351D}
#root .rd-eo-wh{margin:14px 0 0}#root .rd-eo-wh>b{display:block;font-size:14px;color:#0E351D;margin-bottom:8px}
#root .rd-eo-whc{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:0 16px 2px}#root .rd-eo-whc>button{flex:none}
#root .rd-eo-sw{touch-action:pan-y}
#root .rd-eo-cta{margin-top:4px}#root .rd-eo-cta .rd-btn{width:100%;min-height:48px}`);
};
