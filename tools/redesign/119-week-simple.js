// Spec 011 US2: the Week tab is now one simple flow. Pick shop, people and days (1-7), tap "Make my week": each day has
// Breakfast, Lunch, Dinner and Snack fitted to the daily target, diet and allergies (one AI call, every item checked;
// an item that fails is swapped once). Every item opens the food sheet and has Change. "Compare cheapest options"
// prices the whole week's ingredients (x people) at each shop and says how much the cheapest saves vs the chosen shop.
// The old week flow (dinner ideas -> picked list -> shopping list) is switched off, not deleted, so 116 still applies.
module.exports = (p) => {
  p.one('async function ntBuildAi(', String.raw`var NT_WK_SLOTS=[["Breakfast",.25],["Lunch",.3],["Dinner",.35],["Snack",.1]],NT_WK_DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
function ntWkDayName(made,i){var d=new Date(made||Date.now());return NT_WK_DAYS[(d.getDay()+i)%7]}
// the week's ingredients added up by name, for the people count (grams)
function ntWkIng(plan){var by={},order=[];(plan&&plan.days||[]).forEach(function(d){(d.items||[]).forEach(function(x){(x.ing||[]).forEach(function(g){if(!Array.isArray(g))return;var t=String(g[0]||"").trim(),k=t.toLowerCase();if(!t)return;if(!by[k]){by[k]={t:t,g:0};order.push(k)}by[k].g+=(+g[1]>0?+g[1]:0)*(plan.people||1)})})});
 return order.map(function(k){var x=by[k];return{t:x.t,q:x.t,qty:x.g>0?(x.g>=1e3?Math.round(x.g/100)/10+" kg":Math.round(x.g)+" g"):""}})}
function ntWkItem(x,slot){var n=x&&String(x.n||x.name||"").trim().slice(0,80);if(!n)return null;return{slot:slot,n:n,k:Math.round(+x.k||+x.kcal||0),p:Math.round(+x.p||0),c:Math.round(+x.c||0),f:Math.round(+x.f||0),
 ing:(Array.isArray(x.ing)?x.ing:[]).filter(function(g){return Array.isArray(g)&&g[0]}).slice(0,15).map(function(g){return[String(g[0]).slice(0,60),Math.round(+g[1]||0)]}),steps:(Array.isArray(x.steps)?x.steps:[]).slice(0,6).map(function(s){return String(s).slice(0,240)})}}
// an item fits when the diet/allergy check passes and it is within 25% (either way) of its slot's calories
function ntWkFits(x,target,dietTxt){return!!x&&x.k>=target*.75-20&&x.k<=target*1.25+20&&ntDietOk({n:x.n,ing:x.ing},dietTxt)}
function ntWkPrompt(o){return"[DropASize:shop]\nWEEK PLAN. You are a nutrition coach in "+Ye+". Make a meal plan for "+o.days+" days for ONE person, cooked at home from food sold at "+o.shop+". Each day has exactly 4 items in this order: "+NT_WK_SLOTS.map(function(s){return s[0]+" about "+Math.round(o.kcal*s[1])+" kcal"}).join(", ")+" (each within 10%)."+(o.protein?" Aim for at least "+o.protein+" g protein a day.":"")+" Simple, realistic "+Ye+" home cooking; no dish more than twice in the week."+Ee(o.diet)+
 '\nIngredient amounts are grams for ONE person. At most 3 short steps. Return JSON only: {"days":[{"items":[{"slot":"Breakfast","n":"dish name","k":350,"p":25,"c":40,"f":10,"ing":[["Oats",50]],"steps":["..."]}]}]}'}
function NtWeekPlan(props){var h=React.createElement,U=React.useState,_p=U(1),people=_p[0],setPeople=_p[1],_d=U(7),days=_d[0],setDays=_d[1],_w=U(null),plan=_w[0],setPlan=_w[1],_b=U(!1),busy=_b[0],setBusy=_b[1],_e=U(""),err=_e[0],setErr=_e[1],_s=U(""),swapping=_s[0],setSwapping=_s[1],_c=U(!1),cmp=_c[0],setCmp=_c[1],_t=U({kcal:0,protein:0}),tg=_t[0],setTg=_t[1];
 var dietTxt=String(props.diet||"")+" "+ntAllergyNow(),kcal=tg.kcal||props.kcal||1800;
 React.useEffect(function(){(async function(){try{var t=JSON.parse(await ee("daily-target")||"{}");setTg({kcal:Number(t.calories)||0,protein:Number(t.protein)||0})}catch(e){}try{var w=JSON.parse(await ee("wk-plan")||"null");w&&w.days&&w.days.length&&(setPlan(w),setPeople(w.people||1),setDays(w.days.length))}catch(e){}})()},[]);
 function save(w){setPlan(w);te("wk-plan",JSON.stringify(w))}
 async function swapOne(w,di,si){var x=w.days[di].items[si],target=Math.round(kcal*NT_WK_SLOTS[si][1]),names=[];w.days.forEach(function(d){d.items.forEach(function(y){y&&y.n&&names.push(y.n)})});
  var r=await Re("[DropASize:shop]\nYou are a nutrition coach in "+Ye+". Suggest ONE different "+NT_WK_SLOTS[si][0].toLowerCase()+" cooked at home from food sold at "+w.shop+", to replace \""+x.n+"\". Do not suggest any of: "+names.join("; ")+". Aim for about "+target+" kcal and never more than "+Math.round(target*1.15)+" kcal."+Ee(props.diet)+'\nIngredient amounts are grams for ONE person. Respond ONLY with valid JSON, one object: {"n":"dish name","k":350,"p":25,"c":40,"f":10,"ing":[["Oats",50]],"steps":["..."]}',0,900),
   n=ntWkItem(r&&(r.n||r.name)?r:Array.isArray(r)?r[0]:null,NT_WK_SLOTS[si][0]);
  if(!n||names.indexOf(n.n)>=0||!ntWkFits(n,target,dietTxt))throw Error("no fit");return n}
 async function make(){if(busy)return;setBusy(!0);setErr("");setCmp(!1);
  try{var r=await Re(ntWkPrompt({days:days,shop:props.shop,kcal:kcal,protein:tg.protein,diet:props.diet}),0,Math.min(8e3,800+days*4*260)),
    ds=(r&&Array.isArray(r.days)?r.days:[]).slice(0,days).map(function(d){var it=(d&&Array.isArray(d.items)?d.items:[]);return{items:NT_WK_SLOTS.map(function(s,si){return ntWkItem(it[si],s[0])})}});
   if(ds.length<days||ds.some(function(d){return d.items.some(function(x){return!x})}))throw Error("short");
   var w={shop:props.shop,people:people,made:new Date().toISOString(),days:ds},bad=[];
   ds.forEach(function(d,di){d.items.forEach(function(x,si){ntWkFits(x,Math.round(kcal*NT_WK_SLOTS[si][1]),dietTxt)||bad.push([di,si])})});
   // shortcut: bad items are re-asked once each (max 6); a still-bad one is dropped from the plan rather than shown
   for(var i=0;i<bad.length&&i<6;i++){try{w.days[bad[i][0]].items[bad[i][1]]=await swapOne(w,bad[i][0],bad[i][1])}catch(e){w.days[bad[i][0]].items[bad[i][1]]=null}}
   bad.slice(6).forEach(function(b){w.days[b[0]].items[b[1]]=null});
   w.days.forEach(function(d){d.items=d.items.map(function(x,si){return x||{slot:NT_WK_SLOTS[si][0],n:"",gap:1}})});
   save(w)}catch(e){setErr(/premium|upgrade|limit/i.test(e&&e.message||"")?e.message:"Couldn’t make your week. Check your connection and try again.")}setBusy(!1)}
 async function change(di,si){var key=di+"-"+si,base=plan;if(busy||swapping&&swapping.indexOf("err:")<0)return;setSwapping(key);
  // commit only onto the week this Change started from (a new week made meanwhile wins)
  try{var n=await swapOne(base,di,si);setPlan(function(cur){if(!cur||cur.made!==base.made)return cur;var w=Object.assign({},cur,{days:cur.days.map(function(d,i){return i!==di?d:{items:d.items.map(function(x,j){return j===si?n:x})}})});te("wk-plan",JSON.stringify(w));return w})}catch(e){setSwapping("err:"+key);setTimeout(function(){setSwapping(function(v){return v==="err:"+key?"":v})},3e3);return}setSwapping("")}
 var chips=function(n,on,set,lab){return h("button",{key:n,type:"button",className:on?"on":"","aria-pressed":on,"aria-label":lab,onClick:set},n)},
  inputs=h("div",{className:"rd-card rd-wk-in"},
   h(NtChoice,{id:"ntc-store-wk",label:"Which supermarket?",value:props.shop,options:ntShopOptions(),onChange:props.setShop}),
   h("div",{className:"rd-wk-f"},h("span",{className:"rd-wk-l"},"People"),h(NtServ,{value:people,onChange:function(v){setPeople(Math.max(1,Math.min(20,v)))},presets:[1,2,4],label:"People",max:20})),
   h("div",{className:"rd-wk-f"},h("span",{className:"rd-wk-l"},"Days"),h("div",{className:"rd-wk-days",role:"group","aria-label":"Days"},[1,2,3,4,5,6,7].map(function(n){return chips(n,days===n,function(){setDays(n)},n+(n===1?" day":" days"))}))),
   h("button",{type:"button",className:"rd-btn rd-wk-go",disabled:busy||!!swapping&&swapping.indexOf("err:")<0||!props.shop,onClick:make},busy?"Making your week…":plan?"Make a new week":"Make my week"),
   h("p",{className:"rd-wk-sub"},"Breakfast, lunch, dinner and a snack each day from ",props.shop||"your shop",", about ",Math.round(kcal).toLocaleString()," kcal a day",props.diet&&!/^(none|no restrictions)$/i.test(props.diet)?" · "+props.diet:"","."));
 return h("div",{className:"rd-wk"},inputs,
  busy&&h(NtAiTicker,{k:"plan",first:"Planning your week…"}),
  err&&h("div",{className:"pc-card pc-empty",role:"alert"},h("b",null,"Couldn’t make your week"),h("p",null,err),h("button",{type:"button",className:"pc-cta",onClick:make},"Try again")),
  !busy&&plan&&h(React.Fragment,null,
   h("p",{className:"rd-wk-sum"},plan.days.length," ",plan.days.length===1?"day":"days"," · ",plan.people," ",plan.people===1?"person":"people"," · ",plan.shop,". Tap a meal to see it, or change it."),
   plan.days.map(function(d,di){var dk=d.items.reduce(function(a,x){return a+(x.k||0)},0);return h("section",{key:di,className:"rd-wk-dayw","aria-label":ntWkDayName(plan.made,di)},
    h("div",{className:"rd-wk-dh"},h("h3",null,ntWkDayName(plan.made,di)),h("span",null,dk.toLocaleString()," kcal")),
    h("div",{className:"rd-card rd-wk-day"},d.items.map(function(x,si){var key=di+"-"+si;return h("div",{key:si,className:"rd-wk-row"},
     x.gap?h("div",{className:"rd-wk-open rd-wk-gap"},h("span",{className:"rd-wk-k"},x.slot),h("b",null,"Nothing fitted your diet here"),h("small",null,"Tap Change for another idea."))
     :h("button",{type:"button",className:"rd-wk-open",onClick:function(){ntOpenFood({n:x.n,k:x.k,p:x.p,c:x.c,f:x.f,ing:x.ing,steps:x.steps,slot:x.slot,serv:"Per person",src:"Week"})}},
      h("span",{className:"rd-wk-k"},x.slot),h("b",null,x.n),h("small",null,x.k," kcal · ",x.p,"g protein")),
     h("button",{type:"button",className:"rd-ai-swap rd-wk-sw",disabled:!!swapping&&swapping.indexOf("err:")<0,"aria-label":"Change "+(x.n||x.slot),onClick:function(){change(di,si)}},swapping===key?"Finding…":swapping==="err:"+key?"Try again":"⇄ Change"))})))}),
   h("button",{type:"button",className:"rd-btn rd-wk-cmp",onClick:function(){setCmp(!0)}},"Compare cheapest options"),
   h("p",{className:"rd-wk-sub"},"Checks what this week costs at ",plan.shop," and at the other shops.")),
  cmp&&plan&&h(NtMealCompare,{food:{n:"Your "+plan.days.length+"-day meal plan for "+plan.people+(plan.people===1?" person":" people"),whole:1,src:"Week",serv:plan.shop},ing:ntWkIng(plan),chosen:plan.shop,what:"This week",period:"this week",title:"Your week",sub:plan.days.length+(plan.days.length===1?" day":" days")+" · "+plan.people+(plan.people===1?" person":" people")+" · everything you'd buy",onClose:function(){setCmp(!1)}}))}
async function ntBuildAi(`);
  // the old Week blocks: the first one becomes the new plan, the rest are switched off
  p.one('!y&&t==="weekshop"&&!S&&!H&&React.createElement(React.Fragment,null,',
    't==="weekshop"&&React.createElement(NtWeekPlan,{diet:r,shop:o,setShop:a,kcal:f}),!1&&React.createElement(React.Fragment,null,');
  p.one('!y&&t==="weekshop"&&S&&!H&&', '!1&&');
  p.one('!y&&t==="weekshop"&&M&&', '!1&&');
  p.one('!y&&t==="weekshop"&&H&&!M&&', '!1&&');
  p.css(`#root .rd-wk-in{display:flex;flex-direction:column;gap:14px;padding:16px}
#root .rd-wk-f{display:flex;flex-direction:column;gap:6px}#root .rd-wk-l{font-size:12px;font-weight:700;color:var(--mut,#5b6b60);text-transform:uppercase;letter-spacing:.04em}
#root .rd-wk-days{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
#root .rd-wk-days button{min-height:44px;border-radius:12px;border:1.5px solid var(--line,#dfe6dc);background:#fff;color:#0E351D;font:700 15px 'Plus Jakarta Sans',system-ui,sans-serif}
#root .rd-wk-days button.on{border-color:#5DBC01;background:#EEF6E6;color:#2f6b00}
#root .rd-wk-go,#root .rd-wk-cmp{width:100%}#root .rd-wk-sub{margin:8px 2px 0;font-size:12.5px;color:var(--mut,#5b6b60);text-align:center}
#root .rd-wk-sum{margin:18px 2px 4px;font-size:13px;color:var(--mut,#5b6b60)}
#root .rd-wk-dh{display:flex;justify-content:space-between;align-items:baseline;margin:18px 4px 8px}#root .rd-wk-dh h3{margin:0;font-size:18px;color:#0E351D}#root .rd-wk-dh span{font-size:12.5px;color:var(--mut,#5b6b60);font-weight:600}
#root .rd-wk-day{padding:4px 0}#root .rd-wk-row{display:flex;align-items:center;gap:8px;padding:0 12px 0 0}#root .rd-wk-row+.rd-wk-row{border-top:1px solid var(--line,#e7ece4)}
#root .rd-wk-open{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:12px 4px 12px 16px;min-height:64px;background:none;border:0;text-align:left;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D;cursor:pointer}
#root .rd-wk-open b{font-size:15px;line-height:1.3}#root .rd-wk-open small{font-size:12.5px;color:var(--mut,#5b6b60)}
#root .rd-wk-k{font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#4a9a00}
#root .rd-wk-gap b{color:var(--mut,#5b6b60)}#root .rd-wk-sw{margin-top:0;flex:none}
#root .rd-wk-cmp{margin-top:20px}`);
};
