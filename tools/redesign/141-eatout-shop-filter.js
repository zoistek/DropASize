// Eating out + Shop get the Meals/Recipes filter: sign-up answers (diet, allergies, cuisines, calories left) are the
// default each time the tab opens, any of it can be unticked. Eating out filters its dish list with it; Shop, takeaway,
// week, menu scan and cheapest meals tell the AI the rules AND check every answer, so a slip never reaches the user.
// Every food search box also finds restaurants (what to order there, or Google Maps).
//
// What each UK dish in ntOut typically contains, same order. M meat K pork k alcohol f fish h shellfish d dairy e eggs
// g gluten n nuts p peanuts s soy t sesame m mustard c celery o onion/garlic r root veg. Typical recipes, erring on the safe side.
const TAG = 'Mdom|Mdom|Mdonmr|or|dor|dor|gd|g||do|o|Mdonr|d|Mgem|fgem|ro|femr|fgr|fg|Mgcord|MKegd|go|Mdegfmo|Mo|d|gd|gdo|Mgcordk|MKged|go|gcord|Mm|fhgok|d|dokc|degk|Mgdo|do|f|Mdegor|gto|dg|gto|fho|Mo|Mgdo|do|Mo|Mdo|Mgdo|o|Mgdo|Mghseto|gesto||Mgeso|Mghso|Msgo|hsgo|sgot|MKesgo|or|MKhgsto|Mestgor|Mgsto|Msgto|MKfhso|sgtor|gsoe|MKestgfr|fsg|Msgko|Mgeords|gsto|fsg|s|fsgt|MKgesto|fsg|gsor|Mepfhso|Mfhor||fho|Mpsog|Mfo|sgo|fpho|Mpfhor|Mgdot|Mod|Mgdot|to|Mod|go|ocr|gto|M|d|dsnp|fsgth|Mdom|d|cor|Mom|e|s||r|ds';
module.exports = (p) => {
  const CODE = String.raw`/*ntFf{*/
var NT_FF_W={M:"meat",K:"pork",k:"alcohol",f:"fish",h:"shellfish",d:"dairy",e:"eggs",g:"gluten",n:"nuts",p:"peanuts",s:"soy",t:"sesame",m:"mustard",c:"celery",o:"onion",r:"root"},
 NT_FF_ING={meat:"meat stock",pork:"pork",alcohol:"wine",onion:"onion, garlic",root:"potato"},NT_FF_C=new WeakMap(),NT_EO_TAG="${TAG}".split("|");
// "vegan sausages" and "meat-free mince" are not meat
function ntFfClean(s){return String(s==null?"":s).toLowerCase().replace(/\b(vegan|veggie|vegetarian|meat[- ]?free|meatless|plant[- ]based|quorn|mock|soya|tofu)[ -]+([a-z]+[ -]+)?(chicken|beef|pork|lamb|turkey|bacon|ham|sausages?|chorizo|pepperoni|salami|duck|steak|meatballs?|mince|fish|tuna|salmon|prawns?)\b/g,"meat-free")}
function ntFfNum(v){var m=String(v==null?"":v).replace(/,/g,"").match(/\d+(\.\d+)?/);return m?+m[0]:0}
// any dish (our list, a menu scan or an AI answer) as the view the recipe filter reads
function ntFfObj(x){var o=NT_FF_C.get(x);if(o)return o;
 var ing=[].concat(x.ing||[],x.buy||[]).map(function(i){return ntFfClean(Array.isArray(i)?i[0]:i&&typeof i==="object"?i.t||i.q||i.n:i)}).filter(Boolean),name=ntFfClean(x.n||x.name),alg=Array.isArray(x.alg)?x.alg.map(function(a){return String(a).toLowerCase().trim()}):null,
  T={n:name,ing:ing,alg:alg||void 0},ok=function(t){return ntDietOk(T,t)},all=[name].concat(ing).join(" | "),og=/onion|garlic|leek|shallot|chive/.test(all),root=/potato|carrot|beetroot|radish|ginger|turnip|mushroom|honey/.test(all),veg=ok("vegetarian"),
  num=function(a,b){return ntFfNum(a!=null?a:b)};
 o={n:x.n||x.name,k:num(x.k,x.kcal),p:num(x.p,x.protein),c:num(x.c),f:num(x.f)};
 var n=Object.assign({},ntRfN(o));n.ing=all;n.cu=String(x.cu||"");n.any=!!x.any;n.nut=n.k?n.nut:{};
 n.diet={"Vegetarian":veg,"Non-veg":!veg,"Vegan":ok("vegan"),"Pescatarian":ok("pescatarian"),"Halal":ok("halal"),"Kosher":ok("kosher"),"Jain":ok("jain")&&!og&&!root,"Swaminarayan":ok("swaminarayan egg")&&!og,"Dairy-free":ok("dairy"),"Gluten-free":ok("gluten"),"No onion & garlic":!og};
 n.alg={};NT_RF_ALG.forEach(function(a){var rx=/^(nuts|peanuts|celery|mustard)$/.test(a[0])&&NT_RF_ALGRX[a[0]];n.alg[a[0]]=!!alg&&alg.indexOf(a[0])>=0||(rx?rx.test(all):!ntDietOk({n:name,ing:ing},a[0]))});
 NT_RF_C.set(o,n);NT_FF_C.set(x,o);return o}
function ntEoObj(r){var o=NT_FF_C.get(r);if(o)return o;var i=typeof ntOut!=="undefined"?ntOut.indexOf(r):-1,w=Array.isArray(r[10])?r[10]:i>=0?(NT_EO_TAG[i]||"").split("").map(function(c){return NT_FF_W[c]}):null;
 var ing=(w||[]).map(function(a){return NT_FF_ING[a]}).filter(Boolean);if(!r[7]&&!(w&&/meat|pork|fish/.test(w.join())))ing.push("meat stock");
 o=ntFfObj({n:r[2],k:r[3],p:r[4],c:r[5],f:r[6],cu:r[0],any:r[0]==="Any (shop)",ing:ing,alg:w||void 0});if(!r[8])ntRfN(o).diet.Vegan=!1;if(!r[7])ntRfN(o).diet.Vegetarian=ntRfN(o).diet.Vegan=!1;o.__r=r;NT_FF_C.set(r,o);return o}
// the diet has no chip for kosher, so it always applies
function ntFfDiets(ff){var pr={};try{pr=JSON.parse(localStorage.getItem("nt:profile")||"{}")||{}}catch(e){}return ff.diet.concat(/kosher/i.test(pr.diet||"")?["Kosher"]:[])}
function ntFfAlg(ff){return ff.ex.concat(ff.exi)}
// true when the food breaks the diet, an allergy or a left-out ingredient; allergens nobody listed are not "safe"
function ntFfBad(x,ff){var n=ntRfN(ntFfObj(x));if(ntFfDiets(ff).some(function(d){return!n.diet[d]}))return!0;
 if(ff.ex.length&&!Array.isArray(x.alg)&&![].concat(x.ing||[],x.buy||[]).length)return!0;
 return ff.ex.some(function(a){return n.alg[a]})||ff.exi.some(function(w){return n.ing.indexOf(w)>=0})}
function ntFfFits(x,ff){var n=ntRfN(ntFfObj(x));return ntRfOk(n,{kc:ff.kc,meal:[],diet:[],nut:ff.nut,cu:[],time:0,ex:[],exi:[]})}
function ntFfRule(ff){var d=ntFfDiets(ff),a=ntFfAlg(ff);return d.map(function(x){return Ko(x)}).join("")+Uo()+(a.length?" ALLERGIES AND FOODS TO AVOID: the client is allergic or intolerant to: "+a.join(", ")+". NEVER include any of these or anything made with them, including sauces, oils, stocks and traces.":"")+(ff.nut.length?" Every item must be: "+ff.nut.join(", ").toLowerCase()+".":"")+(ff.cu.length?" Where the choice allows it, prefer these cuisines: "+ff.cu.join(", ")+".":"")}
function ntFfKc(ff){if(!ff.kc)return"";var a=ff.kc[0],b=ff.kc[1];return b<2000||ff.kc[2]==="left"?" Each pick must be at most "+b+" kcal"+(ff.kc[2]==="left"?" (what they have left today)":"")+(a>50?" and at least "+a+" kcal":"")+".":" Each pick must be at least "+a+" kcal."}
// ask, check every item, ask once more if something broke the rules, then drop whatever still does
var NT_FF_ASK="\nFor every food item also add \"ing\" (its 3-6 likely main ingredients, short names) and \"alg\" (every allergen it likely contains, only from: dairy, eggs, gluten, nuts, peanuts, soy, sesame, fish, shellfish, mustard, celery; [] if none).";
async function ntFfRun(prompt,ff){var key=function(r){return r&&["picks","meals","plan"].find(function(k){return Array.isArray(r[k])})},ask=prompt+NT_FF_ASK,r=await Re(ask,0,2500),k=key(r);if(!k)return r;
 var bad=function(L){return L.filter(function(x){return!x||ntFfBad(x,ff)})},B=bad(r[k]);
 if(B.length&&(k!=="picks"||r[k].length-B.length<3)){var r2=null;try{r2=await Re(ask+"\nThese broke the diet or allergy rules, so do not use them: "+B.map(function(x){return x&&x.name}).filter(Boolean).join("; ")+". Check every ingredient this time.",0,2500)}catch(e){}
  var k2=key(r2);if(k2===k&&r2[k].length-bad(r2[k]).length>r[k].length-B.length)r=r2}
 var L=r[k].filter(function(x){return x&&!ntFfBad(x,ff)});
 if(!L.length)throw new Error("Nothing we found fits your diet and allergies there. Try somewhere else, or change your filters.");
 if(k==="picks"){var F=L.filter(function(x){return ntFfFits(x,ff)});F.length>=2&&(L=F)}
 if(L.length!==r[k].length&&k==="meals"){r.total_kcal=Math.round(L.reduce(function(a,x){return a+ntFfNum(x.kcal)},0));r.total_p=Math.round(L.reduce(function(a,x){return a+ntFfNum(x.p)},0));r.fit="This comes to "+r.total_kcal+" kcal. We left out a meal that didn't fit your diet or allergies."}
 r[k]=L;return r}
function NtFfRow(pr){var h=React.createElement,O=React.useState(!1),open=O[0],setO=O[1],f=pr.f;return h(React.Fragment,null,
 h("div",{className:"rf-row ff-row"},h(NtRfBtn,{n:ntRfCnt(f),full:!0,onClick:function(){setO(!0)}}),h(NtRfBar,{f:f,set:pr.set})),
 f.diet.indexOf("Halal")>=0&&h("p",{className:"ff-halal"},"We leave out pork and alcohol. Ask the place if their meat is halal."),
 open&&h(NtRecFilter,{list:pr.list||null,unit:"dish",value:f,onApply:function(v){pr.set(v);setO(!1)},onClose:function(){setO(!1)}}))}
// typed text can also be a restaurant: what to order there, or find it on the map
function NtFindMore(pr){var h=React.createElement,q=String(pr.q||"").trim();if(!q)return null;
 var order=pr.onOrder||function(x){window.__ntOrder=x;window.ntGoFood("out")},body=function(ic,tone,t,s){return[h("span",{key:"i",className:"nv-ti "+tone},ntNvI(ic,20)),h("span",{key:"t",className:"nv-lt"},h("b",null,t),h("small",null,s)),h("span",{key:"c",className:"nv-chev","aria-hidden":"true"},"›")]};
 return h("div",{className:"nv-links ff-more",role:"group","aria-label":"More for "+q},
  pr.onShop&&h("button",{type:"button",className:"nv-lrow",onClick:function(){pr.onShop(q)}},body("basket","sage","“"+q+"” in supermarkets","Products that fit your filters")),
  h("button",{type:"button",className:"nv-lrow",onClick:function(){order(q)}},body("bag","sand","“"+q+"”: what to order","Restaurant or food, picks that fit your filters")),
  h("a",{className:"nv-lrow",href:ntNearUrl(q),target:"_blank",rel:"noopener noreferrer",style:{textDecoration:"none"}},body("pin","blue","Find “"+q+"” near me","Opens Google Maps")))}
/*}ntFf*/`;
  p.one('/*}ntPref*/', '/*}ntPref*/' + CODE);

  // shared sheet: works without a list (AI screens have nothing to count yet) and says "dishes" here
  p.one('if(skip!=="cu"&&f.cu.length&&!f.cu.some(', 'if(skip!=="cu"&&f.cu.length&&!n.any&&!f.cu.some(');
  p.one('function NtRecFilter({list,value,', 'function NtRecFilter({list,unit,value,');
  p.one('return ntRfApply(list,fk).length},[list,f]),fc=function(g,v){return sized', 'return list?ntRfApply(list,fk).length:null},[list,f]),UN=function(n){return n===1?unit||"recipe":unit?"dishes":"recipes"},fc=function(g,v){return!list?null:sized');
  p.one('grp=function(id,title,sel,body){var o=!!open[id];', 'grp=function(id,title,sel,body){if(unit&&(id==="meal"||id==="time"))return null;var o=!!open[id];');
  p.one('quick.map(function(q){var on=q[2]()', 'quick.filter(function(q){return!unit||q[0]!=="q15"}).map(function(q){var on=q[2]()');
  p.one('on?"Selected":n+(n===1?" recipe":" recipes")', 'on?"Selected":n==null?"Tap to add":n+" "+UN(n)');
  p.one('total===0?"No recipes match":"Show "+total+(total===1?" recipe":" recipes")', 'total==null?"Use these filters":total===0?"No "+UN(2)+" match":"Show "+total+" "+UN(total)');
  p.one('function NtRfEmpty({list,f,set}){', 'function NtRfEmpty({list,f,set,unit}){');
  p.one('"No recipes match all of these"', '"No "+(unit?"dishes":"recipes")+" match all of these"');
  p.one('to see "+best.n+(best.n===1?" recipe":" recipes")', 'to see "+best.n+(best.n===1?" "+(unit||"recipe"):unit?" dishes":" recipes")');

  // ---- Eating out ----
  // the local list for other countries now carries ingredients to avoid; an older saved list is asked for again
  p.one('0_or_1,\\"ordering tip, max 6 words\\"]]}",0,2500)', '0_or_1,\\"ordering tip, max 6 words\\",[\\"contains\\"]]]}\\nThe last element lists everything the dish typically contains, only from: meat, pork, alcohol, fish, shellfish, dairy, eggs, gluten, nuts, peanuts, soy, sesame, mustard, celery, onion, root (root = potato, carrot, ginger and other root vegetables).",0,4000)');
  p.one('r[9]?String(r[9]).slice(0,120):""]}', 'r[9]?String(r[9]).slice(0,120):""].concat(Array.isArray(r[10])?[r[10].map(function(a){return String(a).toLowerCase().trim()}).slice(0,16)]:[])}');
  p.one('place=qe[cc]&&qe[cc].name||"your country",rows=ntEoRows(cc),', 'place=qe[cc]&&qe[cc].name||"your country",rows0=ntEoRows(cc),rows=rows0&&cc!=="uk"&&!rows0.some(r=>r[10])?null:rows0,');
  p.one('function NtEatOut(){const h=React.createElement,', `function NtEatOut(){const h=React.createElement,[ord,setOrd]=React.useState(()=>{const o=window.__ntOrder||"";window.__ntOrder="";return o}),
 [ff,setFf0]=React.useState(()=>{let f=ntRfPref(),L=null;try{L=ntEoRows(JSON.parse(localStorage.getItem("nt:user-locale")||"{}").country||"uk")}catch{}return{...f,cu:f.cu.filter(c=>(L||[]).some(r=>r[0]===c))}}),setFf=v=>{setFf0(v);setOff(0)},order=q=>{setOrd(q);setPg("takeaway")},`);
  p.one('[pg,setPg]=React.useState("home")', '[pg,setPg]=React.useState(ord?"takeaway":"home")');
  p.one('dok=String(pr.diet||"")+" "+ntAllergyNow(),fits=ntEoFit(rows,left,f,pr.diet).filter(r=>ntDietOk({n:r[2],ing:[]},dok)&&whOk(r)&&',
    'eoObjs=(rows||[]).map(ntEoObj),fitF=v=>ntRfApply(eoObjs,v).map(o=>o.__r).sort((a,b)=>ntEoPf(b)-ntEoPf(a)||b[4]/b[3]-a[4]/a[3]||b[4]-a[4]),fitR=fitF(ff),fits=fitR.filter(r=>whOk(r)&&');
  p.one('hb=rows?ntEoFit(rows,left,f,pr.diet).filter(r=>!skip[r[2]]&&ntDietOk({n:r[2],ing:[]},dok)&&(', 'hb=rows?fitR.filter(r=>!skip[r[2]]&&(');
  p.one('src:"Eating out",priceLabel:"Shop-bought version"}),style:{flex:1,minWidth:0}},top&&', 'src:"Eating out",priceLabel:"Shop-bought version",rf:ntEoObj(r)}),style:{flex:1,minWidth:0}},top&&');
  p.one('h(qi,{mode:"takeaway"})', 'h(qi,{key:ord,mode:"takeaway",q:ord,ff,setFf})');
  p.one('title:"What should I order?",onBack:()=>setPg("home")', 'title:"What should I order?",onBack:()=>{setOrd("");setPg("home")}');
  p.one('h(NtMenuScan,{onBack:()=>setPg("home"),dok})', 'h(NtMenuScan,{onBack:()=>setPg("home"),ff})');
  p.one('Restaurants near me")),\n   h(NtKcalCard,null),h(NtDietLine,null),', 'Restaurants near me")),\n   h(NtKcalCard,null),h(NtFfRow,{f:ff,set:setFf,list:rows?eoObjs:null}),');
  p.one('eqL?h("div",{className:"rd-card rd-eo-list"},hb.length?hb.slice(0,8).map(r=>row(r,!1)):h("div",{className:"rd-mut rd-eo-empty"},rows?"No dishes match “"+eq.trim()+"”.":"Get your local dish list first.")):',
    'eqL?h(React.Fragment,null,hb.length>0&&h("div",{className:"rd-card rd-eo-list"},hb.slice(0,8).map(r=>row(r,!1))),h(NtFindMore,{q:eq,onOrder:order})):');
  p.one('"Nothing matches. Clear a filter in See all."', 'h(NtRfEmpty,{list:eoObjs,f:ff,set:setFf,unit:"dish"})');
  // See all
  p.span('h("div",{className:"rf-row rd-eo-frow"},h(NtRfBtn,{n:ntEoCnt(f)', '"Clear all"))),', 'h(NtFfRow,{f:ff,set:setFf,list:eoObjs}),');
  p.one('className:"rd-eo-q",placeholder:"Search dishes",value:eq,"aria-label":"Search dishes"', 'className:"rd-eo-q",placeholder:"Search restaurant or food",value:eq,"aria-label":"Search restaurant or food"');
  p.one('h("div",{className:"rd-eo-wh",role:"group"', 'h(NtFindMore,{q:eq,onOrder:order}),h("div",{className:"rd-eo-wh",role:"group"');
  p.one('"Nothing matches. Clear a filter to see more."', 'ntRfApply(eoObjs,ff).length?"Nothing matches here. Try another place or search.":h(NtRfEmpty,{list:eoObjs,f:ff,set:setFf,unit:"dish"})');
  p.span('  fo&&h(NtEoFilter,{', 'onClose:()=>setFo(!1)}),', '');
  // cheapest meal
  p.one('h(NtCheaper,{cc,left,f,diet:pr.diet,where:wh,', 'h(NtCheaper,{cc,left:ff.kc?Math.min(ff.kc[1],2000):2000,ff,where:wh,');
  p.one('ft=ntEoFiltTxt(props.f||{},props.diet),', 'ft="",');
  p.one('"|"+ntAllergyNow(),rows=ntMpCache(key)', '"|"+JSON.stringify(props.ff),rows=ntMpCache(key)');
  p.one('Ee(props.diet||"no restrictions")+" Typical current prices in "+cur+\'. Cheapest first. Return JSON only: {"items":[{"dish":"...","place":"...","price":3.5,"kcal":450,"p":30,"c":40,"f":15}]}\',0,900)',
    'ntFfRule(props.ff)+" Typical current prices in "+cur+\'. Cheapest first. Return JSON only: {"items":[{"dish":"...","place":"...","price":3.5,"kcal":450,"p":30,"c":40,"f":15}]}\'+NT_FF_ASK,0,1600)');
  p.one('ntEoNutOk(x,props.f||{})&&ntDietOk({n:x.dish,ing:[]},String(props.diet||"")+" "+ntAllergyNow())}', '!ntFfBad(Object.assign(x,{n:x.dish}),props.ff)&&ntFfFits(x,props.ff)}');
  // menu scan
  p.one('var alg=String(ntAllergyNow()||"").trim(),fit=L.filter(function(x){return(!alg||x.alg)&&ntDietOk({n:x.n,ing:x.ing,alg:x.alg||void 0},pr.dok)});',
    'var alg=ntFfAlg(pr.ff).length,fit=L.filter(function(x){return(!alg||x.alg)&&!ntFfBad(x,pr.ff)});');

  // ---- Shop (and the takeaway helper) ----
  p.one('function qi(qp){qp=qp||{};const[t,n]=p(qp.mode||"home"),', `function qi(qp){qp=qp||{};const[ff0,setFf0]=p(()=>ntRfPref()),ff=qp.ff||ff0,setFf=qp.setFf||setFf0,[auto,setAuto]=p(!!qp.q),
 ntBuildAi=async(a,b,c)=>ntFfBuild(a,b,c,ff),Ee=()=>ntFfRule(ff);const[t,n]=p(qp.mode||"home"),`);
  p.one('[i,s]=p("high protein, low calorie"),[d,h]=p(""),', '[i,s]=p("high protein, low calorie"),[d,h]=p(qp.q||""),');
  p.one('const result=await Re((source==="Week · Shopping list"?"[DropASize:shopping_list]":"[DropASize:shop]")+"\\n"+prompt),', 'const ask=(source==="Week · Shopping list"?"[DropASize:shopping_list]":"[DropASize:shop]")+"\\n"+prompt,result=ff?await ntFfRun(ask,ff):await Re(ask),');
  p.one('function ntBuildAi(source,context,prompt){', 'function ntBuildAi(source,context,prompt,ff){');
  p.one('function NtAiSwap({', 'function ntFfBuild(a,b,c,ff){return ntBuildAi(a,b,c,ff)}\nfunction NtAiSwap({');
  p.one('Give 5-6 picks.${ntKcalLeft()!=null?" Each pick must be at most "+ntKcalLeft()+" kcal (what they have left today).":""}', 'Give 5-6 picks.${ntFfKc(ff)}');
  p.one('Give 3-5 picks.${ntKcalLeft()!=null?" Each pick must be at most "+ntKcalLeft()+" kcal (what they have left today).":""}', 'Give 3-5 picks.${ntFfKc(ff)}');
  p.one('if(t==="home")return React.createElement(NtShopHome,{go:(m,sub,q)=>{n(m),v(null),w(""),sub&&R(sub),q&&s(q)}});',
    'const orderAt=q=>{h(q),v(null),w(""),n("takeaway"),setAuto(!0)};ye(()=>{auto&&t==="takeaway"&&d&&!y&&(setAuto(!1),ke())},[auto,t,d]);if(t==="home")return React.createElement(NtShopHome,{ff,setFf,order:orderAt,go:(m,sub,q)=>{n(m),v(null),w(""),sub&&R(sub),q&&s(q)}});');
  p.one('r&&!/^(no restrictions|none)$/i.test(r)&&React.createElement("div",{className:"rd-eo-diet"},ntEoIco(ntEoI.leaf,14),"Suggestions will respect: ",r)', 't!=="savedbuilds"&&!u&&!y&&React.createElement(NtFfRow,{f:ff,set:setFf})');
  p.one('f||1400," kcal",r&&r!=="no restrictions"?` \\xB7 ${r}`:"","."', 'f||1400," kcal",ff.diet.length?` \\xB7 ${ff.diet.join(", ")}`:"","."');
  p.all('diet:r,place:o', 'diet:ff,place:o');
  p.one('React.createElement(NtWeekPlan,{diet:r,', 'React.createElement(NtWeekPlan,{ff,diet:ff.diet.join(", "),');
  // Change (swap one food) accepts the filter as well as a plain diet
  p.one('+"."+Ee(diet)+"\\nRespond ONLY with valid JSON, no markdown, one object with the same keys and value types as: "+JSON.stringify(item)', '+"."+(diet&&diet.ex?ntFfRule(diet):Ee(diet))+"\\nRespond ONLY with valid JSON, no markdown, one object with the same keys and value types as: "+JSON.stringify(item)+(diet&&diet.ex?NT_FF_ASK:"")');
  p.one('||!ntDietOk({n:n.name,ing:[].concat(n.buy||[])},String(diet||"")+" "+ntAllergyNow()))throw 0', '||(diet&&diet.ex?ntFfBad(n,diet):!ntDietOk({n:n.name,ing:[].concat(n.buy||[])},String(diet||"")+" "+ntAllergyNow())))throw 0');
  // week plan
  p.one('dietTxt=String(props.diet||"")+" "+ntAllergyNow(),kcal=', 'dietTxt=props.ff,kcal=');
  p.one('ntDietOk({n:x.n,ing:x.ing},dietTxt)}', '(dietTxt&&dietTxt.ex?!ntFfBad(x,dietTxt):ntDietOk({n:x.n,ing:x.ing},dietTxt))}');
  p.one('+" kcal."+Ee(props.diet)+', '+" kcal."+ntFfRule(props.ff)+');
  p.one('protein:tg.protein,diet:props.diet}', 'protein:tg.protein,diet:props.ff}');
  p.one('no dish more than twice in the week."+Ee(o.diet)+', 'no dish more than twice in the week."+(o.diet&&o.diet.ex?ntFfRule(o.diet):Ee(o.diet))+');
  // Shop home
  p.one('return h("div",{className:"nv"},h(NtKcalCard,null),h(NtDietLine,null),', 'return h("div",{className:"nv"},h(NtKcalCard,null),h(NtFfRow,{f:pr.ff,set:pr.setFf}),');
  p.one('placeholder:"Search supermarket food","aria-label":"Search supermarket food"', 'placeholder:"Search restaurant or food","aria-label":"Search restaurant or food"');
  p.one('"aria-label":"Find foods",disabled:!q.trim()},"→"))),', '"aria-label":"Find foods",disabled:!q.trim()},"→")),h(NtFindMore,{q:q,onOrder:pr.order,onShop:function(v){go("shop","picks",v)}})),');
  // Meals and Recipes search boxes find restaurants too
  p.one('placeholder:"Search meals or ingredients","aria-label":"Search meals or ingredients"', 'placeholder:"Search meals, food or restaurants","aria-label":"Search meals, food or restaurants"');
  p.one('   cmQ.trim()?(()=>{', '   ce(NtFindMore,{q:cmQ}),\n   cmQ.trim()?(()=>{');
  p.one('placeholder:"Search recipes or ingredients"', 'placeholder:"Search recipes, food or restaurants"');
  p.one('React.createElement(NtRfBar,{f:rf,set:setRfS}),', 'React.createElement(NtFindMore,{q:F}),React.createElement(NtRfBar,{f:rf,set:setRfS}),');
  // opening a food that breaks the user's answers shows the same red warning as a recipe
  p.one('   h("div",{className:"rd-fs-macbox"}', '   /^(Eating out|Takeaway|Picks|My day|Week)$/.test(f.src||"")&&!f.whole&&h(NtRfWarn,{r:f.rf||ntFfObj(f),k:k}),\n   h("div",{className:"rd-fs-macbox"}');
  p.css(`#root .ff-row{display:flex;align-items:center;gap:8px;margin:4px 0 8px;min-width:0}
#root .ff-row .rf-bar{margin:0;flex:1;min-width:0}
#root .ff-halal{margin:0 2px 8px;font-size:12.5px;color:#55685b}
#root .ff-more{margin:10px 0 12px}
#root .ff-more .nv-lrow{box-sizing:border-box;margin:0}
#root .ff-more .nv-lt b{overflow-wrap:anywhere}
#root .nv-search input::-webkit-search-cancel-button{display:none}
#root h2.rd-eo-q{border:0;background:none;padding:0;min-height:0;height:auto;margin:4px 0 10px;font-size:18px;font-weight:800;color:#0E351D}`);
};
