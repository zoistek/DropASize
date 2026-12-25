// Shop search makes the meals: type a restaurant (or a food), choose a day or a week, and get breakfast, lunch, dinner and
// a snack for each day from there. Same planner as "Plan my meals" (diet checks, Change, saved), kept under its own key.
module.exports = (p) => {
  const PL = 'props.place';
  // planner: restaurant mode
  p.one('". Make a meal plan for "+o.days+" days for ONE person, cooked at home from food sold at "+o.shop+". Each day', '". Make a meal plan for "+o.days+(o.days===1?" day":" days")+" for ONE person, "+(o.place?ntWkFrom(o.place,o.shop):"cooked at home from food sold at "+o.shop)+". Each day');
  p.one('+" Simple, realistic "+Ye+" home cooking; no dish', '+(o.place?"":" Simple, realistic "+Ye+" home cooking;")+" no dish');
  p.one('"ing":[["Oats",50]],"steps":["..."]}]}]}\'}', '"ing":[["Oats",50]],"steps":["..."]\'+(o.place?NT_WK_AT:"")+\'}]}]}\'}\nvar NT_WK_AT=\',"at":"restaurant or shop name","alg":["dairy"]\';\nfunction ntWkFrom(place,shop){return\'based on what the client typed: "\'+place+\'". If that is a restaurant, café, takeaway or chain, use dishes really on its menu, named as on the menu, with "steps" []; only when it has nothing suitable for a meal (often breakfast or the snack), use simple food from \'+shop+\' instead. If it is a food or cuisine, build the meals around it with food from \'+shop+\'. For every item "at" is where to get it and "alg" lists every allergen it likely contains (only from: dairy, eggs, gluten, nuts, peanuts, soy, sesame, fish, shellfish, mustard, celery; [] if none)\'}');
  p.one('steps:(Array.isArray(x.steps)?x.steps:[]).slice(0,6).map(function(s){return String(s).slice(0,240)})}}', 'steps:(Array.isArray(x.steps)?x.steps:[]).slice(0,6).map(function(s){return String(s).slice(0,240)}),...(x.at?{at:String(x.at).slice(0,40)}:{}),...(Array.isArray(x.alg)?{alg:x.alg.map(String)}:{})}}');
  // menu portions can't be weighed to the target like home cooking, so only "too big" is refused
  p.one('function ntWkFits(x,target,dietTxt){return!!x&&x.k>=target*.75-20&&x.k<=target*1.25+20&&', 'function ntWkFits(x,target,dietTxt,menu){return!!x&&x.k>=(menu?50:target*.75-20)&&x.k<=target*(menu?1.4:1.25)+20&&');
  p.all('Math.round(kcal*NT_WK_SLOTS[si][1]),dietTxt)', `Math.round(kcal*NT_WK_SLOTS[si][1]),dietTxt,${PL})`);
  p.one('!ntWkFits(n,target,dietTxt)', `!ntWkFits(n,target,dietTxt,${PL})`);
  p.one('" cooked at home from food sold at "+w.shop+", to replace', `(${PL}?"":" cooked at home from food sold at "+w.shop+",")+" to replace`);
  p.one('+" kcal."+ntFfRule(props.ff)+', `+" kcal."+(${PL}?" It must be "+ntWkFrom(${PL},w.shop)+".":"")+ntFfRule(props.ff)+`);
  p.one('"ing":[["Oats",50]],"steps":["..."]}\',0,900)', `"ing":[["Oats",50]],"steps":["..."]'+(${PL}?NT_WK_AT:"")+'}',0,900)`);
  p.one('JSON.parse(await ee("wk-plan")||"null");w&&w.days&&w.days.length&&(', `JSON.parse(await ee(WK)||"null");w&&w.days&&w.days.length&&(!${PL}||w.place===${PL})&&(`);
  p.one('dietTxt=props.ff,kcal=', `dietTxt=props.ff,WK=${PL}?"wk-place":"wk-plan",kcal=`);
  p.all('te("wk-plan",JSON.stringify(w))', 'te(WK,JSON.stringify(w))', 2);
  p.one('async function make(){if(busy)return;setBusy(!0);', 'async function make(nd){if(busy)return;var days=typeof nd==="number"?nd:_d[0];setDays(days);setBusy(!0);');
  p.one('ntWkPrompt({days:days,', `ntWkPrompt({place:${PL},days:days,`);
  p.one('var w={shop:props.shop,people:people,', `var w={shop:props.shop,place:${PL},people:${PL}?1:people,`);
  p.one('inputs=h("div",{className:"rd-card rd-wk-in"},', `inputs=${PL}?h("div",{className:"rd-card rd-wk-in"},h("b",{className:"rd-wk-ask"},"Plan a day or a week?"),
   h("div",{className:"nv-two"},[[1,"One day","4 meals for today"],[7,"One week","7 days, 4 meals a day"]].map(function(x){return h("button",{key:x[0],type:"button",className:"nv-act"+(busy&&days===x[0]?" green":""),disabled:busy||!!swapping&&swapping.indexOf("err:")<0,onClick:function(){make(x[0])}},h("b",null,x[1]),h("small",null,x[2]))})),
   h("p",{className:"rd-wk-sub"},"Breakfast, lunch, dinner and a snack from “",${PL},"”, about ",Math.round(kcal).toLocaleString()," kcal a day. Anything it doesn't sell comes from ",props.shop||"your shop",".")):h("div",{className:"rd-card rd-wk-in"},`);
  p.one('first:"Planning your week…"}),\n  err', `first:${PL}?"Making your meals…":"Planning your week…"}),\n  err`);
  p.one('h("b",null,"Couldn’t make your week")', `h("b",null,${PL}?"Couldn’t make your meals":"Couldn’t make your week")`);
  p.one('"Couldn’t make your week. Check your connection and try again."', `(${PL}?"Couldn’t make your meals":"Couldn’t make your week")+". Check your connection and try again."`);
  p.one('" · ",plan.shop,". Tap a meal to see it, or change it.")', `" · ",${PL}||plan.shop,". Tap a meal to see it, or change it. ",${PL}&&plan.days.some(function(d){return d.items.some(function(x){return x.at&&x.at!==plan.shop})})&&h(NtNear,{shop:${PL}}))`);
  p.one('ntOpenFood({n:x.n,k:x.k,p:x.p,c:x.c,f:x.f,ing:x.ing,steps:x.steps,slot:x.slot,serv:"Per person",src:"Week"})', 'ntOpenFood(x.at&&!x.steps.length?{n:x.n,k:x.k,p:x.p,c:x.c,f:x.f,alg:x.alg,slot:x.slot,serv:x.at,src:x.at===plan.shop?"Week":"Eating out",priceLabel:"Shop-bought version"}:{n:x.n,k:x.k,p:x.p,c:x.c,f:x.f,ing:x.ing,alg:x.alg,steps:x.steps,slot:x.slot,serv:x.at||"Per person",src:"Week"})');
  p.one('h("small",null,x.k," kcal · ",x.p,"g protein")),\n     h("button",{type:"button",className:"rd-ai-swap rd-wk-sw"', 'h("small",null,x.at?x.at+" · ":"",x.k," kcal · ",x.p,"g protein")),\n     h("button",{type:"button",className:"rd-ai-swap rd-wk-sw"');
  // a restaurant plan isn't a supermarket basket, so there is nothing to compare between shops
  p.one('   h("button",{type:"button",className:"rd-btn rd-wk-cmp"', `   !${PL}&&h("button",{type:"button",className:"rd-btn rd-wk-cmp"`);
  p.one('   h("p",{className:"rd-wk-sub"},"Checks what this week costs', `   h("p",{className:"rd-wk-sub"},${PL}?"Calories are estimates. Menus change, so check with the restaurant, especially for allergies.":"Checks what this week costs`);
  p.one(`"Checks what this week costs at ",plan.shop," and at the other shops.")`, `"Checks what this week costs at "+plan.shop+" and at the other shops.")`);

  // Shop: search opens it; other tabs' search boxes can jump here
  p.one('[auto,setAuto]=p(!!qp.q),', '[auto,setAuto]=p(!!qp.q),[mk,setMk]=p(()=>{if(qp.mode)return"";const q=window.__ntPlan||"";window.__ntPlan="";return q}),');
  p.one('const[t,n]=p(qp.mode||"home"),', 'const[t,n]=p(qp.mode||(mk?"mkplan":"home")),');
  p.one('NtShopHome,{ff,setFf,order:orderAt,', 'NtShopHome,{ff,setFf,order:orderAt,make:q=>{setMk(q),v(null),w(""),n("mkplan")},');
  p.one('weekshop:"Plan my meals",', 'weekshop:"Plan my meals",mkplan:"“"+mk+"”",');
  p.one('t==="weekshop"&&React.createElement(NtWeekPlan,', 't==="mkplan"&&React.createElement(NtWeekPlan,{key:mk,place:mk,ff,diet:ff.diet.join(", "),shop:o,setShop:a,kcal:f}),t==="weekshop"&&React.createElement(NtWeekPlan,');
  p.one('v&&go("shop","picks",v.slice(0,60))', 'v&&pr.make(v.slice(0,60))');
  p.one('onShop:function(v){go("shop","picks",v)}', 'onPlan:pr.make');
  p.one('"aria-label":"Find foods"', '"aria-label":"Plan meals"');
  p.span('  pr.onShop&&h("button",', '"Products that fit your filters")),', '  h("button",{type:"button",className:"nv-lrow",onClick:function(){pr.onPlan?pr.onPlan(q):(window.__ntPlan=q,window.ntGoFood("eatsmart"))}},body("dining","sage","Make my meals from “"+q+"”","For a day or a week")),');

  // Change on takeaway and quick picks follows the filter too; the food sheet shows the steps when there are any
  p.one('diet:r,place:t==="takeaway"?d:o', 'diet:ff,place:t==="takeaway"?d:o');
  p.one('   h("div",{className:"rd-fs-acts"}', '   (f.steps||[]).length>0&&h("details",{className:"rd-fs-ing rd-fs-how"},h("summary",null,"How to make it"),h("ol",null,f.steps.map(function(x,i){return h("li",{key:i},String(x))}))),\n   h("div",{className:"rd-fs-acts"}');
  p.css('.rd-fs-how ol{margin:8px 0 0;padding:0 0 4px 20px;font-size:14px;line-height:1.5}.rd-fs-how li{margin:0 0 6px}\n#root .rd-wk-ask{display:block;font-size:17px;font-weight:800;color:#0E351D;margin:0 0 10px}\n#root .rd-wk-in .nv-act{background:#F3F6EF;min-height:76px}#root .rd-wk-in .nv-act.green{background:#5DBC01}');
};
