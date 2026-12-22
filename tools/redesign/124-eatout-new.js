// DropASize v2 (README step 4): new Eating out home. Calorie card (goal and eaten, never "kcal left"), the diet and
// allergy line, dish search, Near me (Google Maps "restaurants near me"), Scan menu (photo -> dishes printed on it),
// Restaurants / Takeaways / Supermarkets tiles, the top dishes that fit, and the AI takeaway helper moved here from Shop.
// "See all" keeps everything the old screen had: filters, where-to-buy, hide with Undo, Find the cheapest meal.
// Dishes: high protein, low carb first (>=20% kcal from protein and <=15g carbs), then protein per kcal.
const fs = require('fs'), path = require('path');
const b64 = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, 'img', f)).toString('base64');
module.exports = (p) => {
  p.one('.sort(function(a,b){return b[4]/b[3]-a[4]/a[3]||b[4]-a[4]})}',
    '.sort(function(a,b){return ntEoPf(b)-ntEoPf(a)||b[4]/b[3]-a[4]/a[3]||b[4]-a[4]})}\nfunction ntEoPf(r){return r[4]*4>=r[3]*.2&&r[5]<=15?1:0}');
  p.one('[chp,setChp]=React.useState(!1),', '[chp,setChp]=React.useState(!1),[pg,setPg]=React.useState("home"),');
  // the old kcal-left hero becomes a back bar on the See all page
  p.span('h("div",{className:"rd-card rd-eo-hero"},', '" that fit what you have left.")),',
    'h(NtBackBar,{label:"Eating out",title:"All dishes",onBack:()=>{setPg("home");setEq("")}}),');
  p.one(' if(!tg)return h("div",{className:"rd-mut"},"Set your daily calories first.");', String.raw` if(!tg)return h("div",{className:"rd-mut"},"Set your daily calories first.");
 if(pg==="takeaway")return h("div",{className:"rd-eo"},h(NtBackBar,{label:"Eating out",title:"What should I order?",onBack:()=>setPg("home")}),h(qi,{mode:"takeaway"}));
 if(pg==="scan")return h(NtMenuScan,{onBack:()=>setPg("home"),dok});
 if(pg==="home"){const shops=whList.filter(x=>x[0][0]!=="@").map(x=>x[0]),hb=rows?ntEoFit(rows,left,f,pr.diet).filter(r=>!skip[r[2]]&&ntDietOk({n:r[2],ing:[]},dok)&&(!eqL||(r[2]+" "+r[0]).toLowerCase().includes(eqL))):[],
   go=w=>{setWh(w);setEq("");setPg("all")};
  return h("div",{className:"rd-eo nv"},
   h("div",{className:"nv-ctx"},h("span",{className:"nv-ctx-c"},(qe[cc]&&qe[cc].flag||"")+" ",place),h("a",{className:"nv-ctx-l",href:ntNearUrl("restaurants"),target:"_blank",rel:"noopener noreferrer"},ntNvI("pin",16),"Restaurants near me")),
   h(NtKcalCard,null),h(NtDietLine,null),
   h("section",{className:"nv-intent","aria-label":"Search dishes"},h("h2",null,"What can I eat here?"),
    h("div",{className:"nv-search"},ntNvI("search",18),h("input",{type:"search",value:eq,placeholder:"Search restaurant or food","aria-label":"Search restaurant or food",enterKeyHint:"search",onChange:e=>{setEq(e.target.value.slice(0,60));setOff(0)}}),eq&&h("button",{type:"button",className:"nv-x","aria-label":"Clear search",onClick:()=>setEq("")},"×"))),
   eqL?h("div",{className:"rd-card rd-eo-list"},hb.length?hb.slice(0,8).map(r=>row(r,!1)):h("div",{className:"rd-mut rd-eo-empty"},rows?"No dishes match “"+eq.trim()+"”.":"Get your local dish list first.")):
   h(React.Fragment,null,
    h("div",{className:"nv-two"},h("a",{className:"nv-act green",href:ntNearUrl("restaurants"),target:"_blank",rel:"noopener noreferrer"},ntNvI("pin",24),h("b",null,"Near me"),h("small",null,"Find food nearby")),
     h("button",{type:"button",className:"nv-act",onClick:()=>setPg("scan")},ntNvI("scan",24),h("b",null,"Scan menu"),h("small",null,"Use your camera"))),
    h("div",{className:"nv-sec"},h("h2",null,"Explore food"),h("button",{type:"button",className:"rd-link",onClick:()=>go([])},"See all")),
    h("div",{className:"nv-cats"},[["r","Restaurants",["@r"]],["t","Takeaways",["@t"]],["s","Supermarkets",shops]].map(x=>h("button",{key:x[0],type:"button",className:"nv-cat",onClick:()=>go(x[2])},h("span",{className:"nv-cat-ph nv-ph-"+x[0],"aria-hidden":"true"}),h("b",null,x[1])))),
    h("div",{className:"nv-sec"},h("h2",null,"Dishes that fit"),rows&&h("button",{type:"button",className:"rd-link",onClick:()=>go([])},"See all")),
    !rows?h("div",{className:"rd-card rd-eo-get"},h("b",null,"Dishes for ",place),h("p",null,"We'll make a list of popular dishes in ",place," with calories and macros. It's saved on this phone."),err&&h("p",{role:"alert",className:"rd-eo-err"},err),h("button",{type:"button",className:"rd-btn",disabled:busy,onClick:getLocal},busy?"Making your list…":"Get local dishes"))
    :h("div",{className:"rd-card rd-eo-list"},hb.length?hb.slice(0,5).map((r,i)=>h("div",Object.assign({key:r[2],className:"rd-eo-sw"},ntSwipe(()=>swipe(r))),row(r,i===0))):h("div",{className:"rd-mut rd-eo-empty"},left<150?"You've nearly used today's calories. A drink, a coffee or a light fruit is plenty.":"Nothing matches. Clear a filter in See all.")),
    h("div",{className:"nv-links"},h("button",{type:"button",className:"nv-lrow",onClick:()=>setPg("takeaway")},h("span",{className:"nv-ti sand"},ntNvI("bag",20)),h("span",{className:"nv-lt"},h("b",null,"What should I order?"),h("small",null,"Takeaway ideas that fit your day")),h("span",{className:"nv-chev","aria-hidden":"true"},"›")))),
   eoU&&h("div",{className:"rd-dp-toast",role:"status"},h("span",null,"Dish hidden"),h("button",{type:"button",onClick:()=>{setSkip(s=>{const n={...s};delete n[eoU];return n});setEoU(null)}},"Undo")),
   h("div",{className:"rd-mut rd-sm rd-eo-note"},"Calories are estimates for typical dishes. Portions vary by place."))}`);
  p.one('function NtEatOut(){', String.raw`/*nv{ v2 Eating out + Shop shared bits */
function ntNvI(n,s){var h=React.createElement,P={pin:["M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z","M12 7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"],scan:["M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3","M7 12h10"],search:["M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z","M20 20l-3.5-3.5"],bag:["M5 8h14l-1 12H6z","M9 8V6a3 3 0 0 1 6 0v2"],dining:["M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z","M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"],basket:["M4 10h16l-2 10H6z","M8 10l4-6 4 6","M10 14v3M14 14v3"],list:["M6 4h12v16H6z","M9 9h6M9 13h6M9 17h3"]}[n]||[];
 return h("svg",{width:s||20,height:s||20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.9,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",className:"nv-i"},P.map(function(d,i){return h("path",{key:i,d:d})}))}
function NtBackBar(pr){var h=React.createElement;return h("div",{className:"nv-back"},h("button",{type:"button",className:"rd-link nv-back-b",onClick:pr.onBack},"‹ ",pr.label),pr.title&&h("h2",{className:"nv-title"},pr.title))}
// goal and what's been eaten today (never "kcal left": that drops under 1,200 as the day goes on)
function NtKcalCard(){var h=React.createElement,S=React.useState(0),bump=S[1],O=React.useState(!1),op=O[0],setOp=O[1];
 React.useEffect(function(){var g=function(){bump(function(x){return x+1})};window.addEventListener("nt-food-logged",g);return function(){window.removeEventListener("nt-food-logged",g)}},[]);
 var t={};try{t=JSON.parse(localStorage.getItem("nt:daily-target")||"{}")||{}}catch(e){}if(!(Number(t.calories)>0))return null;
 var L=ntLog(ntDayKey(0))||[],sum=function(k){return Math.round(L.reduce(function(a,x){return a+(Number(x&&x[k])||0)},0))},goal=Math.max(1200,Math.round(Number(t.calories))),eat=sum("kcal"),fm=function(n){return Number(n).toLocaleString("en-GB")};
 return h("div",{className:"nv-kc"},h("button",{type:"button",className:"nv-kc-top","aria-expanded":op,onClick:function(){setOp(!op)}},
   h("span",{className:"nv-kc-e"},eat?[h("b",{key:"n"},fm(eat))," of "+fm(goal)+" kcal eaten"]:[h("b",{key:"n"},fm(goal))," kcal for today"]),h("span",{className:"nv-kc-m"},"Macros ",op?"▴":"▾")),
  op&&h("div",{className:"nv-kc-mac"},[["Protein","p",t.protein],["Carbs","c",t.carbs],["Fat","f",t.fat]].map(function(m){return h("div",{key:m[1]},h("small",null,m[0]),h("b",null,sum(m[1])+"g"),h("small",null,Number(m[2])>0?" of "+Math.round(m[2])+"g":" eaten"))})))}
function NtDietLine(){var h=React.createElement,pr={};try{pr=JSON.parse(localStorage.getItem("nt:profile")||"{}")||{}}catch(e){}
 var d=String(pr.diet||"").trim(),a=String(ntAllergyNow()||"").trim(),t=[/^(no restrictions|none|)$/i.test(d)?"":d.toLowerCase(),a?"no "+a.toLowerCase():""].filter(Boolean).join(" · ");
 return t?h("div",{className:"nv-diet"},h("span",{className:"nv-leaf","aria-hidden":"true"},"✓"),"Suggestions respect: ",t):null}
// Scan menu: a photo of a menu -> only the dishes printed on it, with estimated macros. Kept in saved-builds.
function NtMenuScan(pr){var h=React.createElement,S=React.useState(null),st=S[0],set=S[1],D=React.useState({}),done=D[0],setDone=D[1],ref=React.useRef(null);
 var go=async function(file){if(!file)return;set({busy:1});try{var url=await Io(file,1600),data=String(url).split(",")[1],
   res=await Re([{type:"image",source:{type:"base64",media_type:"image/jpeg",data:data}},{type:"text",text:"[DropASize:shop] [menu-scan]\nThis is a photo of a restaurant, café or takeaway menu. List ONLY dishes that are printed on this menu, using the names as printed, with realistic calories, protein, carbs and fat for one typical portion. Never add a dish that isn't on the menu. If you can't read the menu, return {\"unreadable\":true}.\nFor each dish also list its likely main ingredients (\"ing\") and the allergens it likely contains (\"alg\", only from: dairy, eggs, gluten, nuts, peanuts, soy, sesame, fish, shellfish, mustard, celery).\nRespond ONLY with valid JSON, no markdown: {\"dishes\":[{\"n\":\"dish name\",\"kcal\":450,\"p\":30,\"c\":40,\"f\":15,\"ing\":[\"chicken\",\"rice\"],\"alg\":[\"dairy\"]}]}"}],0,3e3),
   num=function(v){return v==null||v===""||typeof v==="boolean"?NaN:Number(v)},strs=function(a){return Array.isArray(a)?a.map(function(y){return String(y).trim().toLowerCase().slice(0,40)}).filter(Boolean).slice(0,15):[]},
   L=((res&&res.dishes)||[]).map(function(x){return{n:String(x&&x.n||"").trim().slice(0,90),k:num(x&&x.kcal),p:num(x&&x.p),c:num(x&&x.c),f:num(x&&x.f),ing:strs(x&&x.ing),alg:Array.isArray(x&&x.alg)?strs(x.alg):null}}).filter(function(x){return x.n&&[x.k,x.p,x.c,x.f].every(function(v){return isFinite(v)&&v>=0})}).map(function(x){x.k=Math.round(x.k);x.p=Math.round(x.p);x.c=Math.round(x.c);x.f=Math.round(x.f);return x}).filter(function(x){return x.k>0&&x.k<3e3});
  if(!L.length){set({err:res&&res.unreadable?"We couldn't read that menu. Try another photo, closer and in good light.":"No dishes found on that photo. Try another one."});return}
  // with allergies set, a dish whose allergens the AI didn't report is left out (unknown is not "safe")
  var alg=String(ntAllergyNow()||"").trim(),fit=L.filter(function(x){return(!alg||x.alg)&&ntDietOk({n:x.n,ing:x.ing,alg:x.alg||void 0},pr.dok)});
  setDone({});var saved=ntSaveScan(fit);
  var ok=fit.map(function(x){return[x.n,x.k,x.p,x.c,x.f]}).sort(function(a,b){return ntEoPf([0,0,0,b[1],b[2],b[3]])-ntEoPf([0,0,0,a[1],a[2],a[3]])||b[2]/b[1]-a[2]/a[1]});
  set({dishes:ok,hidden:L.length-ok.length,all:fit,saveErr:!saved})}catch(e){set({err:e&&e.message||"Couldn't read the menu. Try again."})}};
 var log=async function(x){await Yi({slot:Qn(),name:x[0]+" (eating out)",kcal:x[1],p:x[2],c:x[3],f:x[4],fiber:0,sugar:0,salt:0});setDone(function(d){var n=Object.assign({},d);n[x[0]]=1;return n});try{Je()}catch(e){}};
 return h("div",{className:"rd-eo nv"},h(NtBackBar,{label:"Eating out",title:"Scan menu",onBack:pr.onBack}),
  h("input",{ref:ref,type:"file",accept:"image/*",capture:"environment",style:{display:"none"},onChange:function(e){var f=e.target.files&&e.target.files[0];e.target.value="";go(f)}}),
  !st||st.err?h("div",{className:"rd-card nv-scan"},ntNvI("scan",40),h("b",null,"Photograph the menu"),h("p",{className:"rd-mut"},"We'll list the dishes on it with calories and macros, best choices for you first."),st&&st.err&&h("p",{role:"alert",className:"rd-eo-err"},st.err),h("button",{type:"button",className:"rd-btn",onClick:function(){ref.current&&ref.current.click()}},st&&st.err?"Try another photo":"Take a photo"))
  :st.busy?h("p",{className:"pc-busy",role:"status"},"Reading the menu…")
  :h(React.Fragment,null,h("div",{className:"rd-sh"},h("h2",null,"On this menu"),h("span",{className:"rd-mut rd-sm"},st.dishes.length)),
   h("div",{className:"rd-card rd-eo-list"},st.dishes.length?st.dishes.map(function(x){return h("div",{key:x[0],className:"rd-row rd-eo-dish"},
     h("button",{type:"button",className:"rd-fs-tap rd-eo-open","aria-label":"Open "+x[0],style:{flex:1,minWidth:0},onClick:function(){ntOpenFood({n:x[0],k:x[1],p:x[2],c:x[3],f:x[4],serv:"Scanned menu",src:"Eating out",priceLabel:"Shop-bought version"})}},h("div",{className:"rd-eo-name"},x[0]),h("div",{className:"rd-mut rd-eo-sub"},x[2],"g protein · ",x[3],"g carbs · ",x[4],"g fat")),
     h("div",{className:"rd-eo-kc"},h("b",null,x[1]),h("small",null," kcal")),
     h("button",{type:"button",onClick:function(){log(x)},disabled:!!done[x[0]],"aria-label":"Log "+x[0],className:"rd-add"+(done[x[0]]?" done":"")},done[x[0]]?"✓":"+"))}):h("div",{className:"rd-mut rd-eo-empty"},"None of the dishes on this menu fit your diet.")),
   st.hidden>0&&h("p",{className:"rd-mut rd-sm"},st.hidden===1?"1 dish was left out because it doesn't fit your diet or allergies.":st.hidden+" dishes were left out because they don't fit your diet or allergies."),
   st.saveErr&&h("p",{role:"alert",className:"rd-eo-err"},"This menu couldn't be saved to My plans, so it will be gone when you leave. ",h("button",{type:"button",className:"rd-link",onClick:function(){if(ntSaveScan(st.all))set(Object.assign({},st,{saveErr:!1}))}},"Try saving again")),
   h("button",{type:"button",className:"rd-link",onClick:function(){ref.current&&ref.current.click()}},"Scan another menu")),
  h("div",{className:"rd-mut rd-sm rd-eo-note"},"Calories and macros are estimates. Portions vary by place.",st&&st.dishes?" Allergens are AI guesses from the menu, so always check with the restaurant.":""))}
// saved as picks so My plans can reopen each dish; false when storage is full
function ntSaveScan(L){try{ntWriteBuilds([{id:"build-"+Date.now().toString(36)+Math.random().toString(36).slice(2),savedAt:new Date().toISOString(),source:"Eating out · Scan menu",context:{},result:{picks:L.map(function(x){return{name:x.n,kcal:x.k,p:x.p,c:x.c,f:x.f}})}}].concat(ntBuilds()));return!0}catch(e){return!1}}
/*}nv*/
function NtEatOut(){`);
  p.css(`#root .nv-ctx{display:flex;align-items:center;gap:10px;margin:-4px 0 10px;min-height:36px;font-size:13px;color:#0F2418}
#root .nv-ctx-c{font-weight:700;padding-right:10px;border-right:1px solid #DCE3D8;white-space:nowrap}
#root .nv-ctx-l{display:flex;align-items:center;gap:5px;color:#2F7308;font-weight:700;text-decoration:none;min-height:40px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#root .nv-kc{background:#fff;border-radius:20px;margin:0 0 6px}
#root .nv-kc-top{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:16px 18px;border:0;background:none;font-family:inherit;color:#0E351D;cursor:pointer;text-align:left}
#root .nv-kc-e{font-size:14px;font-weight:700}
#root .nv-kc-e b{font-size:30px;font-weight:800;letter-spacing:-1px;margin-right:4px}
#root .nv-kc-m{font-size:12.5px;font-weight:700;color:#2F7308;white-space:nowrap}
#root .nv-kc-mac{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;border-top:1px solid #ECEFE8;padding:10px 18px 14px}
#root .nv-kc-mac small{display:block;font-size:11.5px;color:#55685b}
#root .nv-kc-mac b{font-size:15px;color:#0E351D}
#root .nv-diet{display:flex;align-items:center;gap:7px;font-size:12.5px;color:#3E6B33;padding:6px 2px 4px}
#root .nv-leaf{display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#E3EFD7;color:#2F7308;font-size:11px;font-weight:800;flex:0 0 auto}
#root .nv-intent{margin:14px 0 12px}
#root .nv-intent h2,#root .nv-sec h2{font-size:20px;font-weight:800;letter-spacing:-.4px;color:#0E351D;margin:0 0 10px}
#root .nv-search{display:flex;align-items:center;gap:8px;background:#fff;border:1.5px solid #DCE2D7;border-radius:14px;padding:4px 6px 4px 13px;color:#55685b}
#root .nv-search:focus-within{border-color:#5DBC01}
#root .nv-search input{flex:1;min-width:0;border:0;outline:0;background:none;font:500 15px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D;padding:11px 0}
#root .nv-x{width:40px;height:40px;border:0;background:none;font-size:22px;color:#55685b;cursor:pointer}
#root .nv-go{width:44px;height:40px;border:0;border-radius:11px;background:#5DBC01;color:#0E351D;font-size:20px;font-weight:800;cursor:pointer}
#root .nv-two{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:4px 0 6px}
#root .nv-act{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:98px;border:0;border-radius:18px;background:#fff;color:#0E351D;text-decoration:none;font-family:inherit;cursor:pointer;padding:12px 8px}
#root .nv-act.green{background:#5DBC01}
#root .nv-act b{font-size:15px;font-weight:800;margin-top:4px}
#root .nv-act small{font-size:11.5px;color:#55685b}
#root .nv-act.green small{color:#1F4A0B}
#root .nv-sec{display:flex;align-items:center;justify-content:space-between;margin:20px 0 8px}
#root .nv-sec h2{font-size:18px;margin:0}
#root .nv-cats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
#root .nv-cat{border:0;background:none;padding:0;font-family:inherit;color:#0E351D;cursor:pointer;min-width:0}
#root .nv-cat b{display:block;margin-top:7px;font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#root .nv-cat-ph{display:block;aspect-ratio:1.15;border-radius:14px;background:url(${b64('places.jpg')}) no-repeat;background-size:300% auto;background-position-y:center}
#root .nv-ph-r{background-position-x:0%}#root .nv-ph-t{background-position-x:50%}#root .nv-ph-s{background-position-x:100%}
#root .nv-links{margin:12px 0;background:#fff;border-radius:18px;overflow:hidden}
#root .nv-lrow{display:flex;align-items:center;gap:12px;width:100%;min-height:64px;padding:12px 14px;border:0;background:#fff;font-family:inherit;color:#0E351D;text-align:left;cursor:pointer}
#root .nv-lrow+.nv-lrow{border-top:1px solid #ECEFE8}
#root .nv-lt{flex:1;min-width:0}
#root .nv-lt b{display:block;font-size:15px;font-weight:800}
#root .nv-lt small{display:block;margin-top:2px;font-size:12.5px;color:#55685b}
#root .nv-chev{font-size:22px;color:#7B8D7D}
#root .nv-ti{display:grid;place-items:center;width:38px;height:38px;border-radius:11px;flex:0 0 auto}
#root .nv-ti.sand{background:#FBEFD5;color:#7A5820}#root .nv-ti.sage{background:#E3EFD9;color:#3E6C2D}#root .nv-ti.blue{background:#E3EDF3;color:#345A72}
#root .nv-back{margin:0 0 8px}
#root .nv-back-b{font-size:14px}
#root .nv-title{font-size:22px;font-weight:800;letter-spacing:-.4px;color:#0E351D;margin:2px 0 8px}
#root .nv-scan{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:26px 18px;color:#0E351D}
#root .nv-scan b{font-size:17px}`);
};
