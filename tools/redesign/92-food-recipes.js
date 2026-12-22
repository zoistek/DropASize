// 92-food-recipes (spec 004 FR-2..FR-5): Meals loses its All recipes / Food list rows; Recipes tabs "Made for you" + "Makeover"
// become a linked green pair (badge when a recipe is saved there); custom servings 1-20 (NtServ chips + NtStep stepper)
// on family cooking, recipe detail and Shop > Week; Premium "cross out what you don't have" -> AI rewrite (server kind "rewrite", 10/day).
module.exports = (p) => {
  const C = 'React.createElement';

  // ---- FR-2: Meals tab, drop the "All recipes" + "Food list" link card
  p.span('ce("div",{className:"rd-card rd-cm-links"},', '," foods"),ic(IC.right,18))),', '');

  // ---- shared servings controls (module scope, next to NtRecipeShopping)
  p.one('function NtRecipeShopping({recipe,servings}){',
    // NtServ: preset chips + a "+" chip that turns into a 1-20 number input
    `function NtServ({value,onChange,presets,label,max=20}){const[ed,setEd]=p(!1),[t,st]=p(""),cus=!presets.includes(value),commit=()=>{const n=parseInt(t);n>=1&&onChange(Math.min(max,n));setEd(!1)};` +
    `return ${C}("div",{className:"rd-srv",role:"group","aria-label":label},presets.map(n=>${C}("button",{key:n,type:"button",className:value===n?"on":"","aria-pressed":value===n,onClick:()=>{setEd(!1);onChange(n)}},n)),` +
    `ed?${C}("input",{className:"rd-srv-in",type:"number",inputMode:"numeric",min:1,max,autoFocus:!0,value:t,placeholder:"1\\u2013"+max,"aria-label":label+", any number from 1 to "+max,onChange:e=>st(e.target.value.slice(0,2)),onBlur:commit,onKeyDown:e=>{e.key==="Enter"&&e.target.blur()}})` +
    `:${C}("button",{type:"button",className:"rd-srv-c"+(cus?" on":""),"aria-pressed":cus,"aria-label":cus?label+": "+value+". Change number":"Custom number, up to "+max,onClick:()=>{st(cus?String(value):"");setEd(!0)}},cus?value:"+"))}` +
    // NtStep: - [n] + pill, the number is typeable
    `function NtStep({value,onChange,max=20}){const[t,st]=p(null),set=v=>onChange(Math.min(max,Math.max(1,Math.round(v)||1)));` +
    `return ${C}("div",{className:"rd-step",role:"group","aria-label":"Servings"},${C}("button",{type:"button",onClick:()=>set(value-1),disabled:value<=1,"aria-label":"Fewer servings"},"\\u2212"),` +
    `${C}("label",{className:"rd-step-v"},${C}("input",{type:"number",inputMode:"numeric",min:1,max,value:t!==null?t:value,"aria-label":"Servings, 1 to "+max,onFocus:e=>e.target.select(),onChange:e=>{const v=e.target.value.slice(0,2);st(v);const n=parseInt(v);n>=1&&onChange(Math.min(max,n))},onBlur:()=>st(null)}),${C}("span",null,value===1?"serving":"servings")),` +
    `${C}("button",{type:"button",onClick:()=>set(value+1),disabled:value>=max,"aria-label":"More servings"},"+"))}` +
    'function NtRecipeShopping({recipe,servings}){');

  // ---- tell the Recipes screen when something lands in "Made for you"
  p.span('await te("ai-recipes",JSON.stringify([r,', 'return{...x,_aiId:id}}',
    'await te("ai-recipes",JSON.stringify([r,...L.filter(q=>q.id!==id)].slice(0,300)));try{window.dispatchEvent(new CustomEvent("nt-ai-saved",{detail:src}))}catch{}return{...x,_aiId:id}}');

  // ---- Recipes (na): new state + listener
  p.one('[aiDel,setAiDel]=p(null);',
    '[aiDel,setAiDel]=p(null),[aiNew,setAiNew]=p(!1),[cx,setCx]=p([]),[rwB,setRwB]=p(!1),[rwE,setRwE]=p(""),[rwFrom,setRwFrom]=p(null),' +
    '[famN,setFamN]=p(()=>{try{return Math.min(20,Math.max(1,parseInt(localStorage.getItem("nt-family-n"))||4))}catch{return 4}});' +
    'ye(()=>{const f=()=>{setAiNew(!0);ntAiList().then(setAiL)};window.addEventListener("nt-ai-saved",f);return()=>window.removeEventListener("nt-ai-saved",f)},[]);');
  p.one('function Fe(k){m(k),r(""),f(a?4:1),V("")}', 'function Fe(k){m(k),r(""),f(a?famN:1),V(""),setCx([]),setRwE(""),setRwFrom(null)}');

  // ---- FR-3: tabs, "Made for you" + "Makeover" as one tinted pair
  p.span('const Oe=React.createElement("div",{className:"rd-tabs rd-rec-tabs",role:"tablist"},', 'U)));',
    `const tb=([k,U])=>${C}("button",{key:k,type:"button",role:"tab","aria-selected":n===k,className:n===k?"on":"",onClick:()=>{o(k),m(null),k==="ai"&&(setAiNew(!1),ntAiList().then(setAiL))}},U,k==="ai"&&aiNew&&n!=="ai"&&${C}("span",{className:"rd-rec-dot",role:"status","aria-label":"New recipe saved"})),` +
    `Oe=${C}("div",{className:"rd-tabs rd-rec-tabs",role:"tablist"},[["library","Discover"],["saved","Saved"+(v.length?" ("+v.length+")":"")]].map(tb),${C}("div",{className:"rd-rec-duo"+(aiNew&&n!=="ai"?" new":""),role:"presentation"},[["ai","Made for you"],["makeover","Makeover"]].map(tb)));`);
  p.one('if(n==="makeover")return React.createElement("div",null,Oe,React.createElement(so,null));',
    `if(n==="makeover")return ${C}("div",null,Oe,${C}("p",{className:"rd-rec-duo-hint"},"Every makeover you save goes to ",${C}("button",{type:"button",className:"rd-link",onClick:()=>{o("ai"),setAiNew(!1),ntAiList().then(setAiL)}},"Made for you"),"."),${C}(so,null));`);
  p.one('"No AI recipes yet"', '"Nothing made for you yet"');

  // ---- FR-4: family servings (any number 1-20)
  p.one('"Serves 4"),React.createElement("i",{className:"rd-rec-sw"+(a?" on":""),"aria-hidden":"true"})),',
    `"Serves "+famN),${C}("i",{className:"rd-rec-sw"+(a?" on":""),"aria-hidden":"true"})),a&&${C}(NtServ,{value:famN,presets:[2,4,6],label:"Family servings",onChange:v=>{setFamN(v);try{localStorage.setItem("nt-family-n",String(v))}catch{}}}),`);
  // recipe detail stepper: max 6 -> 20, number typeable
  p.span('React.createElement("div",{style:{display:"flex",alignItems:"center",gap:6}},React.createElement("button",{onClick:()=>f(Math.max(1,c-1)),"aria-label":"Fewer servings"', '"+"))',
    `${C}(NtStep,{value:c,onChange:f})`);
  // Shop > Week servings
  p.span('React.createElement("div",{style:{display:"flex",gap:6}},[1,2,4].map(D=>', 'sans-serif"}},D)))',
    `${C}(NtServ,{value:z,onChange:F,presets:[1,2,4],label:"Servings"})`);

  // ---- FR-5: cross out ingredients -> AI rewrite (Premium; free gets the paywall from the server's 402)
  p.one('if(l){const k=l,U=k.ai||Kt(k,O)',
    'window.__ntRecSel=l;async function ntRw(r0){if(rwB)return;const gone=cx.map(i=>r0.ing[i]).filter(Boolean);if(!gone.length)return;setRwB(!0);setRwE("");try{' +
    'const L=await Re(`[DropASize:rewrite]\\nYou are a nutrition coach in ${Ye}. Rewrite this recipe (1 serving) WITHOUT these ingredients, she doesn\'t have them: ${JSON.stringify(gone)}.\\nRecipe: ${JSON.stringify({n:r0.n,meal:r0.meal,mins:r0.mins,k:r0.k,p:r0.p,c:r0.c,f:r0.f,ing:r0.ing,steps:r0.steps})}\\nSwap in common store-cupboard alternatives or leave them out, keep it tasty and weight-loss friendly, update the method to match and RECALCULATE the nutrition honestly per serving.${Ee(O)}\\nRespond ONLY with valid JSON, no markdown: {"n":"dish name","mins":number,"k":number,"p":number,"c":number,"f":number,"ing":["150g ..."],"steps":["..."],"note":"one short line on what changed"}`,0,1500);' +
    'if(!L||!Array.isArray(L.ing)||!Array.isArray(L.steps)||!L.ing.length)throw new Error("Couldn\'t read the rewritten recipe \\u2014 try again");' +
    'const nm=x=>Math.round(Number(x)||0),nr={...r0,id:"ai-"+Date.now().toString(36),n:String(L.n||r0.n),mins:nm(L.mins)||r0.mins,k:nm(L.k),p:nm(L.p),c:nm(L.c),f:nm(L.f),ing:L.ing.map(String),steps:L.steps.map(String),note:L.note?String(L.note):"",without:gone,rewrittenFrom:r0.id,cuisine:r0.cuisine||"Rewritten",ai:!0};delete nr._aiId;delete nr.community;' +
    'const sv=await ntSaveAi(nr,"Rewritten");window.__ntRecSel===r0&&(setRwFrom(rwFrom||r0),setCx([]),m(sv),window.scrollTo(0,0))}catch(x){window.__ntRecSel===r0&&setRwE(x.message||"Couldn\'t rewrite it \\u2014 try again")}setRwB(!1)}' +
    'if(l){const k=l,U=k.ai||Kt(k,O)');
  p.span('k.ing.map((Se,Ae)=>React.createElement("div",{key:Ae,style:{display:"flex",gap:10,padding:"7px 0"', 'Vi(Se,c)))),',
    `k.rewrittenFrom&&rwFrom&&${C}("div",{className:"rd-rw-note",role:"status"},${C}("b",null,"Rewritten without ",(k.without||[]).join(", ")),k.note&&${C}("span",null,k.note),${C}("button",{type:"button",className:"rd-link",onClick:()=>{m(rwFrom),setRwFrom(null),setCx([])}},"Back to the original")),` +
    `${C}("div",{className:"rd-ing-hint"},cx.length?cx.length+" crossed out. Tap again to put back.":"Missing something? Tap it to cross it out."),` +
    `k.ing.map((Se,Ae)=>{const x=cx.includes(Ae),tx=Vi(Se,c);return ${C}("button",{key:Ae,type:"button",className:"rd-ing"+(x?" x":""),"aria-pressed":x,"aria-label":(x?"Put back ":"I don't have ")+tx,onClick:()=>setCx(x?cx.filter(i=>i!==Ae):[...cx,Ae])},${C}("i",{"aria-hidden":"true"}),${C}("span",null,tx))}),` +
    `cx.length>0&&${C}("div",{className:"rd-rw-bar"},${C}("button",{type:"button",className:"rd-btn",disabled:rwB,"aria-busy":rwB,onClick:()=>ntRw(k)},rwB?"Rewriting the recipe\\u2026":"Rewrite without "+(cx.length===1?"it":"these "+cx.length)),${C}("div",{className:"rd-rw-sub"},"Premium \\xB7 swaps the ingredients, steps and macros"),rwE&&${C}("div",{className:"rd-rw-err",role:"alert"},rwE))),`);

  // ---- FR-13: diet + allergies hide conflicting recipes everywhere (keyword backstop on name/ingredients; existing flag/d checks stay).
  // Allergies come from profile.allergies (or .intolerances), array or comma text, when the profile has them.
  const DIET = String.raw`/*ntDiet{*/function ntDietOk(r,t){t=String(t||"").toLowerCase();if(window.__ntAllergy===void 0){let a="";try{const j=JSON.parse(localStorage.getItem("nt:profile")||"{}")||{},x=j.allergies!=null?j.allergies:j.intolerances;a=Array.isArray(x)?x.join(", "):String(x||"")}catch{}window.__ntAllergy=a}if(!t.trim()||t.trim()==="no restrictions")return!0;const w=(String(r&&r.n||"")+" | "+(r&&r.ing||[]).map(x=>Array.isArray(x)?x[0]:x).join(" | ")).toLowerCase(),s=w.replace(/\b(coconut|almond|oat|soy|soya|rice|cashew|vegan|dairy-free|plant)[ -](milk|yoghurt|yogurt|cream|cheese|butter)/g," ").replace(/\b(peanut|almond|cashew|nut|cocoa|shea)[ -]?butter|butter ?beans?|butternut|cream crackers?|cream of tartar|eggplant|(wine|cider|rice) vinegar|gluten-free [a-z]+|rice noodles?|(rice|gram|corn|coconut|almond|chickpea|buckwheat) ?flour|cornflour|nutmeg|coconut/g," "),M=/\b(chicken|beef|pork|lamb|mutton|turkey|bacon|ham|gammon|sausages?|chorizo|salami|pepperoni|prosciutto|pancetta|duck|venison|steak|veal|meatballs?|lard|gelatine|gelatin|suet|meat stock|bone broth)\b/,F=/\b(fish|salmon|tuna|cod|haddock|mackerel|sardines?|anchov\w*|prawns?|shrimps?|crab|lobster|mussels?|squid|scallops?|oysters?|clams?|seafood|fish sauce|oyster sauce|worcestershire)\b/,P=/\b(pork|bacon|ham|gammon|chorizo|salami|pepperoni|prosciutto|pancetta|lard|gelatine|gelatin)\b/,A=/\b(wine|beer|ale|lager|rum|brandy|vodka|gin|whisky|whiskey|sherry|mirin|sake|liqueur|cider|alcohol)\b/,D=/\b(milk|buttermilk|cheese|cheddar|parmesan|mozzarella|feta|halloumi|paneer|yoghurt|yogurt|skyr|quark|butter|cream|creme fraiche|ghee|whey|kefir|ricotta|mascarpone|custard|casein)\b/,E=/\b(eggs?|egg whites?|egg yolks?|mayonnaise|mayo|meringue)\b/,S=/\b(prawns?|shrimps?|crab|lobster|mussels?|scallops?|oysters?|clams?|squid|shellfish)\b/,G=/\b(wheat|flour|bread|pasta|spaghetti|couscous|bulgur|barley|rye|noodles?|wraps?|tortillas?|pitta|pita|naan|roti|chapati|soy sauce|seitan|breadcrumbs|panko|crackers?)\b/,N=/\b(peanuts?|almonds?|cashews?|walnuts?|pecans?|pistachios?|hazelnuts?|macadamias?|brazil nuts?|pine nuts?|nuts|nut butter|praline|marzipan)\b/,Y=/\b(soy|soya|soybeans?|tofu|tempeh|edamame|miso|tamari|teriyaki|hoisin)\b/,Z=/\b(sesame|tahini|hummus|houmous|furikake)\b/,x=[],has=k=>t.includes(k);if(has("vegan"))x.push(M,F,D,E,/\bhoney\b/);else if(has("vegetarian")||has("jain")||has("swaminarayan"))x.push(M,F);else if(has("pescatarian"))x.push(M);if(has("egg")||has("jain"))x.push(E);if(has("halal"))x.push(P,A);if(has("kosher"))x.push(P,S);if(has("dairy")||has("lactose")||has("milk"))x.push(D);if(has("gluten")||has("coeliac")||has("celiac"))x.push(G);if(/\bnut|peanut/.test(t))x.push(N);if(has("shellfish"))x.push(S);if(/\bfish\b/.test(t))x.push(F);if(has("soy"))x.push(Y);if(has("sesame"))x.push(Z);return!x.some(q=>q.test(q===N||q===Y||q===Z?w:s))}window.ntDietOk=ntDietOk;/*}ntDiet*/`;
  p.one('function cmFits(t,n){', DIET + 'function cmFits(t,n){if(!ntDietOk(t,(n||"")+" "+(window.__ntAllergy||"")))return!1;');
  p.one('function Kt(t,n){', 'function Kt(t,n){if(window.ntDietOk&&!window.ntDietOk(t,(n||"")+" "+(window.__ntAllergy||"")))return!1;');
  p.one('!ve&&(I?React.createElement("button",{type:"button",onClick:()=>Fe(I),className:"rd-rec-pick"}',
    `!ve&&E.length===0&&${C}("div",{className:"rd-card rd-rec-empty",role:"status"},${C}("div",{style:{fontSize:15,fontWeight:700}},"No recipes fit your diet yet"),${C}("div",{style:{fontSize:13,color:e.mut,margin:"4px 0 0",lineHeight:1.45}},"We hide anything that clashes with ",O,window.__ntAllergy?" or your allergies":"",". Make one from your fridge below and it will follow your rules.")),!ve&&(I?React.createElement("button",{type:"button",onClick:()=>Fe(I),className:"rd-rec-pick"}`);

  p.css(`#root .rd-rec-tabs{gap:14px;align-items:stretch}
#root .rd-rec-tabs button{font-size:14px}
#root .rd-rec-duo{display:flex;gap:12px;flex:none;padding:0 10px;margin-bottom:-1px;border-radius:12px 12px 0 0;background:#EEF8E3;box-shadow:inset 0 0 0 1.5px #CBE7AE;transition:background .4s}
#root .rd-rec-duo button{position:relative}
#root .rd-rec-duo.new{background:#E0F3C9}
#root .rd-rec-dot{position:absolute;top:8px;right:-9px;width:8px;height:8px;border-radius:50%;background:#5DBC01;box-shadow:0 0 0 2px #EEF8E3;animation:rdPulse 1.4s ease-out 3}
@keyframes rdPulse{0%{transform:scale(1)}40%{transform:scale(1.6)}100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){#root .rd-rec-dot{animation:none}}
#root .rd-rec-duo-hint{margin:-6px 0 14px;padding:10px 14px;border-radius:14px;background:#EEF8E3;box-shadow:inset 0 0 0 1.5px #CBE7AE;font-size:13px;color:#0E351D}
#root .rd-rec-duo-hint .rd-link{padding:0;font-size:13px;min-height:0;text-decoration:underline}
#root .rd-srv{display:flex;gap:6px}
#root .rd-srv>button,#root .rd-srv-in{flex:1;min-width:0;min-height:44px;border-radius:12px;border:1.5px solid #E6EAE3;background:#fff;font:700 14px 'Plus Jakarta Sans',system-ui,sans-serif;color:#66706A;cursor:pointer;padding:0}
#root .rd-srv>button.on{border-color:#2F7308;background:#EEF8E3;color:#2F7308}
#root .rd-srv-c:not(.on){font-size:18px}
#root .rd-srv-in{border-color:#2F7308;color:#0E351D;text-align:center;outline:0;-moz-appearance:textfield;font-size:16px}
#root .rd-srv-in::-webkit-inner-spin-button,#root .rd-step input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
#root .rd-rec-fam+.rd-srv{margin:2px 0 6px}
#root .rd-step{display:flex;align-items:center;background:#F3F6F1;border-radius:999px;height:44px}
#root .rd-step>button{width:44px;height:44px;border:0;background:none;border-radius:50%;font:700 18px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D;cursor:pointer;padding:0}
#root .rd-step>button:disabled{opacity:.3;cursor:default}
#root .rd-step-v{display:flex;align-items:baseline;gap:4px;font-size:13px;font-weight:700;color:#0E351D}
#root .rd-step-v input{width:2.2ch;border:0;background:none;font:800 16px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D;text-align:right;padding:0;-moz-appearance:textfield;font-variant-numeric:tabular-nums}
#root .rd-step-v input:focus{outline:2px solid #5DBC01;outline-offset:2px;border-radius:4px}
#root .rd-ing-hint{font-size:12.5px;color:#66706A;margin:-2px 0 4px}
#root .rd-ing{display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:8px 0;border:0;border-bottom:1px solid #E6EAE3;background:none;text-align:left;font:500 14px/1.4 'Plus Jakarta Sans',system-ui,sans-serif;color:#0F2418;cursor:pointer}
#root .rd-ing:last-of-type{border-bottom:0}
#root .rd-ing i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #CBD3C9;position:relative}
#root .rd-ing.x i{background:#0E351D;box-shadow:none}
#root .rd-ing.x i::before,#root .rd-ing.x i::after{content:"";position:absolute;left:5px;top:9.25px;width:10px;height:1.5px;background:#fff;transform:rotate(45deg)}
#root .rd-ing.x i::after{transform:rotate(-45deg)}
#root .rd-ing.x span{text-decoration:line-through;color:#8A938C}
#root .rd-rw-bar{margin-top:12px}
#root .rd-rw-sub{font-size:12px;color:#66706A;text-align:center;margin-top:6px}
#root .rd-rw-err{font-size:13px;color:#B3261E;text-align:center;margin-top:8px}
#root .rd-rw-note{display:grid;gap:4px;padding:12px 14px;border-radius:14px;background:#EEF8E3;margin:0 0 10px;font-size:13px;color:#0E351D}
#root .rd-rw-note .rd-link{justify-self:start;padding:4px 0;min-height:32px}`);
};
