// 008 Part C: members create their own food or recipe. Macros come from the coach food table when every
// ingredient line matches, otherwise from one AI estimate (food_estimate allowance, no server change).
// Save goes to Recipes > My recipes (the old "Made for you" list, same ai-recipes store) with it open,
// where the food sheet gives full macros, the estimated price and Compare per ingredient.
module.exports = (p) => {
  const MAKE = String.raw`/*ntMake{*/
var NT_UNIT_G={g:1,gram:1,grams:1,kg:1000,ml:1,l:1000,tbsp:15,tablespoon:15,tablespoons:15,tsp:5,teaspoon:5,teaspoons:5,cup:240,cups:240},
 NT_MK_F=[["k","Calories","kcal"],["p","Protein","g"],["c","Carbs","g"],["f","Fat","g"],["fib","Fibre","g"],["sug","Sugar","g"],["salt","Salt","g"]],
 NT_MK_SKIP=/^(water|salt|pepper|salt (and|&) pepper|spices?|.*\bto taste)$/i;
function ntIngParse(line){var m=String(line).trim().toLowerCase().match(/^(\d+(?:[.,]\d+)?)\s*(kg|g|grams?|ml|l|tbsp|tablespoons?|tsp|teaspoons?|cups?)?\.?\s+(?:of\s+)?(.+)$/);
 if(!m)return null;var n=parseFloat(m[1].replace(",",".")),u=m[2],name=m[3].trim();
 if(u)return{g:n*NT_UNIT_G[u],name:name};return/\beggs?\b/.test(name)?{g:n*50,name:name}:null}
// a food-table name inside the line wins (longest); else the line must name exactly one food ("basmati" -> Basmati rice, "rice" -> ask AI)
// cooked vs dry/raw: a table entry in the other state is not a match (AI estimates it instead)
function ntPrep(s){s=String(s).toLowerCase();return/\b(cooked|boiled|steamed|roasted|grilled)\b/.test(s)?"c":/\b(dry|dried|raw|uncooked)\b/.test(s)?"r":""}
function ntFdFind(name){var fd=cmD().fd||{},w=function(s){return" "+String(s).toLowerCase().replace(/\(.*?\)/g," ").replace(/[^a-z ]/g," ").replace(/\s+/g," ").trim()+" "},nm=w(name),best=null,bl=0,rv=[],ql=ntPrep(name);
 if(/^ (large |medium |small |whole |free range |organic )*eggs? $/.test(nm)&&fd["Whole eggs"])return"Whole eggs";
 Object.keys(fd).forEach(function(k){var b=w(k),bs=b.replace(/s $/," "),qk=ntPrep((k.match(/\((.*?)\)/)||[])[1]||"");if(ql&&qk&&ql!==qk)return;
  if(nm.indexOf(b)>=0||nm.slice(-bs.length)===bs){if(b.length>bl){best=k;bl=b.length}}else if(nm.trim()&&b.indexOf(nm)>=0)rv.push(k)});
 return best||(rv.length===1?rv[0]:null)}
function ntRecMacros(lines,serv){var fd=cmD().fd||{},t={k:0,p:0,c:0,f:0},miss=[];serv=Math.max(1,Math.round(+serv)||1);
 lines.forEach(function(l){if(NT_MK_SKIP.test(String(l).trim()))return;var x=ntIngParse(l),k=x&&ntFdFind(x.name),d=k&&fd[k];if(!d){miss.push(l);return}var m=x.g/100;t.k+=d.k*m;t.p+=d.p*m;t.c+=d.c*m;t.f+=d.f*m});
 return{k:Math.round(t.k/serv),p:Math.round(t.p/serv),c:Math.round(t.c/serv),f:Math.round(t.f/serv),miss:miss}}
async function ntMakeAi(kind,name,serving,lines,serv){var cc="uk";try{cc=JSON.parse(await ee("user-locale")||"{}").country||"uk"}catch(e){}
 var place=qe[cc]&&qe[cc].name||"the UK",what=kind==="food"?'one serving of "'+name+'"'+(serving?" ("+serving+")":""):'one serving of their own home recipe "'+name+'" (the recipe serves '+serv+"). Ingredients for the whole recipe:\n- "+lines.join("\n- ");
 return Re("You are a nutrition coach in "+place+". A client just ate "+what+'\nEstimate nutrition PER SERVING from standard values. Return JSON only: {"k":kcal,"p":protein_g,"c":carbs_g,"f":fat_g,"fib":fibre_g,"sug":sugar_g,"salt":salt_g}',0,400)}
function ntScaleLine(l,f){return f===1?l:String(l).replace(/^(\d+(?:[.,]\d+)?)/,function(m){var v=parseFloat(m.replace(",","."))*f;return String(v>=10?Math.round(v):Math.round(v*10)/10)})}
function ntMakeItem(kind,d){var nm=String(d.name||"").trim().slice(0,80),k=Math.round(Number(d.mac.k)),num=function(v){return v===""||v==null||!isFinite(Number(v))||Number(v)<0?null:Math.round(Number(v)*10)/10},
 lines=(d.lines||[]).map(function(s){return String(s).trim()}).filter(Boolean);
 if(!nm)return"Give it a name.";if(kind==="recipe"&&!lines.length)return"Add your ingredients, one per line.";if(!(k>0))return"Add the calories per serving, or tap "+(kind==="food"?"Fill in with AI":"Work out macros")+".";
 return{n:nm,k:k,p:num(d.mac.p)||0,c:num(d.mac.c)||0,f:num(d.mac.f)||0,fib:num(d.mac.fib),sug:num(d.mac.sug),salt:num(d.mac.salt),meal:d.slot||"Dinner",
  ing:kind==="food"?[(String(d.serving||"").trim()?String(d.serving).trim()+" ":"")+nm]:lines.map(function(l){return ntScaleLine(l,1/Math.max(1,Math.round(+d.serv)||1))}),steps:kind==="food"?[]:String(d.steps||"").split("\n").map(function(s){return s.trim()}).filter(Boolean)}}
function ntCreate(kind){try{window.dispatchEvent(new CustomEvent("nt-create",{detail:kind==="food"?"food":"recipe"}))}catch(e){}}
function NtMakeRow(){var h=React.createElement;return h("div",{className:"rd-fs-two rd-mk-row"},h("button",{type:"button",className:"rd-btn soft",onClick:function(){ntCreate("recipe")}},"Create recipe"),h("button",{type:"button",className:"rd-btn soft",onClick:function(){ntCreate("food")}},"Create food"))}
function NtMakeOwn(){var h=React.createElement;return h("div",{className:"rd-card rd-mk-own"},h("h3",null,"Make your own"),h("p",null,"Add a food you eat often or type in your own recipe. We work out the macros and an estimated price."),h(NtMakeRow,null))}
function NtCreate(props){var h=React.createElement,S=React.useState,K=S(props.kind==="food"?"food":"recipe"),kind=K[0],setKind=K[1],N=S(""),name=N[0],setName=N[1],V=S(""),serving=V[0],setServing=V[1],
 Z=S(2),serv=Z[0],setServ=Z[1],I=S(""),ingT=I[0],setIngT=I[1],T=S(""),stT=T[0],setStT=T[1],M=S({k:"",p:"",c:"",f:"",fib:"",sug:"",salt:""}),mac=M[0],setMac=M[1],
 L=S(function(){return ntSlotNow()}),slot=L[0],setSlot=L[1],B=S(!1),busy=B[0],setBusy=B[1],E=S(""),msg=E[0],setMsg=E[1],F=S(""),from=F[0],setFrom=F[1],
 lines=ingT.split("\n").map(function(s){return s.trim()}).filter(Boolean),
 G=React.useRef(0),chg=function(set){return function(v){G.current++;set(v);if(from){setMac({k:"",p:"",c:"",f:"",fib:"",sug:"",salt:""});setFrom("");setMsg("You changed it, so tap "+(kind==="food"?"Fill in with AI":"Work out macros")+" again.")}}},
 fld=function(label,kid,hint){return h("label",{className:"rd-mk-f"},h("span",null,label),kid,hint?h("small",null,hint):null)};
 async function work(){if(busy)return;setMsg("");
  if(!name.trim()&&kind==="food"){setMsg("Give your food a name first.");return}
  if(kind==="recipe"){if(!lines.length){setMsg("Add your ingredients first, one per line.");return}
   var r=ntRecMacros(lines,serv);if(!r.miss.length&&r.k>0){setMac(Object.assign({},mac,{k:r.k,p:r.p,c:r.c,f:r.f}));setFrom("From our food table, per serving. Add fibre, sugar and salt if you know them.");return}}
  setBusy(!0);var g0=G.current;
  try{var x=await ntMakeAi(kind,name.trim()||"My recipe",serving.trim(),lines,serv),g=function(v){var n=Number(v);return isFinite(n)&&n>=0?Math.round(n*10)/10:""};
   if(g0!==G.current){setBusy(!1);return}if(!x||!(Number(x.k)>0))throw new Error("");
   setMac({k:Math.round(Number(x.k)),p:g(x.p),c:g(x.c),f:g(x.f),fib:g(x.fib),sug:g(x.sug),salt:g(x.salt)});setFrom("Estimated by AI, per serving. Check and change any number.")}
  catch(e){setMsg(e&&e.message&&e.message.length<140?e.message:"Couldn't work that out. Type the numbers in yourself.")}
  setBusy(!1)}
 async function save(){if(busy)return;var x=ntMakeItem(kind,{name:name,serving:serving,lines:lines,steps:stT,mac:mac,slot:slot,serv:serv});if(typeof x=="string"){setMsg(x);return}
  setBusy(!0);var r=await ntSaveAi(x,kind==="food"?"My food":"My recipe");setBusy(!1);r&&r._aiId?props.onSaved(r._aiId):setMsg("Couldn't save. Try again.")}
 return h(React.Fragment,null,h("div",{className:"rd-scrim",onClick:props.onClose}),h("div",{className:"rd-sheet rd-mk",role:"dialog","aria-modal":"true","aria-label":kind==="food"?"Create food":"Create recipe",tabIndex:-1,ref:function(el){el&&!el.contains(document.activeElement)&&el.focus({preventScroll:!0})},onKeyDown:function(e){e.key==="Escape"&&props.onClose()}},
  h("div",{className:"rd-fs-h"},h("h2",{style:{flex:1}},kind==="food"?"Create food":"Create recipe"),h("button",{type:"button",className:"rd-cal-nav","aria-label":"Close",onClick:props.onClose},h("svg",{width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.2,strokeLinecap:"round","aria-hidden":"true"},h("path",{d:"M6 6l12 12M18 6L6 18"})))),
  h("div",{className:"rf-cs rd-mk-seg",role:"group","aria-label":"What are you making?"},[["recipe","Recipe"],["food","Food"]].map(function(x){return h("button",{key:x[0],type:"button",className:"rf-c"+(kind===x[0]?" on":""),"aria-pressed":kind===x[0],onClick:function(){setKind(x[0]);setFrom("");setMsg("")}},x[1])})),
  fld("Name",h("input",{type:"text",value:name,maxLength:80,placeholder:kind==="food"?"e.g. Greek yogurt pot":"e.g. Chicken and veg curry",onChange:function(e){(kind==="food"?chg(setName):setName)(e.target.value)}})),
  kind==="food"?fld("Serving",h("input",{type:"text",value:serving,maxLength:40,placeholder:"e.g. 1 pot (150g)",onChange:function(e){chg(setServing)(e.target.value)}})):
  h(React.Fragment,null,fld("Serves",h("select",{value:serv,onChange:function(e){chg(setServ)(+e.target.value)}},[1,2,3,4,5,6,7,8].map(function(n){return h("option",{key:n,value:n},n)}))),
   fld("Ingredients",h("textarea",{value:ingT,rows:5,placeholder:"150g chicken breast\n2 eggs\n1 tbsp olive oil",onChange:function(e){chg(setIngT)(e.target.value)}}),"One per line, for the whole recipe."),
   fld("Method (optional)",h("textarea",{value:stT,rows:3,placeholder:"One step per line",onChange:function(e){setStT(e.target.value)}}))),
  h("button",{type:"button",className:"rd-btn soft rd-mk-work",disabled:busy,onClick:work},busy?"Working it out…":kind==="food"?"Fill in with AI":"Work out macros"),
  from&&h("p",{className:"rd-mk-from"},from),
  h("h3",{className:"rd-mk-h"},"Per serving"),
  h("div",{className:"rd-mk-g"},NT_MK_F.map(function(x){return h("label",{key:x[0]},h("span",null,x[1]),h("div",{className:"rd-mk-in"},h("input",{type:"number",inputMode:"decimal",min:0,step:"any",value:mac[x[0]],"aria-label":x[1]+" ("+x[2]+")",onChange:function(e){var o=Object.assign({},mac);o[x[0]]=e.target.value;setMac(o)}}),h("i",null,x[2])))})),
  h("h3",{className:"rd-mk-h"},"Meal"),
  h("div",{className:"rf-cs"},NT_SLOTS.map(function(s){return h("button",{key:s,type:"button",className:"rf-c"+(slot===s?" on":""),"aria-pressed":slot===s,onClick:function(){setSlot(s)}},s)})),
  msg&&h("p",{className:"rd-mk-err",role:"alert"},msg),
  h("div",{className:"rd-eof-foot"},h("button",{type:"button",className:"rd-btn soft",onClick:props.onClose},"Cancel"),h("button",{type:"button",className:"rd-btn",disabled:busy,onClick:save},"Save"))))}
function NtCreateHost(props){var S=React.useState(null),k=S[0],setK=S[1];
 React.useEffect(function(){var f=function(e){setK({kind:e.detail,t:Date.now()})};window.addEventListener("nt-create",f);return function(){window.removeEventListener("nt-create",f)}},[]);
 return k?React.createElement(NtCreate,{key:k.t,kind:k.kind,onClose:function(){setK(null)},onSaved:function(id){setK(null);window.ntRecOpen=id;props.go&&props.go("recipes");setTimeout(function(){try{window.dispatchEvent(new CustomEvent("nt-rec-open",{detail:id}))}catch(e){}},0)}}):null}
/*}ntMake*/
`;
  p.one('function NtFoodHost(props){', MAKE + 'function NtFoodHost(props){');
  p.one('React.createElement(NtFoodHost,{go:n}),', 'React.createElement(NtFoodHost,{go:n}),React.createElement(NtCreateHost,{go:n}),');

  // Recipes: "Made for you" becomes "My recipes"; it opens a saved item on request and never hides the member's own.
  p.all('"Made for you"', '"My recipes"', 2);
  p.one('ye(()=>{const f=()=>{setAiNew(!0);ntAiList().then(setAiL)};window.addEventListener("nt-ai-saved",f);return()=>window.removeEventListener("nt-ai-saved",f)},[]);',
    'ye(()=>{const f=()=>{setAiNew(!0);ntAiList().then(setAiL)};window.addEventListener("nt-ai-saved",f);return()=>window.removeEventListener("nt-ai-saved",f)},[]);' +
    'ye(()=>{const f=ev=>{const id=ev&&ev.detail||window.ntRecOpen;if(!id)return;window.ntRecOpen=null;ntAiList().then(L=>{setAiL(L);const k=L.find(x=>x.id===id);k&&(o("ai"),setAiNew(!1),r(""),V(""),setCx([]),setRwE(""),setRwFrom(null),m(k),window.scrollTo(0,0))})};window.addEventListener("nt-rec-open",f);f();return()=>window.removeEventListener("nt-rec-open",f)},[]);');
  p.one('aiOk=aiL.filter(k=>(window.ntDietOk?', 'aiOk=aiL.filter(k=>/^My (recipe|food)$/.test(k.source)||(window.ntDietOk?');
  p.one('React.createElement("div",null,Oe,aiOk.length===0?', 'React.createElement("div",null,Oe,React.createElement(NtMakeRow,null),aiOk.length===0?');
  p.one('"Nothing made for you yet"', '"Nothing here yet"');
  p.one('"Every recipe the AI makes for you, from your fridge,', '"Recipes and foods you create, and every recipe the AI makes for you, from your fridge,');
  // AI and own recipes keep sugar as "sug" and have salt; library recipes use "sg"
  p.one('fib:k.fib,sug:k.sg,ing:k.ing,steps:k.steps,src:"Recipes"', 'fib:k.fib,sug:k.sg??k.sug,salt:k.salt,ing:k.ing,steps:k.steps,src:"Recipes"');
  p.one('"Every recipe the AI made for you, newest first."', '"Your own recipes and foods, and every recipe the AI made for you, newest first."');

  // Meals: a "Make your own" card under today's plan
  p.one('t==="day"&&ce(React.Fragment,null,Le,slotsEl,We,carEl,restEl,', 't==="day"&&ce(React.Fragment,null,Le,slotsEl,We,carEl,restEl,ce(NtMakeOwn,null),');

  p.one('React.createElement(de,{secondary:!0,onClick:()=>b(!0)},"\\u{1F469}\\u200D\\u{1F373} Start cook mode")', '(k.steps||[]).length>0&&React.createElement(de,{secondary:!0,onClick:()=>b(!0)},"\\u{1F469}\\u200D\\u{1F373} Start cook mode")');
  p.css(`#root .rd-sheet.rd-mk{padding-bottom:0}
#root .rd-mk-seg{margin:2px 0 14px}
#root .rd-mk-f{display:block;margin:0 0 12px}#root .rd-mk-f>span,#root .rd-mk-g span{display:block;font-size:13px;font-weight:700;color:#0E351D;margin:0 0 6px}
#root .rd-mk-f small{display:block;font-size:12px;color:#5A665E;margin-top:4px}
#root .rd-mk input,#root .rd-mk select,#root .rd-mk textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;color:#0E351D;background:#F3F6F1;border:0;border-radius:12px;padding:12px 14px;min-height:46px}
#root .rd-mk textarea{resize:vertical;line-height:1.45}
#root .rd-mk input:focus-visible,#root .rd-mk select:focus-visible,#root .rd-mk textarea:focus-visible{outline:2px solid #5DBC01;outline-offset:1px}
#root .rd-mk-work{width:100%;margin:2px 0 8px}
#root .rd-mk-from{font-size:12.5px;color:#46514A;margin:0 0 8px;line-height:1.4}
#root .rd-mk-h{font-size:14px;font-weight:800;color:#0E351D;margin:12px 0 8px}
#root .rd-mk-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}#root .rd-mk-g label:first-child{grid-column:1/-1}
#root .rd-mk-in{position:relative}#root .rd-mk-in input{padding-right:44px}#root .rd-mk-in i{position:absolute;right:12px;top:50%;transform:translateY(-50%);font-style:normal;font-size:12.5px;color:#5A665E;pointer-events:none}
#root .rd-mk-err{color:#B4372E;font-size:13px;font-weight:600;margin:10px 0 0}
#root .rd-mk-row{margin:0 0 14px}#root .rd-mk-row .rd-btn{margin:0}
#root .rd-mk-own h3{margin:0 0 4px;font-size:16px;font-weight:800;color:#0E351D}#root .rd-mk-own p{margin:0 0 12px;font-size:13px;color:#46514A;line-height:1.45}#root .rd-mk-own .rd-mk-row{margin:0}`);
};
