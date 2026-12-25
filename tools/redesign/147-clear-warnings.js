// Warnings say exactly why a food doesn't suit this person: the ingredient behind each diet or allergy problem and how far
// over today's calories it goes. Shown on recipe and meal cards, opened recipes and the food pop-up (shop, eating out, own recipes).
// Also fixes the checks: prawns are no longer "fish" (or salmon "shellfish"), hidden allergens (pesto, hummus, gochujang, satay)
// are caught, oats and seitan always count as gluten, and saved/AI recipes without tags get their meat checked.
module.exports = (p) => {
  // --- checks
  p.one('nuts:/almond|cashew|walnut|pecan|pistachio|hazelnut|macadamia|brazil nut|\\bnuts?\\b/,peanuts:/peanut/,soy:/\\bsoy|tofu|edamame|tempeh|miso/,sesame:/sesame|tahini/',
    'nuts:/almond|cashew|walnut|pecan|pistachio|hazelnut|macadamia|brazil nut|\\bnuts?\\b|pesto/,peanuts:/peanut|groundnut|satay/,soy:/\\bsoy|tofu|edamame|tempeh|\\bmiso\\b|tamari|teriyaki|hoisin|gochujang/,sesame:/sesame|tahini|hummus|houmous|halva/');
  p.one('fish:/\\bfish|salmon|', 'fish:/\\bfish|sea ?bass|halibut|kipper|salmon|');
  p.one('shellfish:/prawn|shrimp|', 'shellfish:/shellfish|seafood|prawn|shrimp|');
  p.one('NT_RF_KC=[[50,300', String.raw`NT_RF_VEGM=/\b(soya|soy|vegan|quorn|veggie|vegetarian|plant|meat[- ]?free|mycoprotein|jackfruit|tofu|seitan)\b/,NT_RF_GLU=/\b(wheat|barley|rye|couscous|bulgur|seitan|oats|semolina|soy sauce)\b/,
NT_RF_KC=[[50,300`);
  // plant milks, nut butters and gluten-free flours aren't dairy or gluten (one place, also used to name the ingredient)
  const CL = String.raw`.replace(/\b(coconut|almond|oat|soy|soya|rice|cashew|vegan|dairy-free|plant)[ -](milk|yoghurt|yogurt|cream|cheese|butter)/g," ").replace(/\b(peanut|almond|cashew|nut|cocoa|shea)[ -]?butter|butter ?beans?|butternut|cream crackers?|cream of tartar|gluten-free [a-z]+|rice noodles?|(rice|gram|corn|coconut|almond|chickpea|buckwheat) ?flour|cornflour|besan/g," ")`;
  p.one('ingS=ing' + CL, 'ingS=ntRfCl(ing)');
  p.one('function ntRfN(x){', 'function ntRfCl(s){return s' + CL.replace('|shea)', '|shea|sunflower seed|hazelnut)') + '}\nfunction ntRfMeat(i){return NT_RF_MEATRX.test(i)&&!NT_RF_VEGM.test(i)}\nfunction ntRfN(x){');
  p.one('.join(" | ").toLowerCase(),dg=String(', '.join(" | ").toLowerCase()||String(o.n||x.n||"").toLowerCase(),dg=String(');
  p.one('mF=NT_RF_MEATRX.test(ing),', 'mF=ing.split(" | ").some(ntRfMeat),');
  p.one(':/non/i.test(dg)&&(mF||!fF),', ':dg?/non/i.test(dg)&&(mF||!fF):mF,');
  p.one('has=function(a){return alg.indexOf(a)>=0||fl.indexOf({eggs:"egg",shellfish:"fish"}[a]||a)>=0||',
    'has=function(a){return alg.indexOf(a)>=0||a!=="shellfish"&&fl.indexOf(a==="eggs"?"egg":a)>=0&&!(a==="fish"&&NT_RF_ALGRX.shellfish.test(ing)&&!NT_RF_ALGRX.fish.test(ing))||a==="gluten"&&NT_RF_GLU.test(ingS)||');

  // --- reasons
  p.span('function ntRfWarn(r,k){', '/*}ntPref*/', String.raw`var NT_RF_BAD={Vegetarian:["meat","fish","shellfish"],Vegan:["meat","fish","shellfish","dairy","eggs","honey"],Pescatarian:["meat"],Halal:["pork","alcohol","meat"],Jain:["meat","fish","shellfish","eggs","og","root","honey"],Swaminarayan:["meat","fish","shellfish","eggs","og"],Kosher:["pork","shellfish"],"Dairy-free":["dairy"],"Gluten-free":["gluten"]},
NT_RF_RX={honey:/honey/,og:/onion|garlic|leek|shallot|chive/,root:/potato|carrot|beetroot|radish|turnip|parsnip|swede|ginger|mushroom/,pork:/\b(pork|bacon|ham|gammon|chorizo|salami|pancetta|prosciutto|lard|gelatine?)\b/,alcohol:/\b(wine|beer|rum|sherry|brandy)\b/};
// the ingredients (short names, at most 3) that bring in meat, dairy, peanuts...
function ntRfHit(n,a){var rx=NT_RF_ALGRX[a]||NT_RF_RX[a]||NT_RF_INGRX[a],out=[];
 n.ing.split(" | ").forEach(function(i){var c=a==="dairy"||a==="gluten"||a==="eggs"?ntRfCl(i):i;if(a==="meat"?!ntRfMeat(i):!rx.test(c)&&!(a==="gluten"&&NT_RF_GLU.test(c)))return;
  if(a==="pork"&&NT_RF_VEGM.test(i))return;var s=i.replace(/^[\s\d.,\/½¼¾-]*(g|kg|ml|l|tbsp|tsp|x)?\s+(of\s+)?(?=\S)/,"").split(/,| \(|;/)[0].trim();s=s.replace(/^\d+% /,"");s&&out.indexOf(s)<0&&out.push(s)});var o2=out.filter(function(s){return s!==n.nm});return(o2.length?o2:out).slice(0,3)}
function ntRfAnd(L){return L.length<2?L.join(""):L.slice(0,-1).join(", ")+" and "+L[L.length-1]}
// what in this food goes against the user's own answers; k = kcal of the portion shown (null = leave calories out)
function ntRfWarn(r,k){var n=ntRfN(r);if(!n)return[];n.nm=String(r.n||r.name||"").toLowerCase().trim();var P=ntRfPref(),W=[],diets=P.diet.slice();try{/kosher/i.test((JSON.parse(localStorage.getItem("nt:profile")||"{}")||{}).diet||"")&&"Kosher"in n.diet&&diets.push("Kosher")}catch(e){}
 P.ex.forEach(function(a){if(!n.alg[a])return;var L=(NT_RF_ALG.find(function(x){return x[0]===a})||[0,a])[1].toLowerCase(),h=ntRfHit(n,a),hid=h.length&&h.every(function(x){return/pesto|hummus|houmous|gochujang|teriyaki|hoisin|satay|halva/.test(x)});
  W.push(!h.length?"Listed as containing "+L+". You told us to avoid it.":h.length===1&&h[0]===L?"Contains "+L+", which you told us to avoid.":(hid?"May contain ":"Contains ")+L+" ("+ntRfAnd(h)+"), which you told us to avoid.")});
 P.exi.forEach(function(w){n.ing.indexOf(w)>=0&&W.push("Contains "+w+", which you told us to avoid.")});
 diets.forEach(function(d){if(n.diet[d])return;var h=[];(NT_RF_BAD[d]||[]).forEach(function(a){ntRfHit(n,a).forEach(function(x){h.indexOf(x)<0&&h.push(x)})});h=h.length||d!=="Vegetarian"?h.slice(0,4):ntRfHit(n,"eggs");var N=/^(Halal|Jain|Swaminarayan|Kosher)$/.test(d)?d:d.toLowerCase();
  W.push(!h.length?"We can't confirm this is "+N+". Check the ingredients first.":d==="Halal"&&!ntRfHit(n,"pork").length&&!ntRfHit(n,"alcohol").length?"May not be Halal: only if the "+ntRfAnd(h)+" is Halal.":"Not "+N+": it has "+ntRfAnd(h)+".")});
 if(k!==null){var kc=Math.round(k!==void 0&&isFinite(+k)?+k:n.k),l=P.kc&&P.kc[1];P.kc&&kc>l&&W.push(l>0?"Over your calories: "+kc+" kcal is "+(kc-l)+" more than the "+l+" kcal you have left today.":"Over your calories: you have 0 kcal left today and this adds "+kc+" kcal.")}
 return W}
// anything opened in the food pop-up, with what we know about restaurant dishes and an honest note when we don't
function ntFoodWarn(f){var L=!(f.ing||[]).length&&!Array.isArray(f.alg),row=L&&f.src==="Eating out"&&typeof ntOut!=="undefined"&&ntOut.find(function(r){return r[2]===f.n}),
 W=ntRfWarn(row?ntEoObj(row):ntFfObj(f),f.src==="Week"||ntFNum(f.k)==null?null:ntFNum(f.k)),P=ntRfPref(),a=P.ex.map(function(x){return(NT_RF_ALG.find(function(y){return y[0]===x})||[0,x])[1].toLowerCase()}).concat(P.exi);
 L&&!row&&a.length&&W.push("We don't have the ingredient list. Check it for "+ntRfAnd(a)+" before eating.");return W}
function NtRfWarn(pp){var W=pp.w||ntRfWarn(pp.r,pp.k);if(!W.length)return null;var ce=React.createElement,al=W.some(function(w){return/^(Contains|May contain|Listed)/.test(w)});
 return ce("div",{className:"rf-warn",role:"alert"},ce("div",{className:"rf-warn-h"},ce("svg",{width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},ce("path",{d:"M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"})),al?"Not safe for you":"Not a good fit for you"),
  ce("ul",null,W.map(function(w){return ce("li",{key:w},w)})))}
// one short line on a card; the opened recipe lists every reason
function NtRfLine(pp){var W=ntRfWarn(pp.r,pp.k);if(!W.length)return null;return React.createElement("div",{className:"rf-line"},W[0].replace(/, which you told us to avoid\.$|\. You told us to avoid it\.$/,"").replace(/^Over your calories: (\d+) kcal is (\d+) more than.*/,"$2 kcal over what you have left").replace(/^Over your calories:.*/,"No calories left today").replace(/^We can't confirm this is (\S+)\..*/,"Not confirmed $1").replace(/\.$/,"")+(W.length>1?" +"+(W.length-1)+" more":""))}
/*}ntPref*/`);

  // --- where they show
  p.one('React.createElement("b",null,ntKcal(t))," \\xB7 ",ntProt(t)))}function _e(', 'React.createElement("b",null,ntKcal(t))," \\xB7 ",ntProt(t)),React.createElement(NtRfLine,{r:t,k:+(t.k!=null?t.k:t.kcal)||0}))}function _e(');
  p.one('ce("div",{className:"rd-cm-meta"},Math.round(ne.k)," kcal \\xB7 ",Math.round(ne.p),"g"))),sheet)', 'ce("div",{className:"rd-cm-meta"},Math.round(ne.k)," kcal \\xB7 ",Math.round(ne.p),"g"),!done&&ce(NtRfLine,{r:w,k:ne.k}))),sheet)');
  p.one('ce("div",{className:"rd-cm-rt"},kick,ce("div",{className:"rd-cm-mt"},w.n),meta)', 'ce("div",{className:"rd-cm-rt"},kick,ce("div",{className:"rd-cm-mt"},w.n),meta,!done&&ce(NtRfLine,{r:w,k:ne.k}))');
  p.one('ce("b",null,ow.k)," kcal \\xB7 ",ce("b",null,ow.p,"g")," protein"))', 'ce("b",null,ow.k)," kcal \\xB7 ",ce("b",null,ow.p,"g")," protein"),!lg&&ce(NtRfLine,{r:ntFfObj(ow),k:ow.k}))');
  p.one('h("div",{className:"rd-fs-mac"}', 'h(NtRfWarn,{w:ntFoodWarn(f)}),h("div",{className:"rd-fs-mac"}');
  p.css(String.raw`.rf-line{margin-top:4px;color:#B42318;font-family:'Plus Jakarta Sans',system-ui,sans-serif;font-size:12px;line-height:1.35;font-weight:700;text-align:left}`);
};
