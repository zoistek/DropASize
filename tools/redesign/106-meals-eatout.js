// 008 Part B: Meals plans what is left today (by the clock), the meal-type control and every filter drive a
// swipeable row of options, "Cheapest options" ranks them by estimated ingredient cost, and Eating out gets
// "fits what's left" dishes with a filter sheet (calories, protein, carbs/fat, cuisine, place) plus an AI dish
// list for countries outside the UK, kept on the phone. Food logs keep the same shape.
module.exports = (p) => {
  const HELP = String.raw`/*ntPlan{*/
var NT_SLOTS=["Breakfast","Lunch","Snack","Dinner"],NT_SLOT_OF={Breakfast:"Breakfast",Lunch:"Lunch",Dinner:"Dinner",Snacks:"Snack"};
function ntSlotNow(d){var h=(d||new Date()).getHours();return h<11?"Breakfast":h<15?"Lunch":h<17?"Snack":h<22?"Dinner":"Snack"}
function ntSlotsAhead(d){var h=(d||new Date()).getHours();return h>=22?["Snack"]:NT_SLOTS.slice(NT_SLOTS.indexOf(ntSlotNow(d)))}
// split what is left today across the meals still to come (plus a meal type the member picked);
// a calorie filter fixes the picked meal's size inside its band and the rest share what remains
function ntMealPlan(left,shares,ahead,sel,kc){var P=ahead.slice();sel&&P.indexOf(sel)<0&&P.push(sel);P=NT_SLOTS.filter(function(s){return P.indexOf(s)>=0});
 var b={},sum=function(L){return L.reduce(function(a,s){return a+(shares[s]||0)},0)},S=sum(P)||1;P.forEach(function(s){b[s]=left*(shares[s]||0)/S});
 if(sel&&kc&&b[sel]!=null){var v=Math.min(left,Math.max(kc[0],Math.min(kc[1]>=2000?Infinity:kc[1],b[sel]))),rest=P.filter(function(s){return s!==sel}),R=sum(rest);b[sel]=v;rest.forEach(function(s){b[s]=R?(left-v)*(shares[s]||0)/R:0})}
 return{slots:P,b:b}}
var NT_EI={};
async function ntEstMap(cc,names){var need=names.filter(function(q){return!((cc+"|"+q) in NT_EI)});
 for(var i=0;i<need.length;i+=40){var part=need.slice(i,i+40),r=await window.ntPriceEst(cc,part);((r&&r.items)||[]).forEach(function(x){NT_EI[cc+"|"+x.q]=typeof x.est==="number"?x.est:null});part.forEach(function(q){(cc+"|"+q) in NT_EI||(NT_EI[cc+"|"+q]=null)})}
 var o={};names.forEach(function(q){o[q]=NT_EI[cc+"|"+q]});return o}
// rank meals by estimated ingredient cost; a meal needs most of its ingredients priced to be ranked
function ntCheapRank(items,m){return items.map(function(x){var L=ntFoodIng(x.food).map(function(i){return i.q}),got=L.filter(function(q){return typeof m[q]==="number"});return Object.assign({},x,{cost:got.length?got.reduce(function(a,q){return a+m[q]},0)*L.length/got.length:0,got:got.length,all:L.length})}).filter(function(x){return x.got>0&&x.got>=x.all*.6}).sort(function(a,b){return a.cost-b.cost})}
function NtCheapMeals(props){var h=React.createElement,s=React.useState(null),rows=s[0],setRows=s[1],e2=React.useState(""),err=e2[0],setErr=e2[1],cur=React.useRef("£");
 React.useEffect(function(){var live=!0;(async function(){var cc="uk";try{cc=JSON.parse(await ee("user-locale")||"{}").country||"uk"}catch(e){}if(!qe[cc])cc="uk";cur.current=qe[cc].currency||"£";
  if(typeof window.ntPriceEst!="function"){live&&setErr("Prices aren't available yet.");return}
  try{var all=[];props.items.forEach(function(x){ntFoodIng(x.food).forEach(function(i){all.indexOf(i.q)<0&&all.push(i.q)})});var m=await ntEstMap(cc,all);live&&setRows(ntCheapRank(props.items,m))}
  catch(e){live&&setErr("Couldn't load prices. Check your connection and try again.")}})();return function(){live=!1}},[]);
 var money=function(v){return typeof ntPcMoney=="function"?ntPcMoney(cur.current,v):cur.current+v.toFixed(2)};
 return h(React.Fragment,null,h("div",{className:"rd-scrim",onClick:props.onClose}),h("div",{className:"rd-sheet rd-fs rd-cheap",role:"dialog","aria-modal":"true","aria-label":"Cheapest options",tabIndex:-1,ref:function(el){el&&!el.contains(document.activeElement)&&el.focus({preventScroll:!0})},onKeyDown:function(e){e.key==="Escape"&&props.onClose()}},
  h("div",{className:"rd-fs-h"},h("div",{style:{flex:1,minWidth:0}},h("div",{className:"rd-fs-k"},props.slot),h("h2",null,"Cheapest options")),h("button",{type:"button",className:"rd-cal-nav","aria-label":"Close",onClick:props.onClose},h("svg",{width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.2,strokeLinecap:"round","aria-hidden":"true"},h("path",{d:"M6 6l12 12M18 6L6 18"})))),
  h("p",{className:"rd-cheap-note",role:"note"},h("b",null,"Estimated prices. "),"Ingredient packs, average across shops in your country. Not live shop prices. Tap a meal, then Cheapest shop to see where it costs least."),
  err?h("p",{className:"rd-mut"},err):!rows?h("p",{className:"rd-mut"},"Checking prices…"):!rows.length?h("p",{className:"rd-mut"},"No prices for these meals yet. We're adding them."):
  rows.map(function(x,i){return h("button",{key:x.id,type:"button",className:"rd-cheap-row",onClick:function(){props.onClose();ntOpenFood(x.food)}},h("span",{className:"rd-cheap-i"},i+1),h("span",{className:"rd-cheap-n"},h("b",null,x.n),h("small",null,Math.round(x.k)," kcal · ",Math.round(x.p),"g protein",x.got<x.all?" · "+x.got+" of "+x.all+" priced":"")),h("b",{className:"rd-cheap-p"},"about ",money(x.cost)))})))}
/*}ntPlan*/
`;
  p.one('function CoachMeals(){', HELP + 'function CoachMeals(){');

  // ---- state: chosen meal type (clock by default) + cheapest sheet
  p.one('const ne={...h,[w]:Math.round(B.k)||!0};u(ne),await W({logged:ne});', 'w===slP&&setSl(null);const ne={...h,[w]:Math.round(B.k)||!0};u(ne),await W({logged:ne});');
  p.one('const[cook,setCook]=cmState(null);', 'const[cook,setCook]=cmState(null);const[slP,setSl]=cmState(null),[cheap,setCheap]=cmState(!1),[,cmBump]=cmState(0);cmEffect(()=>{const g=()=>cmBump(x=>x+1);window.addEventListener("nt-food-logged",g);return()=>window.removeEventListener("nt-food-logged",g)},[]);');

  // ---- Swap walks the filtered options
  p.one('async function Z(w){const N=_(w);if(N.length<2)return;const B=se(w),ne=N.findIndex(T=>T.id===B.id),ye={...y,[w]:N[(ne+1)%N.length].id};S(ye),u({...h,[w]:!1}),await W({picks:ye,logged:{...h,[w]:!1}});}',
    'async function Z(w){const F=cfR(w),N=F.length>1?F:_(w);if(N.length<2)return;const B=F.length>1?{id:cf(w)[0].id}:se(w),ne=Math.max(0,N.findIndex(T=>T.id===B.id)),ye={...y,[w]:N[(ne+1)%N.length].id};S(ye),u({...h,[w]:!1}),await W({picks:ye,logged:{...h,[w]:!1}});}');

  // ---- option card (swipe row): its own sheet key per recipe
  p.one('const ne=pe(w,N),key=B||w.id,', 'const ne=pe(w,N),key=v==="card"?B+":"+w.id:B||w.id,');
  p.one('if(v==="grid")return ce("div",{className:"rd-cm-gw"}',
    'if(v==="card")return ce("div",{className:"rd-cm-cd"},ce("button",{className:"rd-cm-gc","data-trig":key+":card",onClick:open,"aria-label":w.n},ce("div",{className:"rd-photo rd-cm-gp","data-photo":w.id,"data-img":w.id,style:typeof ntImgS=="function"?ntImgS(w.id):null,"aria-hidden":!0},emo(w.m)),ce("div",{className:"rd-cm-gb"},ce("div",{className:"rd-cm-mt"},w.n),meta)),notes,ce("div",{className:"rd-cm-cda"},ateBtn("rd-btn"),ce("button",{className:"rd-btn soft","data-trig":key+":card2",onClick:()=>{cmTrig=key+":card2";p(ye?"":key)}},"See recipe")),sheet);if(v==="grid")return ce("div",{className:"rd-cm-gw"}');

  // ---- plan for what is left + summary card
  p.span('Le=ce("div",{className:"rd-cm-sum"},ce("div",{className:"rd-cm-stop"}', '"Short on time? See Eating out")),', String.raw`logAll=(typeof ntLog=="function"&&ntLog(H))||[],eatAll=Math.round(logAll.reduce((q,x)=>q+(Number(x&&x.kcal)||0),0)),left=Math.max(0,Math.round($-eatAll)),nowS=ntSlotNow(),
ahead=ntSlotsAhead().filter(q=>!(h[q]||q!=="Snack"&&logAll.some(x=>x&&x.slot===q))),sl=slP||ahead[0]||nowS,
rfDay=Object.assign({},cmRf,{kc:null,meal:cmRf.meal.filter(q=>!NT_SLOT_OF[q])}),
plan=ntMealPlan(left,Object.fromEntries(cmSplit.map(q=>[q[0],q[1]])),ahead,sl,cmRf.kc),
cfAll=q=>{const sh=(plan.b[q]||0)/$,seen={},P=[];for(const N of[G,O])N.forEach(w=>{w.m===q&&!seen[w.id]&&(seen[w.id]=1,P.push(w))});let Q=P.filter(L);Q.length||(Q=P);return Q.map(w=>{const z=pe(w,sh);return Object.assign({},w,{__w:w,rf:Object.assign({},w.rf||w,{k:z.k,p:z.p,c:z.c,f:z.fat})})})},
cfRM={},cfR=q=>cfRM[q]||(cfRM[q]=(()=>{const F=ntRfApply(cfAll(q),rfDay).map(w=>w.__w);if(!F.length)return F;const i0=(ke+q.length)%F.length;return F.slice(i0).concat(F.slice(0,i0))})()),
cfM={},cf=q=>cfM[q]||(cfM[q]=(()=>{const R=cfR(q),pk=R.find(w=>w.id===y[q]);return pk?[pk].concat(R.filter(w=>w!==pk)):R})()),
car=cf(sl),shSel=(plan.b[sl]||0)/$,
pPlan=plan.slots.reduce((q,z)=>{const r=cf(z)[0];return q+(r?pe(r,(plan.b[z]||0)/$).p:0)},0),planTot=Math.round(plan.slots.reduce((q,z)=>q+(plan.b[z]||0),0)),
Le=ce("div",{className:"rd-cm-sum"},ce("div",{className:"rd-cm-stop"},ce("div",null,ce("div",{className:"rd-cm-big"},left.toLocaleString(),ce("small",null," kcal left")),ce("div",{className:"rd-cm-cap"},eatAll.toLocaleString()," of ",$.toLocaleString()," eaten")),ce("div",{style:{textAlign:"right"}},ce("div",{className:"rd-cm-mid"},Math.round(pPlan)," g"),ce("div",{className:"rd-cm-cap"},"protein planned"),a.protein?ce("div",{className:"rd-cm-cap"},"goal "+a.protein+" g"):null)),
 ce("div",{className:"rd-cm-bar","aria-hidden":!0},ce("i",{style:{width:Math.min(100,eatAll/Math.max(1,$)*100)+"%"}})),
 left>=120&&ce("div",{className:"rd-cm-plan"},plan.slots.map(q=>ce("span",{key:q,className:q===sl?"on":""},q," ",ce("b",null,Math.round(plan.b[q]).toLocaleString())))),
 left>=120&&ce("div",{className:"rd-cm-cap"},planTot>=left-5?"Your plan adds up to the "+left.toLocaleString()+" kcal you have left.":(left-planTot).toLocaleString()+" kcal spare with your calorie filter."),
 o.cookPref==="rarely"&&ce("div",{className:"rd-cm-cap"},"Short on time? See Eating out")),
slotsEl=ce("div",{className:"rd-cm-slots",role:"tablist","aria-label":"Meal type"},NT_SLOTS.map(q=>ce("button",{key:q,type:"button",role:"tab","aria-selected":q===sl,className:q===sl?"on":"",onClick:()=>setSl(q)},q,q===nowS?ce("i",{"aria-label":" (now)"}):null))),
carEl=ce("section",{className:"rd-cm-pick","aria-label":sl+" options"},ce("div",{className:"rd-cm-ph"},ce("h2",null,sl),left>=120&&ce("span",null,Math.round(plan.b[sl]||0).toLocaleString()," kcal · ",car.length," option",car.length===1?"":"s")),
 left<120?ce("div",{className:"rd-card rd-mut rd-sm"},"You have about "+left+" kcal left today. A drink, some fruit or nothing more is fine."):
 car.length?ce("div",{className:"rd-cm-car",role:"list"},car.slice(0,40).map(w=>ce("div",{key:w.id,role:"listitem"},ce(we,{r:w,share:shSel,slot:sl,v:"card"})))):
 ntRfOn(rfDay)?ce(NtRfEmpty,{list:cfAll(sl),f:rfDay,set:v=>setCmRf(Object.assign({},v,{kc:cmRf.kc,meal:cmRf.meal.filter(q=>NT_SLOT_OF[q]).concat(v.meal)}))}):ce("div",{className:"rd-card rd-mut rd-sm"},"No ",sl.toLowerCase()," recipe fits this diet yet. Ask your coach in Coach chat."),
 left>=120&&car.length>0&&ce("div",{className:"rd-cm-pa"},ce("button",{type:"button",className:"rd-btn soft",onClick:()=>setCheap(!0)},"Cheapest options"),ce("button",{type:"button",className:"rd-link",onClick:()=>{n("all");window.scrollTo(0,0)}},"Browse all recipes")),
 cheap&&ce(NtCheapMeals,{slot:sl,items:car.slice(0,20).map(w=>{const z=pe(w,shSel);return{id:w.id,n:w.n,k:z.k,p:z.p,food:{n:w.n,k:z.k,p:z.p,c:z.c,f:z.fat,ing:w.ing.map(([T,Q])=>[T,Q*z.f]),steps:ntCoachSteps(w),slot:sl,src:"Coach's meals"}}}),onClose:()=>setCheap(!1)})),
restEl=left>=120&&plan.slots.length>1&&ce(React.Fragment,null,ce("div",{className:"rd-sh"},ce("h2",null,"Rest of today")),plan.slots.filter(q=>q!==sl).map(q=>{const r=cf(q)[0];return r?ce(we,{key:q,r,share:(plan.b[q]||0)/$,slot:q,v:"row"}):ce("div",{key:q,className:"rd-card rd-mut rd-sm"},"No ",q.toLowerCase()," recipe matches your filters.")})),`);

  // ---- day view: meal type, options, rest of today
  p.span('t==="day"&&ce(React.Fragment,null,Le,We,meals.map(', '" recipe fits this diet yet. Ask your coach in Coach chat.")),',
    't==="day"&&ce(React.Fragment,null,Le,slotsEl,We,carEl,restEl,');
  // shopping list follows the plan (the meals still to eat, at their planned size)
  p.span('meals.some(X=>X.B&&!h[X.w])&&ce("div",{className:"rd-cm-list"}', 'return{n:X.B.n,ing:X.B.ing.map(([T,Q])=>[T,Q*q.f])}})})),',
    String.raw`left>=120&&plan.slots.some(q=>cf(q)[0])&&ce("div",{className:"rd-cm-list"},ce(NtListBtn,{title:"Today's meals",label:"Make today's shopping list",foods:plan.slots.map(q=>{const r=cf(q)[0];if(!r)return null;const z=pe(r,(plan.b[q]||0)/$);return{n:r.n,ing:r.ing.map(([T,Q])=>[T,Q*z.f])}}).filter(Boolean)})),`);

  // ---- filters stay on the day view; a single meal type in the filter picks that meal
  p.one('onApply:v=>{setCmRf(v);setCmRfO(!1);J("All");n("all");window.scrollTo(0,0)}',
    'onApply:v=>{setCmRf(v);setCmRfO(!1);const ms=v.meal.filter(q=>NT_SLOT_OF[q]);ms.length===1&&setSl(NT_SLOT_OF[ms[0]]);t==="all"&&J("All");window.scrollTo(0,0)}');
  p.one('cmRfO&&ce(NtRecFilter,{list:fitsB,value:cmRf,', 'cmRfO&&ce(NtRecFilter,{list:t==="day"?cfAll(sl):fitsB,value:cmRf,');

  // ---- Eating out
  const EO = String.raw`/*ntEo{*/
var NT_EO_KC=[[0,"Up to what's left"],[400,"Under 400"],[600,"Under 600"],[800,"Under 800"]],NT_EO_P=[[0,"Any"],[20,"20g+"],[30,"30g+"],[40,"40g+"]],NT_EO_F0={max:0,p:0,lc:!1,lf:!1,cu:null,ty:[]};
function ntEoLoad(){try{var v=JSON.parse(localStorage.getItem("eo-filters")||"null");if(v&&typeof v==="object")return Object.assign({},NT_EO_F0,v,{ty:Array.isArray(v.ty)?v.ty:[],cu:Array.isArray(v.cu)?v.cu:null})}catch(e){}return NT_EO_F0}
function ntEoRows(cc){if(!cc||cc==="uk")return ntOut;try{var v=JSON.parse(localStorage.getItem("nt:eo-dishes-"+cc)||"null");return Array.isArray(v)&&v.length?v:null}catch(e){return null}}
function ntEoValid(L){return(Array.isArray(L)?L:[]).filter(function(r){return Array.isArray(r)&&typeof r[2]==="string"&&r[2].trim()&&+r[3]>0&&+r[3]<3000}).map(function(r){return[String(r[0]||"Local"),String(r[1]||"Restaurant"),String(r[2]).trim().slice(0,90),Math.round(+r[3]),Math.round(+r[4]||0),Math.round(+r[5]||0),Math.round(+r[6]||0),r[7]?1:0,r[8]?1:0,r[9]?String(r[9]).slice(0,120):""]}).slice(0,80)}
// dishes that fit what is left (and the calorie cap), protein floor, lower carb/fat, cuisine and place; most protein per kcal first
function ntEoFit(rows,left,f,diet){var d=String(diet||"").toLowerCase(),vegan=d.indexOf("vegan")>=0,veg=vegan||d.indexOf("vegetarian")>=0||/jain|swaminarayan/.test(d),cap=f.max?Math.min(left,f.max):left,cu=f.cu||[];
 return(rows||[]).filter(function(r){return r[3]<=cap&&(!vegan||r[8])&&(!veg||r[7])&&r[4]>=(f.p||0)&&(!f.lc||r[5]<=30)&&(!f.lf||r[6]<=20)&&(!cu.length||cu.indexOf(r[0])>=0)&&(!f.ty.length||f.ty.indexOf(r[1])>=0)}).sort(function(a,b){return b[4]/b[3]-a[4]/a[3]||b[4]-a[4]})}
function ntEoCnt(f){return(f.max?1:0)+(f.p?1:0)+(f.lc?1:0)+(f.lf?1:0)+(f.cu&&f.cu.length?1:0)+(f.ty.length?1:0)}
function ntEoChips(f){var r=[],o=function(l,g){r.push({l:l,f:g})},c=function(k,v){var x=Object.assign({},f);x[k]=v;return x};
 f.max&&o("Under "+f.max+" kcal",c("max",0));f.p&&o(f.p+"g+ protein",c("p",0));f.lc&&o("Lower carb",c("lc",!1));f.lf&&o("Lower fat",c("lf",!1));
 (f.cu||[]).forEach(function(v){o(v,c("cu",f.cu.filter(function(x){return x!==v})))});f.ty.forEach(function(v){o(v,c("ty",f.ty.filter(function(x){return x!==v})))});return r}
function NtEoFilter(props){var h=React.createElement,s=React.useState(props.f),d=s[0],setD=s[1],n=props.count(d),set=function(k,v){var x=Object.assign({},d);x[k]=v;setD(x)},
 tog=function(k,v){var a=d[k]||[];set(k,a.indexOf(v)>=0?a.filter(function(x){return x!==v}):a.concat(v))},
 chip=function(on,label,click,k){return h("button",{key:k||label,type:"button",className:"rf-c"+(on?" on":""),"aria-pressed":on,onClick:click},label)},
 grp=function(t,kids){return h("div",{className:"rd-eof-g"},h("h3",null,t),h("div",{className:"rf-cs"},kids))};
 return h(React.Fragment,null,h("div",{className:"rd-scrim",onClick:props.onClose}),h("div",{className:"rd-sheet rd-eof",role:"dialog","aria-modal":"true","aria-label":"Filter dishes",tabIndex:-1,ref:function(el){el&&!el.contains(document.activeElement)&&el.focus({preventScroll:!0})},onKeyDown:function(e){e.key==="Escape"&&props.onClose()}},
  h("div",{className:"rd-fs-h"},h("h2",{style:{flex:1}},"Filter dishes"),h("button",{type:"button",className:"rd-cal-nav","aria-label":"Close",onClick:props.onClose},h("svg",{width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.2,strokeLinecap:"round","aria-hidden":"true"},h("path",{d:"M6 6l12 12M18 6L6 18"})))),
  grp("Calories",NT_EO_KC.map(function(x){return chip(d.max===x[0],x[1],function(){set("max",x[0])},"k"+x[0])})),
  grp("Protein",NT_EO_P.map(function(x){return chip(d.p===x[0],x[1],function(){set("p",x[0])},"p"+x[0])})),
  grp("Carbs and fat",[chip(d.lc,"Lower carb (30g or less)",function(){set("lc",!d.lc)}),chip(d.lf,"Lower fat (20g or less)",function(){set("lf",!d.lf)})]),
  grp("Cuisine",[chip(!(d.cu||[]).length,"All cuisines",function(){set("cu",[])},"cu-all")].concat(props.cus.map(function(c){return chip((d.cu||[]).indexOf(c)>=0,c,function(){tog("cu",c)},"cu-"+c)}))),
  grp("Where",[chip(!d.ty.length,"Anywhere",function(){set("ty",[])},"ty-all")].concat(props.tys.map(function(c){return chip(d.ty.indexOf(c)>=0,c,function(){tog("ty",c)},"ty-"+c)}))),
  h("div",{className:"rd-eof-foot"},h("button",{type:"button",className:"rd-btn soft",onClick:function(){setD(Object.assign({},NT_EO_F0,{cu:[]}))}},"Clear"),
   h("button",{type:"button",className:"rd-btn",onClick:function(){props.onApply(d)}},n?"Show "+n+" dish"+(n===1?"":"es"):"No dishes match"))))}
/*}ntEo*/
function NtEatOut(){const h=React.createElement,[f0,setF0]=React.useState(ntEoLoad),[fo,setFo]=React.useState(!1),[done,setDone]=React.useState({}),[more,setMore]=React.useState(!1),[busy,setBusy]=React.useState(!1),[err,setErr]=React.useState(""),[,bump]=React.useState(0);React.useEffect(()=>{const g=()=>bump(x=>x+1);window.addEventListener("nt-food-logged",g);return()=>window.removeEventListener("nt-food-logged",g)},[]);
 let tg=0,pr={},cc="uk";try{tg=Number(JSON.parse(localStorage.getItem("nt:daily-target")||"{}").calories)||0}catch{}try{pr=JSON.parse(localStorage.getItem("nt:profile")||"{}")||{}}catch{}try{cc=JSON.parse(localStorage.getItem("nt:user-locale")||"{}").country||"uk"}catch{}
 const place=qe[cc]&&qe[cc].name||"your country",rows=ntEoRows(cc),eaten=Math.round((ntLog(ntDayKey(0))||[]).reduce((a,x)=>a+(Number(x.kcal)||0),0)),left=Math.max(0,tg-eaten),
  cus=[...new Set((rows||[]).map(r=>r[0]))],tys=[...new Set((rows||[]).map(r=>r[1]))],
  f=f0.cu===null?{...f0,cu:(pr.cuisines||[]).filter(c=>cus.includes(c)).concat((pr.cuisines||[]).length&&cus.includes("Any (shop)")?["Any (shop)"]:[])}:f0,setF=v=>{setF0(v);try{localStorage.setItem("eo-filters",JSON.stringify(v))}catch{}},
  fits=ntEoFit(rows,left,f,pr.diet),shown=more?fits:fits.slice(0,8),fmt=n=>Number(n).toLocaleString("en-GB"),chips=ntEoChips(f);
 const log=async r=>{await Yi({slot:Qn(),name:r[2]+" (eating out)",kcal:r[3],p:r[4],c:r[5],f:r[6],fiber:0,sugar:0,salt:0});setDone(d=>({...d,[r[2]]:1}));try{Je()}catch{}};
 async function getLocal(){setBusy(!0);setErr("");try{const res=await Re("[DropASize:shop]\nList 40 popular dishes people order at restaurants, takeaways, cafés and supermarket counters in "+place+", across the cuisines common there, with realistic nutrition for a typical single portion. Mix lighter and higher-protein choices with everyday favourites. Name each dish with its portion.\nRespond ONLY with valid JSON, no markdown, compact: {\"dishes\":[[\"Cuisine\",\"Takeaway|Restaurant|Café|Supermarket\",\"dish with portion\",kcal,protein_g,carbs_g,fat_g,vegetarian_0_or_1,vegan_0_or_1,\"ordering tip, max 6 words\"]]}",0,2500),L=ntEoValid(res&&res.dishes);
  if(L.length<10)throw Error("Couldn't build the dish list. Try again.");localStorage.setItem("nt:eo-dishes-"+cc,JSON.stringify(L));bump(x=>x+1)}catch(e){setErr(e&&e.message||"Couldn't build the dish list. Try again.")}setBusy(!1)}
 const row=(r,top)=>h("div",{key:r[2],className:"rd-row rd-eo-dish"},
  h("button",{type:"button",className:"rd-fs-tap rd-eo-open","aria-label":"Open "+r[2],onClick:()=>ntOpenFood({n:r[2],k:r[3],p:r[4],c:r[5],f:r[6],serv:r[0]+" · "+r[1],src:"Eating out",priceLabel:"Shop-bought version"}),style:{flex:1,minWidth:0}},top&&h("span",{className:"rd-eo-pill"},"Most protein"),h("div",{className:"rd-eo-name"},r[2]),h("div",{className:"rd-mut rd-eo-sub"},r[0]," · ",r[1]," · ",r[4],"g protein · ",r[5],"g carbs · ",r[6],"g fat"),r[9]&&h("div",{className:"rd-eo-tip"},ntEoIco(ntEoI.bulb,16),h("span",null,r[9]))),
  h("div",{className:"rd-eo-kc"},h("b",null,r[3]),h("small",null," kcal")),
  h("button",{onClick:()=>log(r),disabled:!!done[r[2]],"aria-label":"Log "+r[2],className:"rd-add"+(done[r[2]]?" done":"")},done[r[2]]?"✓":"+"));
 if(!tg)return h("div",{className:"rd-mut"},"Set your daily calories first.");
 return h("div",{className:"rd-eo"},
  h("div",{className:"rd-card rd-eo-hero"},h("div",{className:"rd-eo-left"},h("span",{className:"rd-num"},fmt(left)),h("span",{className:"rd-eo-unit"},"kcal left")),
   h("div",{className:"rd-eo-bar"},h("i",{className:"rd-eo-eat",style:{width:Math.min(100,eaten/Math.max(tg,1)*100)+"%"}})),
   h("div",{className:"rd-eo-ends"},h("span",null,"Eaten ",fmt(eaten)),h("span",null,"Goal ",fmt(tg))),
   h("div",{className:"rd-mut rd-sm rd-eo-place"},cc==="uk"?"Dishes from UK restaurants, takeaways and cafés that fit what you have left.":"Dishes from "+place+" that fit what you have left.")),
  !rows?h("div",{className:"rd-card rd-eo-get"},h("b",null,"Dishes for ",place),h("p",null,"We'll make a list of popular dishes in ",place," with calories and macros. It's saved on this phone."),err&&h("p",{role:"alert",className:"rd-eo-err"},err),h("button",{type:"button",className:"rd-btn",disabled:busy,onClick:getLocal},busy?"Making your list…":"Get local dishes")):
  h(React.Fragment,null,
   h("div",{className:"rf-row rd-eo-frow"},h(NtRfBtn,{n:ntEoCnt(f),full:!0,onClick:()=>setFo(!0)}),chips.length>0&&h("div",{className:"rf-bar",role:"group","aria-label":"Active filters"},chips.map((x,i)=>h("button",{key:i,type:"button",className:"rf-on",onClick:()=>setF(x.f),"aria-label":"Remove "+x.l},h("span",null,x.l),h("svg",{viewBox:"0 0 24 24",width:14,height:14,"aria-hidden":"true",fill:"none",stroke:"currentColor",strokeWidth:2.4,strokeLinecap:"round"},h("path",{d:"M6 6l12 12M18 6 6 18"})))),h("button",{type:"button",className:"rf-clear",onClick:()=>setF({...NT_EO_F0,cu:[]})},"Clear all"))),
   h("div",{className:"rd-sh"},h("h2",null,"Dishes that fit"),h("span",{className:"rd-mut rd-sm"},fits.length)),
   h("div",{className:"rd-card rd-eo-list"},fits.length?shown.map((r,i)=>row(r,i===0)):h("div",{className:"rd-mut rd-eo-empty"},left<150?"You've nearly used today's calories. A drink, a coffee or a light fruit is plenty.":"Nothing matches. Clear a filter to see more."),
    fits.length>8&&h("button",{className:"rd-link rd-eo-more",onClick:()=>setMore(!more)},more?"Show less":"Show "+(fits.length-8)+" more")),
   cc!=="uk"&&h("button",{type:"button",className:"rd-link",disabled:busy,onClick:getLocal},busy?"Making a new list…":"Make a new dish list")),
  fo&&h(NtEoFilter,{f,cus,tys,count:d=>ntEoFit(rows,left,d,pr.diet).length,onApply:d=>{setF(d);setFo(!1);setMore(!1)},onClose:()=>setFo(!1)}),
  h("div",{className:"rd-mut rd-sm rd-eo-note"},"Calories are estimates for typical dishes. Portions vary by place."));
}`;
  p.span('function NtEatOut(){', 'Portions vary by place."));\n}', EO);

  p.css(`#root .rd-cm-bar{height:8px;border-radius:9px;background:#EEF2EA;overflow:hidden;margin:12px 0 10px}#root .rd-cm-bar i{display:block;height:100%;background:#5DBC01;border-radius:9px}
#root .rd-cm-plan{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}
#root .rd-cm-plan span{font-size:13px;color:#66706A;background:#F3F6F1;border-radius:999px;padding:5px 10px}#root .rd-cm-plan span.on{background:#EEF7E3;color:#0E351D}#root .rd-cm-plan b{color:#0E351D}
#root .rd-cm-slots{display:flex;gap:4px;background:#E6ECE2;border-radius:999px;padding:4px;margin:14px 0 10px}
#root .rd-cm-slots button{flex:1;min-width:0;min-height:40px;border:0;border-radius:999px;background:none;font:700 13.5px 'Plus Jakarta Sans',system-ui,sans-serif;color:#46514A;cursor:pointer;position:relative;padding:0 4px}
#root .rd-cm-slots button.on{background:#fff;color:#0E351D;box-shadow:0 1px 3px rgba(15,36,24,.12)}
#root .rd-cm-slots i{position:absolute;top:6px;right:8px;width:6px;height:6px;border-radius:9px;background:#5DBC01}
#root .rd-cm-ph{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:18px 0 10px}#root .rd-cm-ph h2{margin:0;font-size:20px;font-weight:800;color:#0E351D}#root .rd-cm-ph span{font-size:13px;color:#66706A}
#root .rd-cm-car{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -20px;padding:2px 20px 10px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
#root .rd-cm-car::-webkit-scrollbar{display:none}
#root .rd-cm-car>div{flex:0 0 78%;max-width:300px;scroll-snap-align:start;display:flex}
#root .rd-cm-cd{flex:1;display:flex;flex-direction:column;background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 0 0 1px rgba(15,36,24,.06)}
#root .rd-cm-cd .rd-cm-gc{flex:1}#root .rd-cm-cd .rd-cm-note{margin:0 14px 6px}
#root .rd-cm-cda{display:flex;gap:8px;padding:0 14px 14px}#root .rd-cm-cda .rd-btn{flex:1;min-width:0;padding:0 8px;font-size:14px;margin:0}
#root .rd-cm-pa{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:6px 0 4px}#root .rd-cm-pa .rd-btn.soft{width:auto;margin:0;padding:0 18px;font-size:14px}
#root .rd-cheap-note{font-size:12.5px;line-height:1.45;color:#66706A;margin:0 0 10px}#root .rd-cheap-note b{color:#9A5B00}
#root .rd-cheap-row{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;border:0;border-bottom:1px solid #EEF2EA;background:none;padding:10px 0;text-align:left;cursor:pointer;font-family:inherit;color:#0E351D}
#root .rd-cheap-i{flex:none;width:28px;height:28px;border-radius:99px;background:#F3F6F1;display:grid;place-items:center;font-weight:800;font-size:13px}
#root .rd-cheap-n{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}#root .rd-cheap-n b{font-size:14.5px}#root .rd-cheap-n small{font-size:12.5px;color:#66706A}
#root .rd-cheap-p{flex:none;font-size:14.5px;white-space:nowrap}
#root .rd-eo-place{margin-top:8px}
#root .rd-eo-frow{margin:16px 0 0}
#root .rd-eo-get{display:flex;flex-direction:column;gap:8px;margin-top:14px}#root .rd-eo-get p{margin:0;font-size:14px;color:#46514A}#root .rd-eo-err{color:#B4372E!important}
#root .rd-eof h2{margin:0;font-size:20px;font-weight:800;color:#0E351D}
#root .rd-eof-g{margin:0 0 16px}#root .rd-eof-g h3{font-size:14px;font-weight:800;color:#0E351D;margin:0 0 8px}
#root .rd-sheet.rd-eof{padding-bottom:0}#root .rd-eof-foot{position:sticky;bottom:0;display:flex;gap:10px;background:#fff;padding:12px 0 calc(16px + env(safe-area-inset-bottom,0px))}#root .rd-eof-foot .rd-btn.soft{flex:0 0 32%;margin:0}`);
};
