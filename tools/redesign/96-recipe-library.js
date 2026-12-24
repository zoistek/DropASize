// 96-recipe-library: recipes from Supabase public.recipe_library (gate.js loadRecipeLib, cached in localStorage "ntreclib")
// join the Recipes tab (Et) and the Coach's meals pool (cmD().recipes + fd), with their jsDelivr photo, diet flags and allergens.
// No rows / offline with no cache -> nothing changes.
module.exports = (p) => {
  const LIB = String.raw`/*ntRecLib{*/var NT_RL={rows:null,done:null};
function ntRecLibRows(){if(Array.isArray(window.ntRecLib))return window.ntRecLib;if(NT_RL.rows===null){try{var v=JSON.parse(localStorage.getItem("ntreclib")||"[]");NT_RL.rows=Array.isArray(v)?v:[]}catch(e){NT_RL.rows=[]}}return NT_RL.rows}
var NT_RL_HUE={Indian:"#F3C77A",British:"#C9DDB4",Italian:"#F2B6A0",Mediterranean:"#BFE0C8","Middle Eastern":"#EBCB9B",Mexican:"#F5B88A",Chinese:"#F1A99B",Japanese:"#C8D8EE",Korean:"#F4B4B4",Thai:"#CDE6B0"},
NT_RL_EMO=[[/porridge|oat|congee|muesli|granola|bircher|chia/,"\u{1F963}"],[/pancake|crepe|waffle|dosa|chilla|cheela/,"\u{1F95E}"],[/omelette|frittata|egg|shakshuka|bhurji|scramble/,"\u{1F373}"],[/smoothie|lassi|shake/,"\u{1F964}"],[/salad/,"\u{1F957}"],[/curry|dal\b|daal|masala|korma|tikka/,"\u{1F35B}"],[/noodle|ramen|udon|soba|pho\b/,"\u{1F35C}"],[/soup|stew|broth/,"\u{1F372}"],[/taco|burrito|quesadilla|wrap|fajita/,"\u{1F32F}"],[/toast|sandwich|bagel|muffin|bread|pitta|flatbread|bun/,"\u{1F96A}"],[/pasta|spaghetti|penne|lasagne|gnocchi/,"\u{1F35D}"],[/yoghurt|yogurt|parfait|skyr/,"\u{1F368}"],[/rice|bowl|bibimbap|donburi|poke|onigiri/,"\u{1F35A}"]],
NT_RL_M=/\b(chicken|beef|pork|lamb|mutton|turkey|bacon|ham|gammon|sausages?|chorizo|salami|duck|venison|steak|veal|mince|meatballs?)\b/i,NT_RL_VM=/quorn|soya|soy|vegan|plant|tofu|veggie/i,
NT_RL_F=/\b(fish|salmon|tuna|cod|haddock|mackerel|sardines?|anchov\w*|prawns?|shrimps?|crab|lobster|mussels?|squid|scallops?|seabass|sea bass|trout|tilapia|pollock|basa|hake|kippers?|seafood)\b/i;
function ntRecLibMap(row){var d=row.data,n=String(d.name||row.id),low=n.toLowerCase(),ings=d.ingredients.filter(function(i){return i&&i.name&&Number(i.g)>0}),alg=Array.isArray(d.allergens)?d.allergens.map(String):[],diet=String(d.diet||row.diet||""),
 names=ings.map(function(i){return String(i.name)}),isM=function(x){return NT_RL_M.test(x)&&!NT_RL_VM.test(x)},meat=names.some(isM),fish=names.some(function(x){return NT_RL_F.test(x)})||alg.indexOf("fish")>=0||alg.indexOf("shellfish")>=0,flags=[];
 if(diet==="Non-veg"){meat&&flags.push("meat");fish&&flags.push("fish");flags.length||flags.push("meat")}
 alg.indexOf("dairy")>=0&&flags.push("dairy");alg.indexOf("eggs")>=0&&flags.push("egg");alg.indexOf("gluten")>=0&&flags.push("gluten");
 names.some(function(x){return /onion|garlic|leek|shallot|chive/i.test(x)})&&flags.push("og");names.some(function(x){return /potato|carrot|beetroot|radish|turnip|parsnip|ginger|swede|yam|cassava|onion|garlic/i.test(x)})&&flags.push("root");
 var e=(NT_RL_EMO.find(function(x){return x[0].test(low)})||[0,row.meal==="Breakfast"?"\u{1F373}":"\u{1F37D}️"])[1],R=function(x){return Math.round(Number(x)||0)},
 base={k:0,p:0,c:0,f:0},fd=[];ings.forEach(function(i){var g=Number(i.g);base.k+=(+i.kcal100||0)*g/100;base.p+=(+i.p100||0)*g/100;base.c+=(+i.c100||0)*g/100;base.f+=(+i.f100||0)*g/100;
  fd.push([String(i.name),{g:"Library",d:isM(i.name)?"Meat":NT_RL_F.test(i.name)?"Fish":diet==="Vegan"?"Vegan":"Vegetarian",p:+i.p100||0,c:+i.c100||0,f:+i.f100||0,k:+i.kcal100||0}])});
 var steps=(Array.isArray(d.steps)?d.steps:[]).map(String),meal=String(d.meal||row.meal||"Lunch"),cu=String(d.cuisine||row.cuisine||""),
 r={id:row.id,n:n,e:e,meal:meal,cuisine:cu,mins:R(d.mins)||20,k:R(d.kcal),p:R(d.protein),c:R(d.carbs),f:R(d.fat),flags:flags,hue:NT_RL_HUE[cu]||"#C7E3CF",
  ing:ings.map(function(i){return i.g+(/\b(water|milk|juice|stock|broth)\b/i.test(i.name)?"ml ":"g ")+i.name}),steps:steps,tags:Array.isArray(d.tags)?d.tags.map(String):[],alg:alg,lib:1};
 // the photo only shows once it has loaded (ntPhoto); offline the emoji stays
 Object.defineProperty(r,"img",{get:function(){return typeof ntPhoto=="function"?ntPhoto(row.id):""},enumerable:!1});
 return{r:r,c:{id:row.id,cu:cu,m:meal,d:diet,n:n,how:steps.join(" "),steps:steps,ing:ings.map(function(i){return[String(i.name),Number(i.g)]}),nut:Object.fromEntries(fd),base:base,cl:base.c*4<=base.k*.2?"Low carb":void 0,alg:alg,lib:1},fd:fd}}
function ntRecLibSync(){var rows=ntRecLibRows();if(NT_RL.done===rows)return;NT_RL.done=rows;var c=window.ntCoach||{},cr=c.recipes||cmData.recipes,fd=c.fd||cmData.fd;
 [Et,cr].forEach(function(a){for(var i=a.length-1;i>=0;i--)a[i]&&a[i].lib&&a.splice(i,1)});
 rows.forEach(function(row){try{if(!row||!/^R\d{3,6}$/.test(row.id)||!row.data||!Array.isArray(row.data.ingredients)||Et.some(function(x){return x.id===row.id}))return;
  var x=ntRecLibMap(row);if(/^https:\/\//.test(row.photo||""))NT_LIB_PH[row.id]=row.photo;Et.push(x.r);cr.push(x.c);x.fd.forEach(function(f){fd[f[0]]||(fd[f[0]]=f[1])})}catch(e){}})}
window.ntRecLibMap=ntRecLibMap;/*}ntRecLib*/`;
  // inside the app bundle scope (next to CoachMeals) so cmData and Et are reachable
  p.one('function CoachMeals(){', LIB + '\nfunction CoachMeals(){');

  // photos: library ids get their own URL from the row (no embedded list needed)
  p.one('NT_IMG={};', 'NT_IMG={},NT_LIB_PH={};');
  p.one('+id+".jpg":""}function ntPhoto', '+id+".jpg":NT_LIB_PH[id]||""}function ntPhoto');

  // merge before rendering; re-render when fresh rows arrive
  const HOOK = (st, ef) => `typeof ntRecLibSync=="function"&&ntRecLibSync();const[,ntRL]=${st}(0);${ef}(()=>{const f=()=>{typeof ntRecLibSync=="function"&&ntRecLibSync();ntRL(x=>x+1)};window.addEventListener("nt-reclib",f);return()=>window.removeEventListener("nt-reclib",f)},[]);`;
  p.one('function na({go:t}={}){', 'function na({go:t}={}){' + HOOK('p', 'ye'));
  p.one('function CoachMeals(){', 'function CoachMeals(){' + HOOK('cmState', 'cmEffect'));

  // library recipes use their own per-100g values (c.nut); a same-named built-in food in fd keeps its own numbers
  p.one('const f=cmD().fd[r];f&&(n+=', 'const f=t.nut&&t.nut[r]||cmD().fd[r];f&&(n+=');
  p.one('a=o.some(f=>(cmD().fd[f]||{}).d==="Meat")', 'a=o.some(f=>(t.nut&&t.nut[f]||cmD().fd[f]||{}).d==="Meat")');

  // FR-13: the row's allergens field counts too (diet + allergy text vs. dairy/eggs/gluten/nuts/...)
  p.one('if(!t.trim()||t.trim()==="no restrictions")return!0;',
    'if(!t.trim()||t.trim()==="no restrictions")return!0;if(r&&Array.isArray(r.alg)){const AL={dairy:/dairy|lactose|milk|vegan/,eggs:/egg|vegan|jain|swaminarayan/,gluten:/gluten|coeliac|celiac|wheat/,nuts:/\\bnut|tree nut/,peanuts:/peanut|\\bnut/,soy:/\\bsoy/,sesame:/sesame/,fish:/\\bfish\\b|vegetarian|vegan|jain|swaminarayan/,shellfish:/shellfish|kosher|\\bfish\\b|vegetarian|vegan|jain|swaminarayan/,mustard:/mustard/,celery:/celery/};if(r.alg.some(a=>AL[a]&&AL[a].test(t)))return!1}');
};
