// 101-recipe-filters (spec 006): one filter sheet for Recipes (Discover) and Coach meals (All recipes).
// Tags come from recipe_library (region, meal_types, diets, sugar; gate.js selects them); built-in recipes fall back to their flags.
module.exports = (p) => {
  const CODE = String.raw`/*ntRf{*/
var NT_RF_CU=["Indian","British","Italian","Mediterranean","Mexican","Chinese","Korean","Japanese","Thai","Middle Eastern","Turkish","Lebanese","Greek","Vietnamese","Malaysian","Indonesian","Spanish","French","American","Caribbean","African","Pakistani","Bangladeshi","Sri Lankan","Nepali","Fusion"],
NT_RF_IN=["Gujarati","Punjabi","North Indian","South Indian","Bengali","Tamil","Hyderabadi","Kerala","Bihari","Kashmiri","Rajasthani","Maharashtrian","Goan"],
NT_RF_MEAL=["Breakfast","Lunch","Dinner","Snacks","Desserts","Smoothies & shakes","Soups & salads","Quick meals","Family meals","Meal prep"],
NT_RF_DIET=["Vegetarian","Non-veg","Vegan","Pescatarian","Halal","Jain","Swaminarayan","Dairy-free","Gluten-free","No onion & garlic"],
NT_RF_NUT=["High-protein","Low-carb","Low-sugar","High-fibre","Macro-balanced","Weight management","High-protein desserts","Low-carb desserts","Low-sugar desserts"],
NT_RF_ALG=[["dairy","Dairy"],["eggs","Eggs"],["gluten","Gluten"],["nuts","Nuts"],["peanuts","Peanuts"],["soy","Soy"],["sesame","Sesame"],["fish","Fish"],["shellfish","Shellfish"],["mustard","Mustard"],["celery","Celery"]],
NT_RF_ALGRX={nuts:/almond|cashew|walnut|pecan|pistachio|hazelnut|macadamia|brazil nut|\bnuts?\b/,peanuts:/peanut/,soy:/\bsoy|tofu|edamame|tempeh|miso/,sesame:/sesame|tahini/,mustard:/mustard/,celery:/celery|celeriac/,fish:/\bfish|salmon|tuna|cod\b|haddock|mackerel|sardine|anchov|trout|tilapia|pollock|basa|hake/,shellfish:/prawn|shrimp|crab|lobster|mussel|squid|scallop|clam|oyster/},
NT_RF_INGRX={dairy:/\b(milk|buttermilk|cheese|cheddar|parmesan|mozzarella|feta|halloumi|paneer|yoghurt|yogurt|skyr|quark|butter|cream|creme fraiche|ghee|whey|kefir|ricotta|mascarpone|custard|casein)\b/,eggs:/\b(eggs?|egg whites?|egg yolks?|mayonnaise|mayo|meringue)\b/,gluten:/\b(wheat|wholemeal|flour|bread|toast|pasta|spaghetti|couscous|bulgur|barley|rye|noodles?|wraps?|tortillas?|pitta|pita|naan|roti|chapati|soy sauce|seitan|breadcrumbs|panko|crackers?|oats|porridge)\b/},
NT_RF_MEATRX=/\b(chicken|beef|pork|lamb|mutton|turkey|bacon|ham|gammon|sausages?|chorizo|salami|pepperoni|prosciutto|pancetta|duck|venison|steak|veal|mince|meatballs?|keema|lard|gelatine?)\b/,NT_RF_FISHRX=/\b(fish|salmon|tuna|cod|haddock|mackerel|sardines?|anchov\w*|prawns?|shrimps?|crab|lobster|mussels?|squid|scallops?|trout|tilapia|pollock|basa|hake|seafood)\b/,
NT_RF_KC=[[50,300,"Under 300"],[300,500,"300–500"],[500,700,"500–700"],[700,2000,"700+"]],NT_RF_TIME=[[0,"Any"],[15,"15 min"],[30,"30 min"],[45,"45 min"],[60,"1 hour"]],
NT_RF0={kc:null,meal:[],diet:[],nut:[],cu:[],time:0,ex:[],exi:[]},NT_RF_C=new WeakMap();
function ntRfLoad(key){try{var v=JSON.parse(localStorage.getItem(key||"recipe-filters")||"null");if(v&&typeof v==="object"){var o=Object.assign({},NT_RF0,v);["meal","diet","nut","cu","ex","exi"].forEach(function(g){Array.isArray(o[g])||(o[g]=[])});return o}}catch(e){}return NT_RF0}
function ntRfSave(v,key){try{localStorage.setItem(key||"recipe-filters",JSON.stringify(v))}catch(e){}}
function ntRfOn(f){return ntRfCnt(f)>0}
function ntRfCnt(f){return(f.kc?1:0)+(f.time?1:0)+f.meal.length+f.diet.length+f.nut.length+f.cu.length+f.ex.length+f.exi.length}
// Jain and Halal also need the AI tag on tagged rows; the rest come straight from ingredients and allergens
// one normalised view of a Recipes-tab recipe (k,p,c,f,flags,...) or a Coach recipe (cu,m,d,base,...; library ones carry rf)
function ntRfN(x){var o=x&&x.rf||x;if(!o||typeof o!=="object")return null;var hit=NT_RF_C.get(o);if(hit)return hit;
 var b=x.base||{},num=function(a,z){var v=Number(a!=null?a:z);return isFinite(v)?v:0},fl=o.flags||[],alg=(o.alg||x.alg||[]).map(String),
 ing=(o.ing||x.ing||[]).map(function(i){return Array.isArray(i)?i[0]:i}).join(" | ").toLowerCase(),dg=String(o.dg||x.d||""),
 k=num(o.k,b.k),p=num(o.p,b.p),c=num(o.c,b.c),f=num(o.f,b.f),fib=o.fib==null?null:+o.fib,sg=o.sg==null?null:+o.sg,
 fx=fl.length||o.lib,ingS=ing.replace(/\b(coconut|almond|oat|soy|soya|rice|cashew|vegan|dairy-free|plant)[ -](milk|yoghurt|yogurt|cream|cheese|butter)/g," ").replace(/\b(peanut|almond|cashew|nut|cocoa|shea)[ -]?butter|butter ?beans?|butternut|cream crackers?|cream of tartar|gluten-free [a-z]+|rice noodles?|(rice|gram|corn|coconut|almond|chickpea|buckwheat) ?flour|cornflour|besan/g," "),
 mF=NT_RF_MEATRX.test(ing),fF=NT_RF_FISHRX.test(ing),meat=fx?fl.indexOf("meat")>=0:/non/i.test(dg)&&(mF||!fF),fish=fl.indexOf("fish")>=0||!fx&&(/fish|pesc/i.test(dg)||fF),
 has=function(a){return alg.indexOf(a)>=0||fl.indexOf({eggs:"egg",shellfish:"fish"}[a]||a)>=0||!!(NT_RF_ALGRX[a]&&NT_RF_ALGRX[a].test(ing))||!fx&&!!(NT_RF_INGRX[a]&&NT_RF_INGRX[a].test(ingS))},
 dairy=has("dairy"),egg=has("eggs"),og=fl.indexOf("og")>=0||/onion|garlic|leek|shallot|chive/.test(ing),root=fl.indexOf("root")>=0,
 dt=Array.isArray(o.dt)?o.dt:null,strict=function(name,ok){return ok&&(!dt||dt.indexOf(name)>=0)},veg=!meat&&!fish,
 mt=(Array.isArray(o.mt)&&o.mt.length?o.mt:[String(o.meal||x.m||"")]).map(function(m){return m==="Snack"?"Snacks":m}),mins=num(o.mins,x.mins),
 pk=k>0?p*4/k:0,ck=k>0?c*4/k:0,fk=k>0?f*9/k:0,des=mt.indexOf("Desserts")>=0,hp=k>0&&pk>=.3,lc=c<=20,ls=sg!=null&&sg<=5,hf=fib!=null&&fib>=6;
 mins>0&&mins<=20&&mt.push("Quick meals");
 var n={k:k,mins:mins,meals:mt,cu:String(o.cuisine||x.cu||""),region:String(o.region||""),ing:ing,
  diet:{"Vegetarian":veg,"Non-veg":!veg,"Vegan":veg&&!dairy&&!egg&&!/honey/.test(ing)&&(!o.lib||dg==="Vegan"||!!dt&&dt.indexOf("Vegan")>=0),"Pescatarian":!meat,
   "Halal":dt?dt.indexOf("Halal")>=0&&!/pork|bacon|\bham\b|gammon|chorizo|salami|pancetta|prosciutto|wine|beer|rum\b|gelatin/.test(ing):!meat,
   "Jain":strict("Jain",veg&&!egg&&!og&&!root&&!/mushroom|honey|potato|carrot|beetroot|radish|ginger/.test(ing)),"Swaminarayan":veg&&!egg&&!og,
   "Dairy-free":!dairy,"Gluten-free":!has("gluten"),"No onion & garlic":!og},
  nut:{"High-protein":hp,"Low-carb":lc,"Low-sugar":ls,"High-fibre":hf,"Macro-balanced":k>0&&pk>=.2&&pk<=.35&&ck>=.35&&ck<=.55&&fk>=.2&&fk<=.35,
   "Weight management":k>0&&k<=500&&(hp||hf),"High-protein desserts":des&&hp,"Low-carb desserts":des&&lc,"Low-sugar desserts":des&&ls},alg:{}};
 NT_RF_ALG.forEach(function(a){n.alg[a[0]]=has(a[0])});NT_RF_C.set(o,n);return n}
// OR inside meal type and cuisine; AND for diet, nutrition and leave-outs (a halal vegan needs both)
function ntRfOk(n,f,skip){if(!n)return!1;
 if(skip!=="kc"&&f.kc&&(n.k<f.kc[0]||f.kc[1]<2000&&n.k>f.kc[1]))return!1;
 if(skip!=="meal"&&f.meal.length&&!f.meal.some(function(m){return n.meals.indexOf(m)>=0}))return!1;
 if(skip!=="cu"&&f.cu.length&&!f.cu.some(function(c){return c===n.cu||c===n.region}))return!1;
 if(skip!=="time"&&f.time&&!(n.mins>0&&n.mins<=f.time))return!1;
 if(f.diet.some(function(d){return!n.diet[d]}))return!1;
 if(f.nut.some(function(d){return!n.nut[d]}))return!1;
 if(f.ex.some(function(a){return n.alg[a]}))return!1;
 if(f.exi.some(function(w){return n.ing.indexOf(w)>=0}))return!1;return!0}
function ntRfApply(list,f){return ntRfOn(f)?list.filter(function(x){return ntRfOk(ntRfN(x),f)}):list}
// live count if this option were picked
function ntRfFacet(list,f,g,v){var h=Object.assign({},f);if(g==="kc"||g==="time")h[g]=v;else if(g==="meal"||g==="cu")h[g]=[v];else h[g]=f[g].indexOf(v)>=0?f[g]:f[g].concat(v);
 var c=0;list.forEach(function(x){ntRfOk(ntRfN(x),h)&&c++});return c}
function ntRfTog(f,g,v){var a=f[g],o=Object.assign({},f);o[g]=a.indexOf(v)>=0?a.filter(function(x){return x!==v}):a.concat(v);return o}
function ntRfKcLabel(kc){return kc[1]>=2000?kc[0]+"+ kcal":kc[0]<=50?"Under "+kc[1]+" kcal":kc[0]+"–"+kc[1]+" kcal"}
function ntRfChips(f){var r=[],o=function(l,g,v){r.push({l:l,f:g==="kc"?Object.assign({},f,{kc:null}):g==="time"?Object.assign({},f,{time:0}):ntRfTog(f,g,v)})};
 f.kc&&o(ntRfKcLabel(f.kc),"kc");f.meal.forEach(function(v){o(v,"meal",v)});f.diet.forEach(function(v){o(v,"diet",v)});f.nut.forEach(function(v){o(v,"nut",v)});
 f.cu.forEach(function(v){o(v==="Fusion"?"Fusion & international":v,"cu",v)});f.time&&o("Under "+(f.time===60?"1 hour":f.time+" min"),"time");
 f.ex.forEach(function(v){o("No "+((NT_RF_ALG.find(function(a){return a[0]===v})||[0,v])[1]).toLowerCase(),"ex",v)});f.exi.forEach(function(v){o("No "+v,"exi",v)});return r}
function ntRfIcon(){return React.createElement("svg",{viewBox:"0 0 24 24",width:18,height:18,"aria-hidden":"true",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round"},React.createElement("path",{d:"M4 7h10M18 7h2M4 17h4M12 17h8"}),React.createElement("circle",{cx:16,cy:7,r:2}),React.createElement("circle",{cx:10,cy:17,r:2}))}
function NtRfBtn({n,onClick,full}){var h=React.createElement;return h("button",{type:"button",className:"rf-btn"+(full?" full":"")+(n?" on":""),onClick:onClick,"aria-label":n?"Filters, "+n+" on":"Filters"},ntRfIcon(),full?h("span",null,"Filters"):null,n?h("b",{"aria-hidden":"true"},n):null)}
function NtRfBar({f,set}){var h=React.createElement,c=ntRfChips(f);if(!c.length)return null;
 return h("div",{className:"rf-bar",role:"group","aria-label":"Active filters"},c.map(function(x,i){return h("button",{key:i,type:"button",className:"rf-on",onClick:function(){set(x.f)},"aria-label":"Remove "+x.l},h("span",null,x.l),h("svg",{viewBox:"0 0 24 24",width:14,height:14,"aria-hidden":"true",fill:"none",stroke:"currentColor",strokeWidth:2.4,strokeLinecap:"round"},h("path",{d:"M6 6l12 12M18 6 6 18"})))}),
  h("button",{type:"button",className:"rf-clear",onClick:function(){set(NT_RF0)}},"Clear all"))}
function NtRfEmpty({list,f,set}){var h=React.createElement,best=null;ntRfChips(f).forEach(function(x){var n=ntRfApply(list,x.f).length;n&&(!best||n>best.n)&&(best={l:x.l,f:x.f,n:n})});
 return h("div",{className:"rf-empty",role:"status"},h("b",null,"No recipes match all of these"),
  best?h("button",{type:"button",className:"rf-loosen",onClick:function(){set(best.f)}},"Remove “"+best.l+"” to see "+best.n+(best.n===1?" recipe":" recipes")):h("button",{type:"button",className:"rf-loosen",onClick:function(){set(NT_RF0)}},"Clear all filters"))}
function NtRecFilter({list,value,onApply,onClose}){var h=React.createElement,[f,setF]=React.useState(value),[open,setOpen]=React.useState({kc:1,meal:1,diet:1,nut:1}),[cq,setCq]=React.useState(""),[allCu,setAllCu]=React.useState(!1),[inOpen,setInOpen]=React.useState(function(){return value.cu.some(function(c){return NT_RF_IN.indexOf(c)>=0})}),[exw,setExw]=React.useState("");
 var sheet=React.useRef(null);
 React.useEffect(function(){var y=window.scrollY,b=document.body.style.overflow,back=document.activeElement;document.body.style.overflow="hidden";sheet.current&&sheet.current.focus();
  var k=function(e){if(e.key==="Escape")return onClose();if(e.key!=="Tab"||!sheet.current)return;var q=[].filter.call(sheet.current.querySelectorAll("button,input,[tabindex]"),function(x){return!x.disabled&&x.tabIndex>=0&&x.offsetParent!==null});if(!q.length)return;var a=q[0],z=q[q.length-1];
   if(!sheet.current.contains(document.activeElement)||e.shiftKey&&(document.activeElement===a||document.activeElement===sheet.current)){e.preventDefault();(e.shiftKey?z:a).focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}};
  window.addEventListener("keydown",k);return function(){document.body.style.overflow=b;window.removeEventListener("keydown",k);window.scrollTo(0,y);back&&back.focus&&back.focus()}},[]);
 var total=React.useMemo(function(){return ntRfApply(list,f).length},[list,f]),fc=function(g,v){return ntRfFacet(list,f,g,v)},
 chip=function(g,v,label){var on=g==="time"?f.time===v:f[g].indexOf(v)>=0,n=on?null:fc(g,v);return h("button",{key:g+v,type:"button",className:"rf-c"+(on?" on":""),"aria-pressed":on,disabled:!on&&n===0,onClick:function(){setF(ntRfTog(f,g,v))}},label||v,!on&&h("span",{className:"rf-n"},n))},
 grp=function(id,title,sel,body){var o=!!open[id];return h("section",{className:"rf-g",key:id},h("button",{type:"button",className:"rf-gh","aria-expanded":o,onClick:function(){var x=Object.assign({},open);x[id]=!o;setOpen(x)}},h("span",null,title),sel?h("em",null,sel):null,h("svg",{viewBox:"0 0 24 24",width:18,height:18,"aria-hidden":"true",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",className:"rf-chev"},h("path",{d:"m6 9 6 6 6-6"}))),o?h("div",{className:"rf-gb"},body):null)},
 nSel=function(g){var n=f[g].length;return n?n+" selected":""},
 quick=[["High-protein","High protein",function(){return f.nut.indexOf("High-protein")>=0},function(){setF(ntRfTog(f,"nut","High-protein"))},function(){return fc("nut","High-protein")}],
  ["u500","Under 500 kcal",function(){return!!f.kc&&f.kc[0]<=50&&f.kc[1]===500},function(){setF(Object.assign({},f,{kc:f.kc&&f.kc[0]<=50&&f.kc[1]===500?null:[50,500]}))},function(){return fc("kc",[50,500])}],
  ["q15","Ready in 15 min",function(){return f.time===15},function(){setF(Object.assign({},f,{time:f.time===15?0:15}))},function(){return fc("time",15)}],
  ["veg","Vegetarian",function(){return f.diet.indexOf("Vegetarian")>=0},function(){setF(ntRfTog(f,"diet","Vegetarian"))},function(){return fc("diet","Vegetarian")}]],
 kc=f.kc||[50,2000],setKc=function(a,b){a=Math.max(50,Math.min(a,b-50));b=Math.min(2000,Math.max(b,a+50));setF(Object.assign({},f,{kc:a<=50&&b>=2000?null:[a,b]}))},
 cuAll=NT_RF_CU.map(function(c){return[c,f.cu.indexOf(c)>=0?1e9:fc("cu",c)]}).sort(function(a,b){return b[1]-a[1]||NT_RF_CU.indexOf(a[0])-NT_RF_CU.indexOf(b[0])}),
 cuShow=cq.trim()?cuAll.filter(function(c){return c[0].toLowerCase().indexOf(cq.trim().toLowerCase())>=0}):allCu?cuAll:cuAll.filter(function(c){return c[1]>0}),
 inShow=cq.trim()?NT_RF_IN.filter(function(c){return c.toLowerCase().indexOf(cq.trim().toLowerCase())>=0}):inOpen?NT_RF_IN:[],
 addEx=function(){var w=exw.trim().toLowerCase();w&&f.exi.indexOf(w)<0&&setF(Object.assign({},f,{exi:f.exi.concat(w)}));setExw("")};
 return h("div",{className:"rf-scrim",onClick:function(e){e.target===e.currentTarget&&onClose()}},h("div",{className:"rf-sheet",role:"dialog","aria-modal":"true","aria-labelledby":"rf-title",tabIndex:-1,ref:sheet},
  h("div",{className:"rf-head"},h("h2",{id:"rf-title"},"Filters"),h("button",{type:"button",className:"rf-x",onClick:onClose,"aria-label":"Close filters"},h("svg",{viewBox:"0 0 24 24",width:20,height:20,"aria-hidden":"true",fill:"none",stroke:"currentColor",strokeWidth:2.2,strokeLinecap:"round"},h("path",{d:"M6 6l12 12M18 6 6 18"})))),
  h("div",{className:"rf-body"},
   h("div",{className:"rf-quick"},quick.map(function(q){var on=q[2](),n=on?null:q[4]();return h("button",{key:q[0],type:"button",className:"rf-tile"+(on?" on":""),"aria-pressed":on,disabled:!on&&n===0,onClick:q[3]},h("b",null,q[1]),h("span",null,on?"Selected":n+(n===1?" recipe":" recipes")))})),
   grp("kc","Calories per serving",f.kc?ntRfKcLabel(f.kc):"",h(React.Fragment,null,
    h("div",{className:"rf-kcv"},f.kc?ntRfKcLabel(f.kc):"Any amount"),
    h("div",{className:"rf-range",style:{"--a":(kc[0]-50)/19.5+"%","--b":(kc[1]-50)/19.5+"%"}},h("i",{"aria-hidden":"true"}),
     h("input",{type:"range",min:50,max:2000,step:50,value:kc[0],"aria-label":"Minimum calories",onChange:function(e){setKc(+e.target.value,kc[1])}}),
     h("input",{type:"range",min:50,max:2000,step:50,value:kc[1],"aria-label":"Maximum calories",onChange:function(e){setKc(kc[0],+e.target.value)}})),
    h("div",{className:"rf-ends","aria-hidden":"true"},h("span",null,"50"),h("span",null,"2,000+")),
    h("div",{className:"rf-cs"},NT_RF_KC.map(function(x){var on=!!f.kc&&f.kc[0]===(x[0]===50?50:x[0])&&f.kc[1]===x[1],n=on?null:fc("kc",[x[0],x[1]]);return h("button",{key:x[2],type:"button",className:"rf-c"+(on?" on":""),"aria-pressed":on,disabled:!on&&n===0,onClick:function(){setF(Object.assign({},f,{kc:on?null:[x[0],x[1]]}))}},x[2],!on&&h("span",{className:"rf-n"},n))})))),
   grp("meal","Meal type",nSel("meal"),h("div",{className:"rf-cs"},NT_RF_MEAL.map(function(v){return chip("meal",v)}))),
   grp("diet","Diet",nSel("diet"),h("div",{className:"rf-cs"},h("button",{type:"button",className:"rf-c"+(f.diet.length?"":" on"),"aria-pressed":!f.diet.length,onClick:function(){setF(Object.assign({},f,{diet:[]}))}},"No restrictions"),NT_RF_DIET.map(function(v){return chip("diet",v)}))),
   grp("nut","Nutrition",nSel("nut"),h("div",{className:"rf-cs"},NT_RF_NUT.map(function(v){return chip("nut",v)}))),
   grp("cu","Cuisine",nSel("cu"),h(React.Fragment,null,
    h("label",{className:"rf-find"},h("svg",{viewBox:"0 0 24 24",width:16,height:16,"aria-hidden":"true",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round"},h("circle",{cx:11,cy:11,r:7}),h("path",{d:"m20 20-3.5-3.5"})),h("input",{value:cq,onChange:function(e){setCq(e.target.value)},placeholder:"Find a cuisine","aria-label":"Find a cuisine"})),
    h("div",{className:"rf-cs"},cuShow.map(function(c){return chip("cu",c[0],c[0]==="Fusion"?"Fusion & international":null)})),
    !cq.trim()&&h("div",{className:"rf-more"},h("button",{type:"button",onClick:function(){setAllCu(!allCu)}},allCu?"Show fewer":"Show all "+NT_RF_CU.length+" cuisines"),h("button",{type:"button","aria-expanded":inOpen,onClick:function(){setInOpen(!inOpen)}},inOpen?"Hide Indian regions":"Indian regions")),
    inShow.length?h(React.Fragment,null,h("div",{className:"rf-sub"},"Indian regions"),h("div",{className:"rf-cs"},inShow.map(function(c){return chip("cu",c)}))):null)),
   grp("time","Cooking time",f.time?"Under "+(f.time===60?"1 hour":f.time+" min"):"",h("div",{className:"rf-seg",role:"radiogroup","aria-label":"Cooking time"},NT_RF_TIME.map(function(t){var on=f.time===t[0];return h("button",{key:t[0],type:"button",role:"radio","aria-checked":on,className:on?"on":"",onClick:function(){setF(Object.assign({},f,{time:t[0]}))}},t[1])}))),
   grp("ex","Allergies & leave out",f.ex.length+f.exi.length?f.ex.length+f.exi.length+" left out":"",h(React.Fragment,null,
    h("div",{className:"rf-cs"},NT_RF_ALG.map(function(a){var on=f.ex.indexOf(a[0])>=0;return h("button",{key:a[0],type:"button",className:"rf-c"+(on?" on":""),"aria-pressed":on,onClick:function(){setF(ntRfTog(f,"ex",a[0]))}},on?"No "+a[1].toLowerCase():a[1])}),
     f.exi.map(function(w){return h("button",{key:"i"+w,type:"button",className:"rf-c on","aria-pressed":!0,onClick:function(){setF(ntRfTog(f,"exi",w))}},"No "+w)})),
    h("div",{className:"rf-exi"},h("input",{value:exw,onChange:function(e){setExw(e.target.value)},onKeyDown:function(e){e.key==="Enter"&&(e.preventDefault(),addEx())},placeholder:"Leave out an ingredient","aria-label":"Leave out an ingredient"}),h("button",{type:"button",onClick:addEx,disabled:!exw.trim()},"Add"))))),
  h("div",{className:"rf-foot"},h("button",{type:"button",className:"rf-reset",onClick:function(){setF(NT_RF0)},disabled:!ntRfOn(f)},"Clear"),
   h("button",{type:"button",className:"rf-go",disabled:total===0,onClick:function(){onApply(f)}},total===0?"No recipes match":"Show "+total+(total===1?" recipe":" recipes")))))}
/*}ntRf*/`;
  p.one('/*}ntPrice*/', '/*}ntPrice*/' + CODE);

  // library rows carry their filter tags (new recipe_library columns) into both recipe shapes
  p.one('alg:alg,lib:1};', 'alg:alg,lib:1,dg:diet,region:row.region||"",mt:Array.isArray(row.meal_types)?row.meal_types:null,dt:Array.isArray(row.diets)?row.diets:null,sg:row.sugar==null?null:+row.sugar,fib:d.fibre==null?null:+d.fibre};');
  p.one('alg:alg,lib:1},fd:fd}', 'alg:alg,lib:1,rf:r},fd:fd}');

  // Recipes tab: state, filtered list, button in the search pill, active chips, sheet, results title and empty state
  p.one('[x,z]=p(""),[F,S]=p(""),', '[x,z]=p(""),[F,S]=p(""),[rf,setRf]=p(()=>ntRfLoad()),[rfO,setRfO]=p(!1),');
  p.one('const X=F.trim().toLowerCase(),ve=!!X||!!x,ce=E.filter(k=>(!x||Yt(k)', 'const X=F.trim().toLowerCase(),setRfS=v=>{setRf(v);ntRfSave(v)},ve=!!X||!!x||ntRfOn(rf),rfB=E.filter(k=>(!x||Yt(k)');
  p.one('.toLowerCase().includes(X))),fe={favs:v', '.toLowerCase().includes(X))),ce=ntRfApply(rfB,rf),fe={favs:v');
  p.one('{d:"m20 20-3.5-3.5"})))),React.createElement("button",{type:"button",onClick:()=>{const k=!a;',
    '{d:"m20 20-3.5-3.5"}))),React.createElement(NtRfBtn,{n:ntRfCnt(rf),onClick:()=>setRfO(!0)})),React.createElement(NtRfBar,{f:rf,set:setRfS}),rfO&&React.createElement(NtRecFilter,{list:rfB,value:rf,onApply:v=>{setRfS(v);setRfO(!1)},onClose:()=>setRfO(!1)}),React.createElement("button",{type:"button",onClick:()=>{const k=!a;');
  p.one(`'Results for "',F.trim(),'"'`, `...(F.trim()?['Results for "',F.trim(),'"']:[ce.length+(ce.length===1?" recipe":" recipes")])`);
  p.one('onClick:()=>S(""),style:{background:"none"', 'onClick:()=>{S("");setRfS(NT_RF0)},style:{background:"none"');
  p.one('"Nothing matches yet. Make one from your fridge below.")', 'ntRfOn(rf)?React.createElement(NtRfEmpty,{list:rfB,f:rf,set:setRfS}):"Nothing matches yet. Make one from your fridge below.")');

  // Coach meals, All recipes: same sheet, its own remembered filters
  p.one('function CoachMeals(){', 'function CoachMeals(){const[cmRf,setCmRf0]=cmState(()=>ntRfLoad("coach-filters")),[cmRfO,setCmRfO]=cmState(!1),setCmRf=v=>{setCmRf0(v);ntRfSave(v,"coach-filters")};');
  p.one('fits=G.filter(w=>L(w)&&(I==="All"||w.m===I)),', 'fitsB=G.filter(w=>L(w)).map(w=>{const s=cmSplit.find(N=>N[0]===w.m),q=s&&pe(w,s[1]);return Object.assign({},w,{__w:w,rf:q?Object.assign({},w.rf||w,{k:q.k,p:q.p,c:q.c,f:q.fat}):w.rf})}),fits=ntRfApply(fitsB.filter(w=>I==="All"||w.m===I),cmRf).map(w=>w.__w),');
  p.one('t==="all"&&ce(React.Fragment,null,back("All recipes"),',
    't==="all"&&ce(React.Fragment,null,back("All recipes"),ce("div",{className:"rf-row"},ce(NtRfBtn,{n:ntRfCnt(cmRf),full:!0,onClick:()=>setCmRfO(!0)}),ce(NtRfBar,{f:cmRf,set:setCmRf})),');
  // the day view gets the entry point; applying opens the (filtered) All recipes grid
  p.one('We=ce("div",{className:"rd-cm-filt"},ce("div",{className:"rd-chips"},', 'We=ce("div",{className:"rd-cm-filt"},ce("div",{className:"rd-chips"},ce(NtRfBtn,{n:ntRfCnt(cmRf),full:!0,onClick:()=>setCmRfO(!0)}),');
  p.one('return ce("div",{className:"rd-cm"+(t!=="day"?" rd-cm-pushed":"")},', 'return ce("div",{className:"rd-cm"+(t!=="day"?" rd-cm-pushed":"")},cmRfO&&ce(NtRecFilter,{list:fitsB,value:cmRf,onApply:v=>{setCmRf(v);setCmRfO(!1);J("All");n("all");window.scrollTo(0,0)},onClose:()=>setCmRfO(!1)}),');
  p.one('!fits.length&&ce("div",{className:"rd-card rd-mut rd-sm"},"No recipes match. Try another cuisine.")',
    '!fits.length&&(ntRfOn(cmRf)?ce(NtRfEmpty,{list:fitsB,f:cmRf,set:setCmRf}):ce("div",{className:"rd-card rd-mut rd-sm"},"No recipes match. Try another cuisine."))');

  p.css(String.raw`.rd-rec-search .rd-rec-sin{padding-right:56px}
.rf-btn{position:absolute;right:5px;top:50%;transform:translateY(-50%);width:40px;height:40px;border-radius:999px;border:0;background:#F3F6F1;color:#0E351D;display:grid;place-items:center;cursor:pointer;font-family:inherit}
.rf-btn.on{background:#0E351D;color:#fff}
.rf-btn b{position:absolute;top:-3px;right:-3px;min-width:19px;height:19px;padding:0 5px;box-sizing:border-box;border-radius:999px;background:#5DBC01;color:#0E351D;font:800 11px/19px 'Plus Jakarta Sans',system-ui,sans-serif;text-align:center}
.rf-btn.full{position:relative;right:auto;top:auto;transform:none;width:auto;padding:0 16px 0 14px;gap:8px;display:inline-flex;align-items:center;background:#fff;font:700 14px 'Plus Jakarta Sans',system-ui,sans-serif;flex:none}
.rf-btn.full.on{background:#0E351D}
.rf-btn.full b{position:static;margin-left:2px}
.rd-cm-filt .rf-btn.full{background:#fff;min-height:40px;height:40px}
.rd-cm-filt .rf-btn.full.on{background:#0E351D}
.rf-row{display:flex;gap:8px;align-items:center;margin:0 0 12px;overflow:hidden}
.rf-row .rf-bar{margin:0;flex:1;min-width:0}
.rf-bar{display:flex;gap:8px;overflow-x:auto;margin:6px 0 14px;padding:2px 0;scrollbar-width:none;align-items:center}
.rf-bar::-webkit-scrollbar{display:none}
.rf-on{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 10px 0 14px;border:0;border-radius:999px;background:#0E351D;color:#fff;font:600 13px 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer;white-space:nowrap}
.rf-on svg{opacity:.75}
.rf-clear{flex:none;border:0;background:none;color:#3F8A00;font:700 13px 'Plus Jakarta Sans',system-ui,sans-serif;padding:0 6px;min-height:36px;cursor:pointer;white-space:nowrap}
.rf-empty{background:#fff;border-radius:20px;padding:20px 18px;margin-bottom:14px;display:flex;flex-direction:column;gap:12px;align-items:flex-start;color:#0E351D}
.rf-empty b{font-size:15.5px}
.rf-loosen{border:0;border-radius:999px;background:#5DBC01;color:#0E351D;font:700 14px 'Plus Jakarta Sans',system-ui,sans-serif;min-height:44px;padding:0 18px;cursor:pointer;text-align:center;width:100%;padding:10px 18px;line-height:1.3}
.rf-scrim{position:fixed;inset:0;z-index:2000;background:rgba(14,53,29,.42);display:flex;align-items:flex-end;justify-content:center;animation:rfFade .2s ease}
.rf-sheet{width:100%;max-width:560px;max-height:92vh;max-height:92dvh;background:#fff;border-radius:26px 26px 0 0;display:flex;flex-direction:column;color:#0E351D;font-family:'Plus Jakarta Sans',system-ui,sans-serif;animation:rfUp .32s cubic-bezier(.32,.72,0,1)}
@keyframes rfUp{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}
@keyframes rfFade{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.rf-scrim,.rf-sheet{animation:none}}
.rf-head{display:flex;align-items:center;justify-content:space-between;padding:18px 20px 6px}
.rf-head h2{margin:0;font-size:22px;font-weight:800;letter-spacing:-.02em}
.rf-x{width:40px;height:40px;border-radius:999px;border:0;background:#F3F6F1;color:#0E351D;display:grid;place-items:center;cursor:pointer}
.rf-body{overflow-y:auto;padding:8px 20px 20px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.rf-quick{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:4px 0 6px}
.rf-tile{border:0;border-radius:18px;background:#F3F6F1;color:#0E351D;padding:14px 14px 13px;text-align:left;display:flex;flex-direction:column;gap:3px;cursor:pointer;font-family:inherit;min-height:68px}
.rf-tile b{font-size:15px;font-weight:700}
.rf-tile span{font-size:12.5px;color:#5B6B60;font-weight:500}
.rf-tile.on{background:#0E351D;color:#fff}
.rf-tile.on span{color:#B9E58C}
.rf-tile:disabled{opacity:.4;cursor:default}
.rf-g{border-top:1px solid #EDF1EA}
.rf-g:first-of-type{border-top:0}
.rf-gh{width:100%;display:flex;align-items:center;gap:10px;border:0;background:none;padding:18px 0 14px;cursor:pointer;color:#0E351D;font:800 16px 'Plus Jakarta Sans',system-ui,sans-serif;text-align:left}
.rf-gh span{flex:1}
.rf-gh em{font-style:normal;font-size:13px;font-weight:600;color:#3F8A00;white-space:nowrap}
.rf-chev{transition:transform .2s ease;flex:none;color:#5B6B60}
.rf-gh[aria-expanded="true"] .rf-chev{transform:rotate(180deg)}
.rf-gb{padding:0 0 18px}
.rf-cs{display:flex;flex-wrap:wrap;gap:8px}
.rf-c{min-height:40px;padding:0 14px;border:0;border-radius:999px;background:#F3F6F1;color:#0E351D;font:600 14px 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.rf-c.on{background:#0E351D;color:#fff}
.rf-c:disabled{opacity:.38;cursor:default}
.rf-n{font-weight:500;font-size:12.5px;color:#6E7D72;font-variant-numeric:tabular-nums}
.rf-kcv{font-size:20px;font-weight:800;letter-spacing:-.01em;margin:0 0 6px}
.rf-range{position:relative;height:36px;margin:0 2px}
.rf-range i{position:absolute;left:0;right:0;top:16px;height:4px;border-radius:4px;background:linear-gradient(90deg,#E3EADF var(--a),#5DBC01 var(--a),#5DBC01 var(--b),#E3EADF var(--b))}
.rf-range input{position:absolute;left:-2px;right:-2px;width:calc(100% + 4px);top:0;height:36px;margin:0;background:none;pointer-events:none;-webkit-appearance:none;appearance:none}
.rf-range input::-webkit-slider-thumb{-webkit-appearance:none;pointer-events:auto;width:28px;height:28px;border-radius:50%;background:#fff;border:3px solid #5DBC01;box-shadow:0 2px 6px rgba(14,53,29,.25);cursor:pointer}
.rf-range input::-moz-range-thumb{pointer-events:auto;width:22px;height:22px;border-radius:50%;background:#fff;border:3px solid #5DBC01;cursor:pointer}
.rf-range input::-webkit-slider-runnable-track{background:none}
.rf-ends{display:flex;justify-content:space-between;font-size:12px;color:#6E7D72;margin:0 0 12px}
.rf-find{display:flex;align-items:center;gap:8px;height:44px;border-radius:999px;background:#F3F6F1;padding:0 14px;margin:0 0 12px;color:#5B6B60}
.rf-find input,.rf-exi input{flex:1;min-width:0;border:0;background:none;outline:none;font:500 14.5px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D}
.rf-more{display:flex;gap:18px;margin:12px 0 0}
.rf-more button{border:0;background:none;padding:6px 0;color:#3F8A00;font:700 13.5px 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer}
.rf-sub{font-size:13.5px;font-weight:700;margin:14px 0 8px;color:#5B6B60}
.rf-seg{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;background:#F3F6F1;border-radius:999px;padding:4px}
.rf-seg button{border:0;background:none;border-radius:999px;min-height:38px;font:600 13px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D;cursor:pointer;white-space:nowrap;padding:0 2px}
.rf-seg button.on{background:#0E351D;color:#fff}
.rf-exi{display:flex;gap:8px;align-items:center;height:46px;border-radius:999px;background:#F3F6F1;padding:0 5px 0 16px;margin:12px 0 0}
.rf-exi button{border:0;border-radius:999px;background:#0E351D;color:#fff;font:700 13px 'Plus Jakarta Sans',system-ui,sans-serif;height:36px;padding:0 16px;cursor:pointer}
.rf-exi button:disabled{opacity:.35}
.rf-foot{display:flex;align-items:center;gap:12px;padding:12px 20px calc(14px + env(safe-area-inset-bottom,0px));background:#fff;box-shadow:0 -8px 24px -18px rgba(14,53,29,.4);border-radius:0}
.rf-reset{border:0;background:none;color:#0E351D;font:700 15px 'Plus Jakarta Sans',system-ui,sans-serif;padding:0 8px;min-height:48px;cursor:pointer}
.rf-reset:disabled{opacity:.35;cursor:default}
.rf-go{flex:1;min-height:52px;border:0;border-radius:999px;background:#5DBC01;color:#0E351D;font:800 15.5px 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer;transition:transform .12s ease}
.rf-go:active{transform:scale(.98)}
.rf-go:disabled{background:#E3EADF;color:#6E7D72;cursor:default}
.rf-c:focus-visible,.rf-tile:focus-visible,.rf-go:focus-visible,.rf-btn:focus-visible,.rf-on:focus-visible,.rf-gh:focus-visible{outline:3px solid #5DBC01;outline-offset:2px}`);
};
