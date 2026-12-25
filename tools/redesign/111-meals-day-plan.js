// Spec 009 part B: Meals tab = today's 4-meal plan (Breakfast, Lunch, Dinner, Snack) that adds up to the daily target.
// Recipes first (profile diet, cuisines, filters, saved picks); an empty slot offers "Ask AI for one".
// MFP-style calorie bar stays on top; Centr-style photo rows with a swap icon (3-pick sheet, like BitePal);
// swipe a row left = instant swap + Undo. "Compare all prices" prices the whole day (Premium, server-gated).
// Spec 010: no More/Fewer toggle. "Cook with what I have" makes an AI recipe from what's at home for a chosen meal and
// puts it in today's plan in place of the suggestion. Ticks come from Today's food log, so they can be undone on Meals
// and deleting the food on Today un-ticks it here.
module.exports = (p) => {
  // a row that follows the finger; past 70px left it slides out and fn() runs (swap / remove, with Undo)
  p.one('function NtCheapMeals(props){', String.raw`function ntSwipe(fn){var end=function(t){t.style.transition="transform .2s,opacity .2s";t.style.transform="";t.style.opacity=""};return{onTouchStart:function(e){var t=e.currentTarget;t.__x=e.touches[0].clientX;t.__y=e.touches[0].clientY;t.__d=0;t.style.transition="none"},
 onTouchMove:function(e){var t=e.currentTarget,dx=e.touches[0].clientX-t.__x,dy=e.touches[0].clientY-t.__y;if(t.__d===0)t.__d=Math.abs(dx)>Math.abs(dy)+4?1:Math.abs(dy)>6?-1:0;if(t.__d===1){t.style.transform="translateX("+Math.min(0,dx)+"px)";t.style.opacity=String(Math.max(.3,1+Math.min(0,dx)/300))}},
 onTouchEnd:function(e){var t=e.currentTarget,dx=e.changedTouches[0].clientX-(t.__x||0),dy=Math.abs(e.changedTouches[0].clientY-(t.__y||0));if((t.__d===1||t.__d===0&&dy<30)&&dx<-70){t.style.transition="transform .18s,opacity .18s";t.style.transform="translateX(-110%)";t.style.opacity="0";setTimeout(function(){t.style.transition="none";t.style.transform="";t.style.opacity="";fn()},170)}else end(t)}}}
function NtCheapMeals(props){`);
  p.one('const[cook,setCook]=cmState(null);',
    'const[cook,setCook]=cmState(null);const[cmOwn,setCmOwn]=cmState({}),[cmCk,setCmCk]=cmState(null),[cmUndo,setCmUndo]=cmState(null),[cmPick,setCmPick]=cmState(null),[cmAll,setCmAll]=cmState(!1),[cmAi,setCmAi]=cmState("");');

  p.one('S(B.picks||{}),u(B.logged||{});','S(B.picks||{}),u(B.logged||{}),setCmOwn(B.own||{});');
  p.one('const ce=React.createElement,ic=(d,sz)=>',String.raw`const cmLN=n=>n+" (Coach's meals)",cmSlotOf=w=>w==="Snack"?"Snacks":w,cmLogHit=(x,n,w)=>x&&(x.name===cmLN(n)||x.name===n+" (My recipe)")&&(!w||!x.slot||x.slot===cmSlotOf(w)),cmIsLog=(n,w)=>(ntLog(H)||[]).some(x=>cmLogHit(x,n,w));
async function cmUnlog(w,n){const L=(ntLog(H)||[]).slice(),i=L.findIndex(x=>cmLogHit(x,n,w));if(i>=0){L.splice(i,1);await te("food-log-"+H,JSON.stringify(L))}const ne={...h,[w]:!1};u(ne);await W({logged:ne});try{window.dispatchEvent(new Event("nt-food-logged"))}catch{}}
const ce=React.createElement,ic=(d,sz)=>`);
  p.one('done=!!(B&&h[B])','done=!!(B&&cmIsLog(w.n,B))');
  p.one('disabled:done,"aria-label":done?"Logged":"Ate this",onClick:ate}','"aria-label":done?"Undo, not eaten":"Ate this",onClick:done?()=>cmUnlog(B,w.n):ate}');
  p.one('done?ce("button",{className:cls,disabled:!0},"\\u2713 Logged")','done?ce("button",{className:cls+" soft",onClick:()=>cmUnlog(B,w.n)},"\\u2713 Eaten \\xB7 Undo")');

  p.one('dl=/^(none|no restrictions)$/i.test(j)?"Any":j,', String.raw`dayP=cmSplit.map(([q,sh])=>{const ow=cmOwn[q];if(ow&&ow.n)return{q,sh,own:ow,z:{k:+ow.k||0,p:+ow.p||0}};const r=cf(q)[0];return{q,sh,r,z:r?pe(r,sh):null}}),nm=x=>x.own?x.own.n:x.r?x.r.n:"",has=x=>!!(x.own||x.r),
cmJ=r=>typeof r=="string"?JSON.parse(r.replace(/^[^{]*/,"").replace(/[^}]*$/,"")):r,dayK=Math.round(dayP.reduce((a,x)=>a+(x.z?x.z.k:0),0)),dayPr=Math.round(dayP.reduce((a,x)=>a+(x.z?x.z.p:0),0)),
setPick=async(q,id,undo)=>{const ye={...y,[q]:id};S(ye);u({...h,[q]:!1});await W({picks:ye,logged:{...h,[q]:!1}});undo||setCmUndo(null)},
swap=async q=>{const R=cf(q);if(R.length<2)return;await setPick(q,R[1].id,!0);setCmUndo({q,id:R[0].id,n:R[1].n});clearTimeout(window.__dpT);window.__dpT=setTimeout(()=>setCmUndo(null),5e3)},
makeOwn=async(q,have)=>{if(cmAi)return;setCmAi(q);try{const sh=(cmSplit.find(s=>s[0]===q)||[0,.25])[1],kc=Math.round($*sh),cu=d.length?d.join(" or "):"any",al=[].concat(o.allergies||o.allergens||[]).join(", ")||"none",
 r=cmJ(await Re("You are a nutrition coach. Write ONE "+q.toLowerCase()+" recipe for one person, about "+kc+" kcal."+(have?" Use mainly what the client has at home: "+have+". You may add basics like oil, salt, spices and water.":"")+" Cuisine they like: "+cu+"."+Ee(j)+(al!=="none"?" Must not contain: "+al+".":"")+' Use simple everyday words. Return JSON only: {"n":"short name","k":kcal,"p":protein_g,"c":carbs_g,"f":fat_g,"ing":[["ingredient",grams]],"steps":["short step"]}',0,1000));
 if(!r||!r.n)throw Error("no recipe");const ow={n:String(r.n).slice(0,80),k:Math.round(+r.k||kc),p:Math.round(+r.p||0),c:Math.round(+r.c||0),f:Math.round(+r.f||0),ing:(r.ing||[]).filter(Array.isArray).map(([T,Q])=>[String(T),+Q||0]),steps:(r.steps||[]).map(String)},no={...cmOwn,[q]:ow};
 if(window.ntDietOk&&!ntDietOk({n:ow.n,ing:ow.ing},String(j||"")+" "+ntAllergyNow()))throw Error("diet");
 setCmOwn(no);await W({own:no});setCmCk(null);window.ntToast&&window.ntToast("Your "+q.toLowerCase()+" is in today's plan")}catch(e){alert(e&&e.message==="diet"?"That recipe didn't fit your diet or allergies. Try again.":"Couldn't make a recipe right now. Try again.")}setCmAi("")},
dropOwn=async q=>{const no={...cmOwn};delete no[q];setCmOwn(no);await W({own:no})},
openOwn=(q,ow)=>ntOpenFood({n:ow.n,k:ow.k,p:ow.p,c:ow.c,f:ow.f,ing:ow.ing,steps:ow.steps,slot:q,src:"My recipe"}),
ownRow=x=>{const ow=x.own,lg=cmIsLog(ow.n,x.q);return ce("div",Object.assign({key:x.q,className:"rd-dp-row"},ntSwipe(()=>{dropOwn(x.q);setCmUndo({q:x.q,own:ow,msg:"Your recipe removed"});clearTimeout(window.__dpT);window.__dpT=setTimeout(()=>setCmUndo(null),5e3)})),ce("div",{className:"rd-card rd-cm-row"},ce("button",{className:"rd-cm-rb",onClick:()=>openOwn(x.q,ow)},ce("div",{className:"rd-photo rd-cm-rp rd-dp-ownp","aria-hidden":!0},"\u{1F373}"),ce("div",{className:"rd-cm-rt"},ce("div",{className:"rd-cm-kick"},x.q,ce("span",null," \xB7 Your recipe")),ce("div",{className:"rd-cm-mt"},ow.n),ce("div",{className:"rd-cm-meta"},ce("b",null,ow.k)," kcal \xB7 ",ce("b",null,ow.p,"g")," protein"))),
 ce("button",{className:"rd-add rd-cm-tick"+(lg?" done":""),"aria-label":lg?"Undo, not eaten":"Ate this",onClick:()=>lg?cmUnlog(x.q,ow.n):U(x.q,{n:ow.n},{k:ow.k,p:ow.p,c:ow.c,fat:ow.f})},ic(IC.chk,18))),
 ce("button",{type:"button",className:"rd-dp-sw","aria-label":"Remove my recipe, use the suggestion",onClick:()=>dropOwn(x.q)},ic(IC.x,18)))},
listFoods=()=>dayP.filter(has).map(x=>x.own?{n:x.own.n,ing:x.own.ing||[]}:{n:x.r.n,ing:x.r.ing.map(([T,Q])=>[T,Q*x.z.f])}),
dayIng=()=>{const m={};listFoods().forEach(x=>x.ing.forEach(([T,Q])=>{m[T]=(m[T]||0)+(+Q||0)}));return Object.entries(m)},
planEl=ce("section",{className:"rd-dp","aria-label":"Today's plan"},ce("div",{className:"rd-dp-h"},ce("h2",null,"Today's plan"),ce("span",null,dayK.toLocaleString()," of ",$.toLocaleString()," kcal \xB7 ",dayPr,"g protein")),
 dayP.map(x=>x.own?ownRow(x):x.r?ce("div",Object.assign({key:x.q,className:"rd-dp-row"},ntSwipe(()=>swap(x.q))),ce(we,{r:x.r,share:x.sh,slot:x.q,v:"row"}),cf(x.q).length>1&&ce("button",{type:"button",className:"rd-dp-sw","aria-label":"Swap "+x.q.toLowerCase(),onClick:()=>setCmPick(x.q)},ic(IC.swap,18)))
  :ce("div",{key:x.q,className:"rd-card rd-dp-gap"},ce("div",{className:"rd-cm-kick"},x.q),ce("p",null,"No ",x.q.toLowerCase()," recipe fits your filters."),ce("div",{className:"rd-dp-ga"},ce("button",{type:"button",className:"rd-btn soft",disabled:!!cmAi,onClick:()=>makeOwn(x.q,"")},cmAi===x.q?"Making one…":"Ask AI for one"),ntRfOn(cmRf)&&ce("button",{type:"button",className:"rd-link",onClick:()=>setCmRf(NT_RF0)},"Clear filters")))),
 ce("p",{className:"rd-dp-tip"},"Swipe a meal left to change it. You can undo."),
 ce("div",{className:"rd-dp-cta"},ce("button",{type:"button",className:"rd-btn",disabled:!dayP.some(has),onClick:()=>setCmAll(!0)},"Compare all prices")),
 cmUndo&&ce("div",{className:"rd-dp-toast",role:"status"},ce("span",null,cmUndo.msg||"Swapped to ",cmUndo.n&&ce("b",null,cmUndo.n)),ce("button",{type:"button",onClick:async()=>{if(cmUndo.own){const no={...cmOwn,[cmUndo.q]:cmUndo.own};setCmOwn(no);setCmUndo(null);await W({own:no})}else setPick(cmUndo.q,cmUndo.id)}},"Undo")),
 cmPick&&ce(React.Fragment,null,ce("div",{className:"rd-scrim",onClick:()=>setCmPick(null)}),ce("div",{className:"rd-sheet rd-dp-pick",role:"dialog","aria-modal":!0,"aria-label":"Swap "+cmPick},
  ce("div",{className:"rd-dp-ph"},ce("h2",null,"Swap ",cmPick.toLowerCase()),ce("button",{className:"rd-add","aria-label":"Close",onClick:()=>setCmPick(null)},ic(IC.x))),
  ce("p",{className:"rd-mut rd-sm"},"Same calories, sized to your plan."),
  cf(cmPick).slice(1,4).map(r=>{const z=pe(r,(cmSplit.find(s=>s[0]===cmPick)||[0,.25])[1]);return ce("button",{key:r.id,type:"button",className:"rd-dp-opt",onClick:()=>{setPick(cmPick,r.id);setCmPick(null)}},ce("div",{className:"rd-photo rd-dp-op","data-photo":r.id,"data-img":r.id,style:typeof ntImgS=="function"?ntImgS(r.id):null,"aria-hidden":!0},emo(cmPick)),ce("span",null,ce("b",null,r.n),ce("small",null,Math.round(z.k)," kcal \xB7 ",Math.round(z.p),"g protein")))}),
  ce("button",{type:"button",className:"rd-link",onClick:()=>{const q=cmPick;setCmPick(null);ntBrowseRecipes(q,$*((cmSplit.find(s=>s[0]===q)||[0,.25])[1]),Object.assign({},cmRf,{kc:null}))}},"See all recipes that fit"))),
 cmAll&&ce(NtMealCompare,{title:"Today's meals",sub:dayP.filter(has).map(nm).join(" \xB7 "),per:"for all "+dayP.filter(has).length+" meals, shopping at ",food:{n:"Today's meals ("+dayP.filter(has).map(nm).join(", ")+")",src:"Coach's meals"},ing:ntFoodIng({ing:dayIng()}),onClose:()=>setCmAll(!1)})),
cookEl=ce("div",{className:"rd-dp-cook"},ce("button",{type:"button",className:"rd-dp-ckb",onClick:()=>setCmCk({t:"",q:ntSlotNow()})},ce("span",{className:"rd-dp-cki","aria-hidden":!0},"\u{1F373}"),ce("span",null,ce("b",null,"Cook with what I have"),ce("small",null,"Tell us what's in your kitchen, we'll make a recipe."))),
 ce(NtListBtn,{title:"Today's meals",label:"Make today's shopping list",foods:listFoods()}),
 cmCk&&ce(React.Fragment,null,ce("div",{className:"rd-scrim",onClick:()=>cmAi||setCmCk(null)}),ce("div",{className:"rd-sheet rd-dp-ck",role:"dialog","aria-modal":!0,"aria-label":"Cook with what I have"},
  ce("div",{className:"rd-dp-ph"},ce("h2",null,"Cook with what I have"),ce("button",{className:"rd-add","aria-label":"Close",onClick:()=>setCmCk(null)},ic(IC.x))),
  ce("label",{className:"rd-dp-lb",htmlFor:"dp-have"},"What do you have at home?"),
  ce("textarea",{id:"dp-have",className:"rd-dp-ta",rows:3,value:cmCk.t,placeholder:"e.g. eggs, spinach, rice, chicken, yoghurt",onChange:ev=>setCmCk({...cmCk,t:ev.target.value})}),
  ce("div",{className:"rd-dp-lb"},"Which meal is it for?"),
  ce("div",{className:"rd-dp-qs"},cmSplit.map(([q])=>ce("button",{key:q,type:"button",className:"rd-dp-chip"+(cmCk.q===q?" on":""),"aria-pressed":cmCk.q===q,onClick:()=>setCmCk({...cmCk,q})},q))),
  ce("p",{className:"rd-mut rd-sm"},"About ",Math.round($*((cmSplit.find(s=>s[0]===cmCk.q)||[0,.25])[1])).toLocaleString()," kcal. It takes the place of today's ",cmCk.q.toLowerCase(),"."),
  ce("button",{type:"button",className:"rd-btn",disabled:!cmCk.t.trim()||!!cmAi,onClick:()=>makeOwn(cmCk.q,cmCk.t.trim())},cmAi?"Making your recipe\u2026":"Make my recipe")))),
dl=/^(none|no restrictions)$/i.test(j)?"Any":j,`);

  // More options browses one meal type sized to the plan's share, so its calories match the plan above
  p.one('car=cf(sl),shSel=(plan.b[sl]||0)/$,','car=cf(sl),shSel=(cmSplit.find(q=>q[0]===sl)||[0,.25])[1],');
  p.one('pPlan=plan.slots.reduce((q,z)=>{const r=cf(z)[0];return q+(r?pe(r,(plan.b[z]||0)/$).p:0)},0)','pPlan=cmSplit.reduce((q,[z,sh])=>{const r=cf(z)[0];return q+(r?pe(r,sh).p:0)},0)');
  p.one('ce("span",null,Math.round(plan.b[sl]||0).toLocaleString()," kcal','ce("span",null,Math.round($*shSel).toLocaleString()," kcal');
  p.one('t==="day"&&ce(React.Fragment,null,Le,slotsEl,We,carEl,restEl,ce(NtMakeOwn,null),',
    't==="day"&&ce(React.Fragment,null,Le,We,planEl,cookEl,');

  // whole-day compare reuses the single-meal sheet with a short title
  p.one('h("h2",null,String(f.n||"Food")),h("p",null,ing.length?"Price for one serving at each shop":f.serv||f.src||"Price at each shop")',
    'h("h2",null,props.title||String(f.n||"Food")),h("p",null,props.sub||(ing.length?"Price for one serving at each shop":f.serv||f.src||"Price at each shop"))');
  p.one('(ing.length?"per serving, shopping at ":"at ")+best.shop','(props.per||(ing.length?"per serving, shopping at ":"at "))+best.shop');
  p.one('h3",{className:"pc-h"},ing.length?"One serving, cheapest first"','h3",{className:"pc-h"},props.title?"Whole day, cheapest first":ing.length?"One serving, cheapest first"');
  p.css(String.raw`#root .rd-cm-sum .rd-cm-plan,#root .rd-cm-sum .rd-cm-plan+.rd-cm-cap{display:none}
#root .rd-dp{margin:14px 0 4px}
#root .rd-dp-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 2px 10px}#root .rd-dp-h h2{margin:0;font-size:20px;color:#0E351D}#root .rd-dp-h span{font-size:13px;color:#5b6b60;text-align:right}
#root .rd-dp-row{position:relative;margin-bottom:10px;touch-action:pan-y}#root .rd-dp-row .rd-cm-row{padding-right:58px;margin:0}
#root .rd-dp-sw{position:absolute;right:10px;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;border:0;background:#EEF6E6;color:#2E7D0A;display:grid;place-items:center;cursor:pointer}
#root .rd-dp-gap{padding:14px 16px;margin-bottom:10px}#root .rd-dp-gap p{margin:4px 0 10px;color:#0E351D}#root .rd-dp-ga{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
#root .rd-dp-tip{margin:2px 2px 12px;font-size:13px;color:#5b6b60}
#root .rd-dp-cta{display:grid;grid-template-columns:1fr;gap:10px}#root .rd-dp-cta>*{width:100%;min-height:48px}#root .rd-dp-cta .rd-btn{width:100%}
#root .rd-dp-toast{position:fixed;left:16px;right:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);z-index:1500;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-radius:14px;background:#0E351D;color:#fff;font-size:14px}
#root .rd-dp-toast button{border:0;background:none;color:#9BE15D;font:inherit;font-weight:800;min-height:44px;padding:0 6px;cursor:pointer}
#root .rd-dp-ph{display:flex;align-items:center;justify-content:space-between}#root .rd-dp-ph h2{margin:0;font-size:20px;color:#0E351D}
#root .rd-dp-opt{display:flex;align-items:center;gap:12px;width:100%;padding:10px 0;border:0;border-bottom:1px solid #e6ebe3;background:none;text-align:left;font:inherit;color:#0E351D;cursor:pointer}
#root .rd-dp-opt span{display:flex;flex-direction:column;gap:2px;min-width:0}#root .rd-dp-opt small{color:#5b6b60;font-size:13px}
#root .rd-dp-op{width:64px;height:64px;border-radius:14px;flex:none;font-size:26px}
#root .rd-dp-pick .rd-link{margin-top:12px}
#root .rd-cm>.rd-cm-list,#root .rd-cm>.rd-cm-tip{display:none}
#root .rd-dp-cook{display:flex;flex-direction:column;gap:10px;margin:14px 0 8px}
#root .rd-dp-ckb{display:flex;align-items:center;gap:14px;width:100%;padding:16px;border:0;border-radius:18px;background:#0E351D;color:#fff;text-align:left;font:inherit;cursor:pointer;min-height:72px}
#root .rd-dp-ckb b{display:block;font-size:17px}#root .rd-dp-ckb small{display:block;font-size:13px;opacity:.85;margin-top:2px}
#root .rd-dp-cki{width:44px;height:44px;border-radius:14px;background:#5DBC01;display:grid;place-items:center;font-size:22px;flex:none}
#root .rd-dp-cook .rd-btn{width:100%}
#root .rd-dp-ownp{background:#EEF6E6;display:grid;place-items:center;font-size:30px}
#root .rd-dp-ck{display:flex;flex-direction:column;gap:10px}
#root .rd-dp-lb{font-weight:700;font-size:15px;color:#0E351D;margin-top:4px}
#root .rd-dp-ta{font:inherit;font-size:16px;padding:12px;border:1px solid #d9e1d4;border-radius:14px;resize:vertical;min-height:88px;color:#0E351D;background:#fff}
#root .rd-dp-qs{display:flex;flex-wrap:wrap;gap:8px}
#root .rd-dp-chip{min-height:44px;padding:0 16px;border-radius:99px;border:1.5px solid #d9e1d4;background:#fff;color:#0E351D;font:inherit;font-weight:700;cursor:pointer}#root .rd-dp-chip.on{background:#5DBC01;border-color:#5DBC01;color:#0E351D}`);
};
