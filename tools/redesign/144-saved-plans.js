// Every day/week plan is kept (last 12, synced) and listed in Saved meals and My plans; before, only the latest was stored
// and a restaurant plan came back only by typing the same name again.
module.exports = (p) => {
  p.one('function NtWeekPlan(props){', String.raw`async function ntWkPlans(){var L=[],seen={};for(var k of["wk-plans","wk-place","wk-plan"]){try{var v=JSON.parse(await ee(k)||"null");L=L.concat(Array.isArray(v)?v:v?[v]:[])}catch(e){}}
 return L.filter(function(w){return w&&w.made&&Array.isArray(w.days)&&w.days.length&&!seen[w.made]&&(seen[w.made]=1)}).sort(function(a,b){return a.made<b.made?1:-1})}
async function ntWkKeep(w){await te("wk-plans",JSON.stringify([w].concat((await ntWkPlans()).filter(function(x){return x.made!==w.made})).sort(function(a,b){return a.made<b.made?1:-1}).slice(0,12)))}
// wk-place and wk-plan are where older versions kept their one plan: clear it there too, or it would come back
async function ntWkDrop(made){var L=(await ntWkPlans()).filter(function(x){return x.made!==made});await te("wk-plans",JSON.stringify(L));
 for(var k of["wk-place","wk-plan"]){try{var o=JSON.parse(await ee(k)||"null");o&&o.made===made&&await te(k,"null")}catch(e){}}return L}
function NtWkSaved(pr){var h=React.createElement,S=React.useState(null),L=S[0],setL=S[1],D=React.useState(""),del=D[0],setDel=D[1];
 React.useEffect(function(){var live=!0;ntWkPlans().then(function(a){live&&setL(a)});return function(){live=!1}},[]);
 var V=(L||[]).filter(function(w){return!pr.placeOnly||w.place});if(!V.length)return null;
 return h("section",{"aria-label":"Day and week plans"},h("div",{className:"nv-sec"},h("h2",null,"Day and week plans")),h("div",{className:"rd-card rd-eo-list"},V.map(function(w){var nm=w.place||w.shop||"Meal plan",ln=w.days.length===7?"1 week":w.days.length+(w.days.length===1?" day":" days");
  return h("div",{key:w.made,className:"rd-row rd-eo-dish"},h("button",{type:"button",className:"rd-fs-tap rd-eo-open",style:{flex:1,minWidth:0},"aria-label":"Open plan "+nm+", "+ln,onClick:function(){pr.onOpen?pr.onOpen(w):(window.__ntPlan=w,window.ntGoFood("eatsmart"))}},
    h("div",{className:"rd-eo-name"},nm),h("div",{className:"rd-mut rd-eo-sub"},ln," · made ",new Date(w.made).toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"}))),
   del===w.made?h("button",{type:"button",className:"rd-ai-swap","aria-label":"Delete plan "+nm,onClick:function(){ntWkDrop(w.made).then(setL)}},"Delete?")
   :h("button",{type:"button",className:"nv-x","aria-label":"Remove plan "+nm,onClick:function(){setDel(w.made)}},"×"))})))}
function NtWeekPlan(props){`);
  p.one('WK=props.place?"wk-place":"wk-plan",', '');
  p.one('var w=JSON.parse(await ee(WK)||"null");w&&w.days&&w.days.length&&(!props.place||w.place===props.place)&&(', 'var same=function(s){return String(s||"").trim().toLowerCase()},w=(await ntWkPlans()).find(function(x){return props.open?x.made===props.open:same(x.place)===same(props.place)});w&&(');
  p.one('function save(w){setPlan(w);te(WK,JSON.stringify(w))}', 'function save(w){setPlan(w);ntWkKeep(w);window.ntToast&&window.ntToast("Saved. Find it in Shop › Saved meals")}');
  p.one('te(WK,JSON.stringify(w));return w', 'ntWkKeep(w);return w');

  // Saved meals (both tabs) and My plans list them
  p.one('title:"Saved meals",onBack:pr.onBack}),\n  L&&(L.length?', 'title:"Saved meals",onBack:pr.onBack}),h(NtWkSaved,{placeOnly:pr.tab==="out",onOpen:pr.onPlan}),\n  L&&L.length>0&&h("div",{className:"nv-sec"},h("h2",null,"Meals")),\n  L&&(L.length?');
  p.one('"Open any food in "+T[0]+" and tap Save. It will be here."', '"Open any food in "+T[0]+" and tap Save. It will be here. Day and week plans save on their own."');
  p.one('h("b",null,"Nothing saved yet")', 'h("b",null,"No single meals saved yet")');
  p.one('h("small",null,"Foods you saved to have again")', 'h("small",null,"Your meals, day and week plans")');
  p.one('React.createElement(NtSavedMeals,{tab:"shop",', 'React.createElement(NtSavedMeals,{tab:"shop",onPlan:openPlan,');
  p.one('React.createElement(NtSavedBuilds,null)', 'React.createElement(NtWkSaved,{onOpen:openPlan}),React.createElement(NtSavedBuilds,null)');
  p.one('if(t==="savedmeals")return', 'const openPlan=w=>{setMk(w),n(w.place?"mkplan":"weekshop")};if(t==="savedmeals")return');
  p.one('go:(m,sub,q)=>{n(m),', 'go:(m,sub,q)=>{setMk(""),n(m),');
  p.one('mkplan:"“"+mk+"”"', 'mkplan:"“"+(mk.place||mk)+"”"');
  p.one('NtWeekPlan,{key:mk,place:mk,', 'NtWeekPlan,{key:mk.made||mk,place:mk.place||mk,open:mk.made,');
  p.one('t==="weekshop"&&React.createElement(NtWeekPlan,{', 't==="weekshop"&&React.createElement(NtWeekPlan,{open:mk.made,');
};
