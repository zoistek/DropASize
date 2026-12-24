// Meals + Recipes show every recipe. The user's sign-up answers (diet, allergies, cuisines) and calories left today
// become the default filter each time the tab opens; they can untick any of it. Opening a recipe that breaks one of
// them shows a red warning (not vegan, contains peanuts, over the calories left today...).
module.exports = (p) => {
  const CODE = String.raw`/*ntPref{*/
function ntRfPref(){var pr={};try{pr=JSON.parse(localStorage.getItem("nt:profile")||"{}")||{}}catch(e){}
 var f=Object.assign({},NT_RF0,{diet:[],ex:[],exi:[],cu:[]}),d=String(pr.diet||"").toLowerCase(),
 dm=[["swaminarayan","Swaminarayan"],["jain","Jain"],["vegan","Vegan"],["vegetarian","Vegetarian"],["pescatarian","Pescatarian"],["halal","Halal"],["dairy-free","Dairy-free"],["gluten-free","Gluten-free"]].find(function(x){return d.indexOf(x[0])>=0});
 dm&&f.diet.push(dm[1]);d.indexOf("no eggs")>=0&&f.ex.push("eggs");
 var AM=[[/dairy|lactose|milk/,"dairy"],[/gluten|wheat|coeliac|celiac/,"gluten"],[/peanut/,"peanuts"],[/shellfish|crustacean|prawn|shrimp/,"shellfish"],[/\bnuts?\b|tree ?nut|almond|cashew|walnut/,"nuts"],[/\beggs?\b/,"eggs"],[/fish/,"fish"],[/\bsoy/,"soy"],[/sesame/,"sesame"],[/mustard/,"mustard"],[/celery/,"celery"]];
 String(typeof ntAllergyNow=="function"?ntAllergyNow():"").toLowerCase().split(",").forEach(function(a){a=a.trim();if(!a||a==="none")return;
  var m=AM.find(function(x){return x[0].test(a)});m?f.ex.indexOf(m[1])<0&&f.ex.push(m[1]):a.length>2&&f.exi.indexOf(a)<0&&f.exi.push(a)});
 (Array.isArray(pr.cuisines)?pr.cuisines:[]).forEach(function(c){NT_RF_CU.indexOf(c)>=0&&f.cu.indexOf(c)<0&&f.cu.push(c)});
 var left=typeof ntKcalLeft=="function"?ntKcalLeft():null;left!=null&&(f.kc=[0,left,"left"]);return f}
// what in this recipe goes against the user's own answers; k = kcal of the portion shown
function ntRfWarn(r,k){var n=ntRfN(r);if(!n)return[];var P=ntRfPref(),W=[];
 P.diet.forEach(function(d){n.diet[d]||W.push(d==="Halal"?"This food may not be halal":"This food isn't "+d.toLowerCase())});
 P.ex.forEach(function(a){n.alg[a]&&W.push("This food contains "+((NT_RF_ALG.find(function(x){return x[0]===a})||[0,a])[1]).toLowerCase())});
 P.exi.forEach(function(w){n.ing.indexOf(w)>=0&&W.push("This food contains "+w)});
 var kc=Math.round(k!=null&&isFinite(+k)?+k:n.k);P.kc&&kc>P.kc[1]&&W.push("This food is "+kc+" kcal. That's more than the "+P.kc[1]+" kcal you have left today.");return W}
function NtRfWarn(pp){var W=ntRfWarn(pp.r,pp.k);if(!W.length)return null;var ce=React.createElement;
 return ce("div",{className:"rf-warn",role:"alert"},ce("div",{className:"rf-warn-h"},ce("svg",{width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},ce("path",{d:"M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"})),"Doesn't match your preferences"),
  ce("ul",null,W.map(function(w){return ce("li",{key:w},w)})))}
/*}ntPref*/`;
  p.one('/*}ntRf*/', '/*}ntRf*/' + CODE);
  p.one('function ntRfKcLabel(kc){return ', 'function ntRfKcLabel(kc){if(kc[2]==="left")return"Fits my "+kc[1]+" kcal left";return ');

  // Recipes: every recipe, preferences as the default filter (reset each time), no hidden calorie cap
  p.one('[rf,setRf]=p(()=>ntRfLoad())', '[rf,setRf]=p(()=>ntRfPref())');
  p.one('rfB=E.filter(k=>(LLr==null||!!X||ntRfOn(rf)||!(+k.k>LLr))&&', 'rfB=G.filter(k=>');
  p.one('NtRecFilter,{list:E.filter(', 'NtRecFilter,{list:G.filter(');
  p.one('React.createElement("div",{style:{borderRadius:26,background:"#FFFFFF",padding:"24px 20px 20px",marginBottom:12,position:"relative",overflow:"hidden"}}',
    'React.createElement(NtRfWarn,{r:k,k:+(k.k!=null?k.k:k.kcal)||0}),React.createElement("div",{style:{borderRadius:26,background:"#FFFFFF",padding:"24px 20px 20px",marginBottom:12,position:"relative",overflow:"hidden"}}');

  // the green "Fits your diet" pill agrees with the warning
  p.one(':Kt(k,O),L=q[k.id],ae=P.ratings[k.id]', ':Kt(k,O),U2=U&&!ntRfWarn(k).some(w=>!/ kcal/.test(w)),L=q[k.id],ae=P.ratings[k.id]');
  p.one('background:U?e.leafLight:"#FBE9E7",color:U?e.leaf:e.berryDark}},U?"\\u2713 Fits your diet"', 'background:U2?e.leafLight:"#FBE9E7",color:U2?e.leaf:e.berryDark}},U2?"\\u2713 Fits your diet"');

  // Meals: same defaults; All recipes and each slot draw from every recipe, the old diet/cuisine pick is only a fallback
  p.one('cmState(()=>ntRfLoad("coach-filters"))', 'cmState(()=>ntRfPref())');
  p.one('fitsB=G.filter(w=>L(w)).map(', 'fitsB=cmD().recipes.map(');
  p.one('for(const N of[G,O])N.forEach(w=>{w.m===q&&!seen[w.id]&&(seen[w.id]=1,P.push(w))});let Q=P.filter(L);Q.length||(Q=P);return Q.map(',
    'cmD().recipes.forEach(w=>{w.m===q&&!seen[w.id]&&(seen[w.id]=1,P.push(w))});return P.map(');
  p.one('const F=ntRfApply(cfAll(q),rfDay).map(w=>w.__w);',
    'const A0=cfAll(q);let F0=ntRfApply(A0,rfDay);F0.length||!rfDay.cu.length||(F0=ntRfApply(A0,Object.assign({},rfDay,{cu:[]})));F0.length||(F0=A0.filter(w=>G.includes(w.__w)||O.includes(w.__w)));const F=F0.map(w=>w.__w);');
  p.one('kick,ce("h2",{className:"rd-cm-st2"},w.n),meta,notes,', 'ce(NtRfWarn,{r:w,k:ne.k}),kick,ce("h2",{className:"rd-cm-st2"},w.n),meta,notes,');
  // the old Diet / cuisine chips are replaced by the filter's own chips (untick to see everything)
  p.one('ce(NtRfBtn,{n:ntRfCnt(cmRf),full:!0,onClick:()=>setCmRfO(!0)}),ce("button",{className:"rd-chip"+(g?" on":"")',
    'ce(NtRfBtn,{n:ntRfCnt(cmRf),full:!0,onClick:()=>setCmRfO(!0)}),ce(NtRfBar,{f:cmRf,set:setCmRf}),ce("button",{className:"rd-chip"+(g?" on":"")');

  p.css(String.raw`.rf-warn{background:#FDECEC;border:2px solid #D92D20;border-radius:18px;padding:14px 16px;margin:0 0 14px;color:#7A1810;font-family:'Plus Jakarta Sans',system-ui,sans-serif}
.rf-warn-h{display:flex;align-items:center;gap:8px;font-weight:800;font-size:15px;color:#B42318}
.rf-warn ul{margin:8px 0 0;padding:0 0 0 30px;font-size:14px;line-height:1.45;font-weight:600}
.rd-cm-filt .rd-chips>.rd-chip,.rd-cm-filt .rd-cm-vr,.rd-cm-diets,.rd-cm .rf-row{display:none!important}
.rd-cm-filt .rd-chips{flex-wrap:nowrap;align-items:center;overflow:hidden}
.rd-cm-filt .rf-bar{margin:0;flex:1;min-width:0}`);
};
