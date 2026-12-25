// Saved meals in Eating out and Shop: Save on any food keeps it (synced with the account, same list Recipes uses);
// each tab lists its own, tap to open, log, compare or remove.
module.exports = (p) => {
  p.one('function NtFfRow(pr){', String.raw`var NT_SV={out:["Eating out",/^(Eating out|Takeaway)/],shop:["Shop",/^(Shop|Picks|My day|Week)/]};
function ntSvTab(src){return["out","shop"].find(function(k){return NT_SV[k][1].test(String(src||""))})}
async function ntSvRemove(id){await te("ai-recipes",JSON.stringify((await ntAiList()).filter(function(x){return x.id!==id})));try{window.dispatchEvent(new CustomEvent("nt-ai-saved"))}catch(e){}}
function NtSavedMeals(pr){var h=React.createElement,T=NT_SV[pr.tab],S=React.useState(null),L=S[0],setL=S[1];
 React.useEffect(function(){var live=!0,g=function(){ntAiList().then(function(a){live&&setL(a.filter(function(x){return T[1].test(String(x.source||""))}))})};g();window.addEventListener("nt-ai-saved",g);return function(){live=!1;window.removeEventListener("nt-ai-saved",g)}},[]);
 return h("div",{className:"rd-eo nv"},h(NtBackBar,{label:T[0],title:"Saved meals",onBack:pr.onBack}),
  L&&(L.length?h("div",{className:"rd-card rd-eo-list"},L.map(function(x){return h("div",{key:x.id,className:"rd-row rd-eo-dish"},
    h("button",{type:"button",className:"rd-fs-tap rd-eo-open",style:{flex:1,minWidth:0},"aria-label":"Open "+x.n,onClick:function(){ntOpenFood({n:x.n,k:x.k,p:x.p,c:x.c,f:x.f,fib:x.fib,sug:x.sug,salt:x.salt,ing:x.ing,alg:x.alg,steps:x.steps,serv:x.serv,src:x.source,priceLabel:pr.tab==="out"?"Shop-bought version":"Price"})}},
     h("div",{className:"rd-eo-name"},x.n),h("div",{className:"rd-mut rd-eo-sub"},x.serv?x.serv+" · ":"",x.p,"g protein · ",x.c,"g carbs · ",x.f,"g fat")),
    h("div",{className:"rd-eo-kc"},h("b",null,x.k),h("small",null," kcal")),
    h("button",{type:"button",className:"nv-x","aria-label":"Remove "+x.n+" from saved",onClick:function(){ntSvRemove(x.id);window.ntToast&&window.ntToast("Removed from saved meals")}},"×"))}))
   :h("div",{className:"rd-card nv-scan"},h("b",null,"Nothing saved yet"),h("p",{className:"rd-mut"},"Open any food in "+T[0]+" and tap Save. It will be here."))))}
function NtSvRow(pr){var h=React.createElement;return h("button",{type:"button",className:"nv-lrow",onClick:pr.onClick},h("span",{className:"nv-ti sage"},ntNvI("list",20)),h("span",{className:"nv-lt"},h("b",null,"Saved meals"),h("small",null,"Foods you saved to have again")),h("span",{className:"nv-chev","aria-hidden":"true"},"›"))}
function NtFfRow(pr){`);
  p.one('tip:x.tip||"",ai:!0,source:src}}', 'tip:x.tip||"",serv:x.serv||"",alg:Array.isArray(x.alg)?x.alg:void 0,ai:!0,source:src}}');

  // food sheet: shows when it's already saved, tap again to remove
  p.one('save=async function(){if(done.save)return;await ntSaveAi({n:n,', `sv=function(o){setDone(function(d){return Object.assign({},d,o)})},save=async function(){
  if(done.save){if(done.sid){sv({save:0,sid:null});await ntSvRemove(done.sid);window.ntToast&&window.ntToast("Removed from saved")}return}
  sv({save:1});var R=await ntSaveAi({serv:f.serv,alg:f.alg||(f.rf?Object.entries(ntRfN(f.rf).alg).filter(function(x){return x[1]}).map(function(x){return x[0]}):void 0),n:n,`);
  p.one('f.src||"Saved food");setDone(function(d){return Object.assign({},d,{save:1})});window.ntToast&&window.ntToast("Saved to your recipes")}',
    'f.src||"Saved food");if(!R||!R._aiId){sv({save:0});window.ntToast&&window.ntToast("Couldn’t save it. Try again.");return}sv({sid:R._aiId});var tb=ntSvTab(f.src);window.ntToast&&window.ntToast(tb?"Saved. Find it in "+NT_SV[tb][0]+" › Saved meals":"Saved to your recipes")}');
  p.one('onClick:save,disabled:done.save},done.save?"✓ Saved":"Save")', 'onClick:save,disabled:!!done.save&&!done.sid,"aria-pressed":!!done.save},done.save?"✓ Saved":"Save")');
  p.one('s3=React.useState({}),done=s3[0],setDone=s3[1];\n React.useEffect(', 's3=React.useState({}),done=s3[0],setDone=s3[1];\n React.useEffect(function(){var live=!0;ntAiList().then(function(L){var x=L.find(function(y){return y.n===n&&y.source===f.src&&(y.serv||"")===(f.serv||"")});live&&x&&setDone(function(d){return d.save?d:Object.assign({},d,{save:1,sid:x.id})})});return function(){live=!1}},[]);\n React.useEffect(');

  // the option on each tab
  p.one(' if(pg==="scan")return h(NtMenuScan,', ' if(pg==="saved")return h(NtSavedMeals,{tab:"out",onBack:()=>setPg("home")});\n if(pg==="scan")return h(NtMenuScan,');
  p.one('h("small",null,"Use your camera"))),', 'h("small",null,"Use your camera"))),\n    h("div",{className:"nv-links"},h(NtSvRow,{onClick:()=>setPg("saved")})),');
  p.one('if(t==="home")return React.createElement(NtShopHome,', 'if(t==="savedmeals")return React.createElement(NtSavedMeals,{tab:"shop",onBack:()=>n("home")});if(t==="home")return React.createElement(NtShopHome,');
  p.one('row("list","blue","My plans & shopping lists","Saved meals and grocery lists"', 'h(NtSvRow,{onClick:function(){go("savedmeals")}}),row("list","blue","My plans & shopping lists","Saved plans and grocery lists"');
};
