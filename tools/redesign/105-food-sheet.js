// 008 Part A: one food sheet for every food (full macros, estimated price, Compare, Log it, Save),
// opened from Coach's meals, Recipes, Eating out and every Shop tab; Shop AI asks for full macros;
// Daily goals get "AI plan" + Revert. Price uses the new price_estimate RPC and degrades to
// "Not available yet" when it is missing, so this ships safely before the migration is applied.
module.exports = (p) => {
  // price estimate client (window.ntPriceEst) lives in web/gate.js, next to ntPriceRpc
  const CODE = String.raw`/*ntFood{*/
function ntFNum(x){if(x==null||x==="")return null;var m=String(x).replace(/,/g,"").match(/-?\d+(\.\d+)?/);return m?Math.round(+m[0]*10)/10:null}
function ntFoodQ(s){return String(s||"").replace(/^\s*(about|approx\.?|~)?\s*[\d.\/]+\s*(x|g|kg|ml|l|tsp|tbsp|cups?|pcs?|slices?|packs?|tins?|cans?)?\.?\s+(of\s+)?/i,"").replace(/\s*\([^)]*\)\s*$/,"").trim().slice(0,80)}
window.ntOpenFood=function(f){try{window.dispatchEvent(new CustomEvent("nt-food",{detail:f}))}catch(e){}};
var NT_FEST={};
window.ntGoFood=function(t){try{window.dispatchEvent(new CustomEvent("nt-food-go",{detail:t}))}catch(e){}};
var NT_AISLE=["Protein","Vegetables","Fruit","Starchy carbs","Fats","Other"];
function ntListSections(foods){var fd=(typeof cmD=="function"&&cmD().fd)||{},M={},R=typeof cmRound=="function"?cmRound:Math.round;
 (foods||[]).forEach(function(f){var ing=ntFoodIng(f);if(!ing.length)ing=[{q:String(f.n||"Food"),qty:"",g:0,t:""}];
  ing.forEach(function(x){var k=x.q.toLowerCase(),src=fd[x.q],e=M[k]||(M[k]={item:x.q,g:0,qs:[],aisle:src&&src.g&&NT_AISLE.indexOf(src.g)>=0?src.g:"Other"});
   if(x.g>0)e.g+=x.g;else{var q=String(x.t||"").replace(x.q,"").replace(/\(\s*\)|\s+of\s*$/g,"").trim();q&&e.qs.push(q)}})});
 var L=Object.keys(M).map(function(k){var e=M[k],gq=e.g?(/^whole eggs$/i.test(e.item)?Math.max(1,Math.round(e.g/50))+" eggs":R(e.g)+" g"):"";return{aisle:e.aisle,item:e.item,qty:[gq].concat(e.qs).filter(Boolean).join(" + ")}});
 return NT_AISLE.map(function(a){return{aisle:a,items:L.filter(function(x){return x.aisle===a}).map(function(x){return{item:x.item,qty:x.qty}})}}).filter(function(s){return s.items.length})}
async function ntMakeList(title,foods){var shop="";try{shop=(typeof ntPickStores=="function"&&ntPickStores()[0])||""}catch(e){}
 var x={sections:ntListSections(foods)};if(!x.sections.length)throw Error("Nothing to add to a list.");
 var r=await ntSaveList(x,"Meals: "+title,shop);if(!r||!r._listId)throw Error("Couldn't save the list. Try again.");window.ntToast&&window.ntToast("Shopping list saved");return r}
function NtListBtn(props){var h=React.createElement,s=React.useState(""),st=s[0],setSt=s[1],cls=props.cls||"rd-btn soft";
 if(st==="ok")return h("button",{type:"button",className:cls+" rd-list-ok",onClick:function(){props.onOpen&&props.onOpen();ntGoFood("lists")}},"✓ Open list");
 return h("button",{type:"button",className:cls,disabled:st==="busy",onClick:async function(){setSt("busy");try{await ntMakeList(props.title,props.foods);setSt("ok")}catch(e){setSt("");window.ntToast&&window.ntToast(e.message||"Couldn't save the list. Try again.")}}},st==="busy"?"Saving…":props.label||"Make shopping list")}
function NtFoodHost(props){var S=React.useState(null),f=S[0],setF=S[1];React.useEffect(function(){var h=function(e){setF(e.detail?Object.assign({},e.detail,{__k:Date.now()}):null)},g=function(e){setF(null);props.go&&props.go(e.detail)};window.addEventListener("nt-food",h);window.addEventListener("nt-food-go",g);return function(){window.removeEventListener("nt-food",h);window.removeEventListener("nt-food-go",g)}},[]);return f?React.createElement(NtFoodSheet,{key:f.__k,food:f,onClose:function(){setF(null)}}):null}
function ntFoodIng(f){return(f.ing||[]).map(function(x){return Array.isArray(x)?{q:String(x[0]),qty:x[1]!=null&&+x[1]>0?Math.round(+x[1])+" g":"",g:+x[1]>0?+x[1]:0,t:String(x[0])}:{q:ntFoodQ(x),qty:"",t:String(x)}}).filter(function(x){return x.q&&!/^(water|spices( & fresh herbs)?|salt( and|&) pepper|to taste)$/i.test(x.q)})}
function NtFoodSheet(props){var h=React.createElement,f=props.food||{},close=props.onClose,n=String(f.n||"Food"),
 k=ntFNum(f.k),pp=ntFNum(f.p),c=ntFNum(f.c),fa=ntFNum(f.f),fib=ntFNum(f.fib),sug=ntFNum(f.sug),salt=ntFNum(f.salt),slot=f.slot==="Snack"?"Snacks":f.slot,
 ing=ntFoodIng(f),items=ing.length?ing:[{q:ntFoodQ(n)||n,qty:""}],
 s1=React.useState(null),pr=s1[0],setPr=s1[1],s2=React.useState(!1),cmp=s2[0],setCmp=s2[1],s3=React.useState({}),done=s3[0],setDone=s3[1];
 React.useEffect(function(){var live=!0,key="";(async function(){var cc="uk";try{cc=JSON.parse(await ee("user-locale")||"{}").country||"uk"}catch(e){}if(!qe[cc])cc="uk";var cur=qe[cc].currency||"£";
  if(typeof window.ntPriceEst!="function"){live&&setPr({cur:cur,na:1});return}
  try{key=cc+"|"+items.map(function(x){return x.q}).join("|");var r=NT_FEST[key]||(NT_FEST[key]=await window.ntPriceEst(cc,items.map(function(x){return x.q})));
   var got=((r&&r.items)||[]).filter(function(x){return typeof x.est==="number"});live&&setPr({cur:cur,tot:got.reduce(function(a,x){return a+x.est},0),got:got.length,all:items.length})}
  catch(e){delete NT_FEST[key];live&&setPr({cur:cur,na:1})}})();return function(){live=!1}},[]);
 var dash=function(v,u,d){return v==null?"–":(d||v<10?Math.round(v*10)/10:Math.round(v)).toLocaleString("en-GB")+(u||"")},
  tot=(pp||0)*4+(c||0)*4+(fa||0)*9,P=tot?(pp||0)*4/tot*100:0,C=tot?(c||0)*4/tot*100:0,
  ring={background:tot?"conic-gradient(#5DBC01 0 "+P+"%,#E9A23B "+P+"% "+(P+C)+"%,#7FB3E0 "+(P+C)+"% 100%)":"#EEF2EA"},
  money=function(v){return typeof ntPcMoney=="function"?ntPcMoney(pr.cur,v):pr.cur+v.toFixed(2)},
  log=async function(){if(k==null||done.log)return;await Yi({slot:slot||Qn(),name:n+(f.src?" ("+f.src+")":""),kcal:Math.round(k),p:Math.round(pp||0),c:Math.round(c||0),f:Math.round(fa||0),fiber:Math.round(fib||0),sugar:Math.round(sug||0),salt:Math.round((salt||0)*10)/10});setDone(function(d){return Object.assign({},d,{log:1})});try{window.dispatchEvent(new CustomEvent("nt-food-logged"))}catch(e){}window.ntToast&&window.ntToast("Logged to "+(slot||Qn()).toLowerCase())},
  save=async function(){if(done.save)return;await ntSaveAi({n:n,k:k,p:pp,c:c,f:fa,fib:fib,sug:sug,salt:salt,ing:ing.map(function(x){return x.qty?x.qty+" "+x.q:x.t}),steps:f.steps||[],meal:slot==="Snacks"?"Snack":slot||"Dinner"},f.src||"Saved food");setDone(function(d){return Object.assign({},d,{save:1})});window.ntToast&&window.ntToast("Saved to your recipes")};
 return h(React.Fragment,null,h("div",{className:"rd-scrim",onClick:close}),
  h("div",{className:"rd-sheet rd-fs",role:"dialog","aria-modal":"true","aria-label":n,tabIndex:-1,ref:function(el){el&&!el.contains(document.activeElement)&&el.focus({preventScroll:!0})},onKeyDown:function(e){e.key==="Escape"&&!cmp&&close()}},
   h("div",{className:"rd-fs-h"},h("div",{style:{flex:1,minWidth:0}},f.src&&h("div",{className:"rd-fs-k"},f.src),h("h2",null,n),f.serv&&h("div",{className:"rd-fs-sv"},f.serv)),
    h("button",{type:"button",className:"rd-cal-nav","aria-label":"Close",onClick:close},h("svg",{width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.2,strokeLinecap:"round","aria-hidden":"true"},h("path",{d:"M6 6l12 12M18 6L6 18"})))),
   h("div",{className:"rd-fs-mac"},h("div",{className:"rd-fs-ring",style:ring},h("div",null,h("b",null,k==null?"–":Math.round(k).toLocaleString("en-GB")),h("small",null,"kcal"))),
    [["Protein",pp,"#5DBC01"],["Carbs",c,"#E9A23B"],["Fat",fa,"#7FB3E0"]].map(function(x){return h("div",{key:x[0],className:"rd-fs-m"},h("i",{style:{background:x[2]}}),h("b",null,dash(x[1],"g")),h("small",null,x[0]))})),
   h("div",{className:"rd-fs-rows"},[["Fibre",fib,"g"],["Sugar",sug,"g"],["Salt",salt,"g",1]].map(function(x){return h("div",{key:x[0]},h("span",null,x[0]),h("b",null,dash(x[1],x[2],x[3])))})),
   h("div",{className:"rd-fs-price"},h("div",{className:"rd-fs-pt"},h("span",null,ing.length?"Ingredients cost":f.priceLabel||"Price"),h("b",null,!pr?"Checking…":pr.na?"Not available yet":pr.got?"about "+money(pr.tot):"Not priced yet")),
    h("p",{role:"note"},h("b",null,"Estimated price. "),pr&&pr.got&&pr.got<pr.all?"Covers "+pr.got+" of "+pr.all+" ingredients. ":"",ing.length?"Whole packs, average across shops in your country. ":"Average across shops in your country. ","Not a live shop price."),
    h("div",{className:"rd-fs-two"},h("button",{type:"button",className:"rd-btn soft rd-fs-cmp",onClick:function(){setCmp(!0)}},"Cheapest shop"),h(NtListBtn,{title:n,foods:[f],label:"Shopping list",onOpen:close}))),
   ing.length>0&&h("details",{className:"rd-fs-ing"},h("summary",null,"Ingredients (",ing.length,")"),ing.map(function(x,i){return h("div",{key:i},h("span",null,x.t),x.qty&&h("b",null,x.qty))})),
   h("div",{className:"rd-fs-acts"},h("button",{type:"button",className:"rd-btn soft",onClick:save,disabled:done.save},done.save?"✓ Saved":"Save"),
    h("button",{type:"button",className:"rd-btn",onClick:log,disabled:k==null||done.log},done.log?"✓ Logged":k==null?"No calories to log":"Log it"))),
  cmp&&h(NtPriceCompare,{list:{title:n,sections:[{items:items.map(function(x){return{item:x.q,qty:x.qty}})}]},onClose:function(){setCmp(!1)}}))}
function ntBuildFoods(r){r=r||{};var L=[].concat(r.picks||[],r.meals||[],r.plan||[]).filter(function(x){return x&&x.name}).map(function(x){return{n:x.name,k:x.kcal,p:x.p!=null?x.p:x.protein,c:x.c,f:x.f,fib:x.fib,sug:x.sug,salt:x.salt,slot:x.slot||x.meal,ing:x.buy}});
 if(r.title&&r.per_serving){var s=r.per_serving;L.push({n:r.title,k:s.kcal,p:s.p,c:s.c,f:s.f,fib:s.fib,sug:s.sug,salt:s.salt,ing:r.ingredients,steps:r.method})}return L}
function NtBuildFoods(props){var h=React.createElement,L=ntBuildFoods(props.r);if(!L.length)return null;
 return h("div",{className:"rd-fs-list"},L.map(function(x,i){return h("button",{key:i,type:"button",className:"rd-fs-li",onClick:function(){ntOpenFood(Object.assign({src:props.src},x))}},h("span",null,x.n),h("b",null,ntFNum(x.k)!=null?Math.round(ntFNum(x.k))+" kcal":""))}))}
async function ntAiTarget(){var P={},ck=[];try{P=JSON.parse(await ee("profile")||"{}")||{}}catch(e){}try{ck=JSON.parse(await ee("checkins")||"[]");Array.isArray(ck)||(ck=[])}catch(e){ck=[]}
 var w=Number(P.weight)||0;for(var i=ck.length-1;i>=0;i--){if(Number(ck[i]&&ck[i].weight)>0){w=Number(ck[i].weight);break}}
 if(!(Number(P.age)&&Number(P.height)&&w&&Number(P.goal)))return null;
 var x=Mn(Number(P.age),Number(P.height),w,Number(P.goal),P.activity,P.style,P.sex);
 return P.maintenance?{calories:x.tdee,protein:x.protein,carbs:null,fat:null}:{calories:x.calories,protein:x.protein,carbs:x.carbs,fat:x.fat}}
function NtGoalsAi(props){var h=React.createElement,s=React.useState(null),ai=s[0],setAi=s[1],b=React.useState(!1),busy=b[0],setBusy=b[1];
 React.useEffect(function(){ntAiTarget().then(setAi).catch(function(){})},[]);if(!ai)return null;
 var g=props.g||{},want=Object.assign({},g,{calories:ai.calories,protein:ai.protein,carbs:ai.carbs,fat:ai.fat});want=window.ntTargetFill?window.ntTargetFill(want):want;var same=["calories","protein","carbs","fat"].every(function(q){return Math.round(+g[q]||0)===Math.round(+want[q]||0)});
 return h("div",{className:"rd-goals-ai"},h("div",null,h("b",null,"Your AI plan"),h("span",null,ai.calories.toLocaleString("en-GB")," kcal · ",ai.protein," g protein",ai.carbs!=null?" · "+ai.carbs+" g carbs · "+ai.fat+" g fat":""),h("small",null,"Worked out from your age, height, latest weight, goal, activity and sex.")),
  same?h("em",null,"In use"):h("button",{type:"button",className:"rd-btn soft",disabled:busy,onClick:async function(){setBusy(!0);try{var d=await ie("daily-target",{}),x=Object.assign({},d,{calories:ai.calories,protein:ai.protein,carbs:ai.carbs,fat:ai.fat});await te("daily-target",JSON.stringify(window.ntTargetFill?window.ntTargetFill(x):x));window.ntToast&&window.ntToast("Back to your AI plan");props.onDone&&props.onDone()}catch(e){setBusy(!1)}}},busy?"Reverting…":"Revert to AI plan"))}
/*}ntFood*/
`;
  p.one('function NtEatOut(', CODE + 'function NtEatOut(');

  // ---- host mounted once at app level
  p.one('["plan","coach","recipes","recipe","out","eatsmart","fast","lists","compare"].includes(t)&&React.createElement("div",{className:"rd-tabs rd-food-tabs"',
    'React.createElement(NtFoodHost,{go:n}),["plan","coach","recipes","recipe","out","eatsmart","fast","lists","compare"].includes(t)&&React.createElement("div",{className:"rd-tabs rd-food-tabs"');

  // ---- Coach's meals recipe sheet
  p.one('ce("button",{className:"rd-btn soft",onClick:()=>{p("");setCook({r:{n:w.n,steps:ntCoachSteps(w)},slot:B||w.m,recipe:w,macros:ne})}},"Start cook mode"),',
    'ce("button",{className:"rd-btn soft rd-fs-open",onClick:()=>{p("");const rf=w.rf||{};ntOpenFood({n:w.n,k:ne.k,p:ne.p,c:ne.c,f:ne.fat,fib:rf.fib!=null?rf.fib*ne.f:null,sug:rf.sg!=null?rf.sg*ne.f:null,ing:w.ing.map(([T,Q])=>[T,Q*ne.f]),steps:ntCoachSteps(w),slot:B||w.m,src:"Coach\'s meals"})}},"Price, macros and compare"),ce("div",{className:"rd-fs-two rd-cm-two"},ce(NtListBtn,{title:w.n,label:"Shopping list",foods:[{n:w.n,ing:w.ing.map(([T,Q])=>[T,Q*ne.f])}],onOpen:()=>p("")}),ce("button",{className:"rd-btn soft",onClick:()=>{p("");setCook({r:{n:w.n,steps:ntCoachSteps(w)},slot:B||w.m,recipe:w,macros:ne})}},"Start cook mode")),');

  p.one('xe&&ce("div",{className:"rd-cm-tip"},ic(IC.info,18),ce("div",null,"Protein portion: about "',
    'meals.some(X=>X.B&&!h[X.w])&&ce("div",{className:"rd-cm-list"},ce(NtListBtn,{title:"Today\'s meals",label:"Make today\'s shopping list",foods:meals.filter(X=>X.B&&!h[X.w]).map(X=>{const q=pe(X.B,X.N);return{n:X.B.n,ing:X.B.ing.map(([T,Q])=>[T,Q*q.f])}})})),xe&&ce("div",{className:"rd-cm-tip"},ic(IC.info,18),ce("div",null,"Protein portion: about "');

  // ---- Recipes detail
  p.one('React.createElement(de,{secondary:!0,onClick:()=>le(k)},',
    'React.createElement(de,{secondary:!0,onClick:()=>ntOpenFood({n:k.n,k:k.k,p:k.p,c:k.c,f:k.f,fib:k.fib,sug:k.sg,ing:k.ing,steps:k.steps,src:"Recipes"})},"Price, macros and compare"),React.createElement("div",{style:{height:8}}),React.createElement(de,{secondary:!0,onClick:()=>le(k)},');

  // ---- Eating out dishes
  p.one('React.createElement("div",{style:{flex:1,minWidth:0}},top&&React.createElement("span",{className:"rd-eo-pill"},"Most protein")',
    'React.createElement("button",{type:"button",className:"rd-fs-tap rd-eo-open","aria-label":"Open "+r[2],onClick:()=>ntOpenFood({n:r[2],k:r[3],p:r[4],c:r[5],f:r[6],serv:r[0]+" · "+r[1],src:"Eating out",priceLabel:"Shop-bought version"}),style:{flex:1,minWidth:0}},top&&React.createElement("span",{className:"rd-eo-pill"},"Most protein")');

  // ---- Shop: Picks shelf + Takeaway rows
  p.one('React.createElement("div",{key:Q,className:"rd-row"},React.createElement("span",{className:"rd-eo-n"},Q+1)',
    'React.createElement("button",{key:Q,type:"button",className:"rd-row rd-fs-tap",onClick:()=>ntOpenFood({n:D.name,k:D.kcal,p:D.protein,c:D.c,f:D.f,fib:D.fib,sug:D.sug,salt:D.salt,serv:t==="takeaway"?d:o,src:t==="takeaway"?"Takeaway":"Picks",priceLabel:t==="takeaway"?"Shop-bought version":"Price"})},React.createElement("span",{className:"rd-eo-n"},Q+1)');
  // Picks: whole day
  p.one('G.meals.map((D,Q)=>React.createElement("div",{key:Q,style:{',
    'G.meals.map((D,Q)=>React.createElement("div",{key:Q,role:"button",tabIndex:0,className:"rd-fs-tap",onKeyDown:ev=>{ev.key==="Enter"&&ev.currentTarget.click()},onClick:()=>ntOpenFood({n:D.name,k:D.kcal,p:D.p,c:D.c,f:D.f,fib:D.fib,sug:D.sug,salt:D.salt,slot:D.slot,serv:o,src:"Picks"}),style:{');
  // My day plan
  p.one('Z.plan.map((D,Q)=>React.createElement("div",{key:Q,style:{',
    'Z.plan.map((D,Q)=>React.createElement("div",{key:Q,role:"button",tabIndex:0,className:"rd-fs-tap",onKeyDown:ev=>{ev.key==="Enter"&&ev.currentTarget.click()},onClick:()=>ntOpenFood({n:D.name,k:D.kcal,p:D.p,c:D.c,f:D.f,fib:D.fib,sug:D.sug,salt:D.salt,slot:D.meal,ing:D.buy,serv:o,src:"My day"}),style:{');
  // Week recipe
  p.one('M.ingredients.map((D,Q)=>React.createElement("div",{key:Q,style:{fontSize:14,padding:"3px 0"}},',
    'React.createElement("button",{type:"button",className:"rd-btn soft rd-fs-open",onClick:()=>{const s=M.per_serving||{};ntOpenFood({n:M.title,k:s.kcal,p:s.p,c:s.c,f:s.f,fib:s.fib,sug:s.sug,salt:s.salt,ing:M.ingredients,steps:M.method,serv:"Per serving",src:"Week"})}},"Price, macros and compare"),M.ingredients.map((D,Q)=>React.createElement("div",{key:Q,style:{fontSize:14,padding:"3px 0"}},');
  // Saved builds: every food in a build opens
  p.one('h("details",{style:{marginTop:10,fontSize:14,lineHeight:1.5}}',
    'h(NtBuildFoods,{r:build.result,src:build.source}),h("details",{style:{marginTop:10,fontSize:14,lineHeight:1.5}}');

  // ---- full macros from Shop AI
  p.one('"kcal": number, "p": number, "buy":', '"kcal": number, "p": number, "c": number, "f": number, "fib": number, "sug": number, "salt": number, "buy":');
  p.one('"kcal":number,"p":number,"why":"very short"}', '"kcal":number,"p":number,"c":number,"f":number,"fib":number,"sug":number,"salt":number,"why":"very short"}');
  p.all('"kcal": "approx kcal", "protein": "approx g"}', '"kcal": "approx kcal", "protein": "approx g", "c": "approx g carbs", "f": "approx g fat", "fib": "approx g fibre", "sug": "approx g sugar", "salt": "approx g salt"}', 2);
  p.one('"per_serving": {"kcal": number, "p": number, "c": number, "f": number}', '"per_serving": {"kcal": number, "p": number, "c": number, "f": number, "fib": number, "sug": number, "salt": number}');
  // saved AI recipes keep fibre, sugar, salt (additive; older items have none)
  p.one('f:num(x.f??x.fat??ps.f??im.fat_g),', 'f:num(x.f??x.fat??ps.f??im.fat_g),fib:x.fib??ps.fib??null,sug:x.sug??ps.sug??null,salt:x.salt??ps.salt??null,');

  // ---- Daily goals: AI plan + Revert
  p.one('h("button",{type:"button",className:"rd-btn",disabled:busy,onClick:save}',
    'h(NtGoalsAi,{g:g,onDone:()=>{n&&n(),t()}}),h("button",{type:"button",className:"rd-btn",disabled:busy,onClick:save}');

  p.css(`#root .rd-fs{padding-top:14px;outline:none}
#root .rd-fs-h{display:flex;gap:8px;align-items:flex-start;margin-bottom:14px}
#root .rd-fs-h h2{margin:0;font-size:21px;font-weight:800;line-height:1.2;color:#0E351D;overflow-wrap:anywhere}
#root .rd-fs-k{font-size:13px;font-weight:700;color:#3F8A00;margin-bottom:2px}
#root .rd-fs-sv{font-size:13.5px;color:#66706A;margin-top:3px}
#root .rd-fs-mac{display:flex;align-items:center;gap:6px;background:#F3F6F1;border-radius:18px;padding:14px}
#root .rd-fs-ring{width:84px;height:84px;border-radius:99px;display:grid;place-items:center;flex:none;margin-right:6px}
#root .rd-fs-ring>div{width:66px;height:66px;border-radius:99px;background:#F3F6F1;display:flex;flex-direction:column;align-items:center;justify-content:center}
#root .rd-fs-ring b{font-size:19px;font-weight:800;color:#0E351D;line-height:1}#root .rd-fs-ring small{font-size:12px;color:#66706A}
#root .rd-fs-m{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0}
#root .rd-fs-m i{width:8px;height:8px;border-radius:9px}#root .rd-fs-m b{font-size:17px;font-weight:800;color:#0E351D}#root .rd-fs-m small{font-size:12.5px;color:#66706A}
#root .rd-fs-rows{display:flex;gap:8px;margin:10px 0 0}
#root .rd-fs-rows>div{flex:1;display:flex;justify-content:space-between;align-items:center;background:#F3F6F1;border-radius:14px;padding:10px 12px;font-size:13.5px;color:#66706A}
#root .rd-fs-rows b{color:#0E351D;font-size:14.5px}
#root .rd-fs-price{margin-top:12px;border:1.5px solid #E3EADF;border-radius:18px;padding:14px}
#root .rd-fs-pt{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
#root .rd-fs-pt span{font-size:14px;font-weight:700;color:#0E351D}#root .rd-fs-pt b{font-size:20px;font-weight:800;color:#0E351D}
#root .rd-fs-price p{margin:6px 0 12px;font-size:12.5px;line-height:1.45;color:#66706A}#root .rd-fs-price p b{color:#9A5B00}
#root .rd-fs .rd-btn.soft{margin-bottom:0}
#root .rd-fs-ing{margin-top:12px;font-size:14px}#root .rd-fs-ing summary{cursor:pointer;font-weight:700;color:#0E351D;min-height:44px;display:flex;align-items:center}
#root .rd-fs-ing div{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid #EEF2EA;color:#0E351D}
#root .rd-fs-acts{position:sticky;bottom:0;display:flex;gap:10px;background:#fff;padding:14px 0 calc(4px + env(safe-area-inset-bottom,0px));margin-top:8px}
#root .rd-fs-acts .rd-btn.soft{flex:0 0 34%}
#root .rd-fs-tap{cursor:pointer;font:inherit;color:inherit;text-align:left}
#root button.rd-fs-tap{background:none;border:0;padding:0;width:100%}
#root .rd-eo-picks button.rd-row{padding:12px 0}
#root .rd-fs-open{margin:0 0 10px}
#root .rd-fs-two{display:flex;gap:8px}#root .rd-fs-two>.rd-btn{flex:1;min-width:0;padding:0 10px;font-size:14px;margin:0}
#root .rd-cm-two{margin-bottom:20px}
#root .rd-cm-list{margin:4px 0 14px}#root .rd-cm-list .rd-btn.soft{margin:0;background:#fff;box-shadow:0 0 0 1.5px #E3EADF inset}
#root .rd-list-ok{color:#3F8A00}
#root .rd-fs-list{display:flex;flex-direction:column;gap:6px;margin:10px 0 4px}
#root .rd-fs-li{display:flex;justify-content:space-between;gap:10px;min-height:44px;align-items:center;border:0;border-radius:12px;background:#F3F6F1;padding:8px 12px;font:600 14px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D;text-align:left;cursor:pointer}
#root .rd-fs-li b{flex:none;color:#66706A;font-weight:700}
#root .rd-goals-ai{display:flex;gap:10px;align-items:center;background:#EEF7E3;border-radius:16px;padding:12px 14px;margin:12px 0}
#root .rd-goals-ai>div{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}
#root .rd-goals-ai b{font-size:14px;color:#0E351D}#root .rd-goals-ai span{font-size:13.5px;color:#0E351D}#root .rd-goals-ai small{font-size:12px;color:#66706A}
#root .rd-goals-ai .rd-btn.soft{width:auto;flex:none;margin:0;background:#fff;padding:0 14px;font-size:14px}
#root .rd-goals-ai em{font-style:normal;font-size:13px;font-weight:700;color:#3F8A00}`);
};
