// 121 Train v4: the client's Train design (tools/redesign/train4/design.html, kept as delivered) replaces the Train tab.
// It runs in a same-origin iframe (its globals and CSS stay out of the app) and talks to the app through
// window.ntTrainHost (bridge.js inside the iframe): exercise photos, our workout library, today's Formula
// session, logging into workout-sessions/move-diary (ki), the account button. The old Train stays mounted,
// hidden, to compute today's Formula session; it is shown again for plan setup and "Your Formula".
const fs = require('fs'), path = require('path');
module.exports = (p) => {
  const dir = path.join(__dirname, 'train4');
  const design = fs.readFileSync(path.join(dir, 'design.html'), 'utf8');
  const bridge = fs.readFileSync(path.join(dir, 'bridge.js'), 'utf8');
  if (!design.includes('</body>')) throw new Error('rd 121: design.html has no </body>');
  const doc = design.replace('</body>', '<script>' + bridge.replace(/<\/script/gi, '<\\/script') + '</script></body>');
  // the iframe document, as a JS string in its own script tag (no </script> inside)
  const lit = JSON.stringify(doc).replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  p.one('</head>', '<script>window.NT_T4_HTML=' + lit + ';</script>\n<style id="nt-t4">.nt-t4{position:fixed;left:var(--nt-t4-l,0px);width:var(--nt-t4-w,100%);top:var(--nt-t4-top,0px);bottom:var(--nt-t4-nav,66px);z-index:50;background:#f6f7f1;padding-top:var(--nt-t4-pad,env(safe-area-inset-top))}.nt-t4 iframe{display:block;width:100%;height:100%;border:0;background:#f6f7f1}.nt-t4-old{display:none}.nt-t4-back{margin:8px 0 4px}.nt-t4-man{position:fixed;inset:0;z-index:90;background:#f6f7f1;overflow:auto;padding:calc(env(safe-area-inset-top) + 12px) 16px 24px}</style>\n</head>');

  // today's Formula session, from the old Train (hidden) for the new hero
  const TODAY = `;try{var ntT4n={plan:!0,week:C.week,weeks:C.bw,block:C.block,done:xe(_),where:t.a&&t.a.place==="gym"?"Gym":t.a&&t.a.place==="home"?"Home":"",raw:We||null,
 w:We?{id:We.id,name:We.n,type:"Formula",sub:"Week "+C.week+" of "+C.bw,time:String(We.mins||30),focus:"Formula",level:"",items:ntT4Items(We),liss30:We.focus==="walk",startsOn:We.coachCustom&&t.start&&ntDay()<t.start?t.start:""}:null},ntT4s=JSON.stringify([ntT4n.week,ntT4n.weeks,ntT4n.done,ntT4n.where,ntT4n.w]);
 if(window.__ntT4s!==ntT4s){window.__ntT4s=ntT4s;window.ntTrainToday=ntT4n;setTimeout(function(){window.dispatchEvent(new Event("nt-train-today"))},0)}}catch(e){}`;
  p.one('return ce("div",null,ce("div",{className:"rd-card rd-ink rd-train-today"}', TODAY + 'return ce("div",null,ce("div",{className:"rd-card rd-ink rd-train-today"}');

  const HOST = String.raw`/*ntTrain4{*/
function ntT4Img(n){try{var a=ntArt(n)||ntArt(String(n||"").replace(/\s*\((left|right|each side)\)\s*$/i,""));if(!a)return null;var u=function(f){return f?NtTraining.imageUrl(/^https:\/\//.test(f)?f:window.NT_SITE+"exercises/"+f+".webp"):null},b=u(a[0]);return b?[b,u(a[1])||b]:null}catch(e){return null}}
function ntT4Items(w){var x=xt(w),out=[],M={Arms:"Biceps"},Q={"No kit":"Bodyweight",Dumbbells:"Dumbbell",Gym:"Machine",Chair:"Bodyweight"},
 add=function(i,sets,rest){if(!i||i.isRest||!i.n)return;var s=+i.s||0,q=ntEquip(i.n,i.eq);if(i.each&&s&&!i.side){add(Object.assign({},i,{side:"left"}),sets,rest);add(Object.assign({},i,{side:"right"}),sets,rest);return}out.push({n:i.n,name:i.n+(i.side?" ("+i.side+")":i.each?" (each side)":""),sets:sets||1,reps:s||jt(i.r)||10,kg:+i.kg||0,rest:rest==null?0:+rest||0,tempo:i.tempo?String(i.tempo).replace(/-/g,"\u2013"):"",cue:i.cue||i.why||"",metric:s?"time":"strength",img:ntT4Img(i.n),muscle:M[ntMuscle(i.n,i.pat)]||ntMuscle(i.n,i.pat),equipment:Q[q]||q})};
 x.warm.forEach(function(i){add(i,1,0)});x.ex.forEach(function(i){add(i,i.sets,i.rest)});(x.fin||[]).forEach(function(i){add(i,2,15)});x.cool.forEach(function(i){add(i,1,0)});return out}
window.ntTrainHost={
 img:function(names){return names.map(ntT4Img)},
 photo:function(f){try{return NtTraining.imageUrl(window.NT_SITE+"train/"+f+".webp")}catch(e){return null}},
 sessions:function(){return ie("workout-sessions",[]).then(function(ss){return(Array.isArray(ss)?ss:[]).map(function(s){return Object.assign({},s,{sets:(s.sets||[]).map(function(x){return Object.assign({},x,{muscle:ntMuscle(x.n)})})})})})},
 today:function(){return window.ntTrainToday||{plan:!1}},
 workouts:function(){var F={full:"Full body",mobility:"Stretching",lower:"Lower body",upper:"Upper body",core:"Core",glutes:"Glutes",cardio:"Cardio",walk:"LISS",abs:"Abs"};
  return it.map(function(w){var s=w.id+" "+w.n+" "+(w.why||"");return{id:w.id,name:w.n,type:/chair|seated/i.test(s)?"Chair":/meno/i.test(s)?"Menopause":w.place==="gym"?"Gym":/low.impact|joint/i.test(s)?"Low impact":"Home",
   sub:(w.level||"All levels")+" \xB7 "+(w.equip||"No kit"),time:String(w.mins||20),focus:F[w.focus]||"Full body",level:/^(Beginner|Intermediate|Advanced)$/.test(w.level)?w.level:"Beginner",items:ntT4Items(w),liss30:w.focus==="walk"}})},
 log:async function(p){try{var T=window.ntTrainToday||{},w=p.formula&&T.raw&&T.raw.id===p.id?T.raw:{id:p.id||"t4",n:p.name,focus:p.liss?"walk":p.focus},liss=p.liss||w.focus==="walk",
  sets=(p.sets||[]).map(function(s){var o={k:Ze(s.n),n:s.n};s.secs?o.secs=+s.secs:(o.kg=+s.kg||0,o.reps=+s.reps||0);return o}),pr=await ie("profile",{}),
  kg=Number(pr&&pr.weight)||Number(pr&&pr.stats&&pr.stats.weight)||75;await ki(w,p.name,sets,p.secs,(liss?3.8:5)*kg*p.secs/3600)}catch(e){return!1}
  window.dispatchEvent(new Event("nt-train-logged"));return!0},
 play:function(p){var T=window.ntTrainToday||{},w=p.formula&&T.raw&&T.raw.id===p.id?T.raw:null;
  if(!w)w=(it||[]).find(function(x){return x.id===p.id})||null;
  if(!w)w={id:p.id||"t4",n:p.name||"Workout",style:"sets",focus:p.liss?"walk":void 0,warm:[],cool:[],ex:(p.items||[]).map(function(x){var tm=x.metric==="time";return{n:x.n||x.name,s:tm?(+x.reps||30):0,r:tm?void 0:String(+x.reps||10),sets:+x.sets||1,rest:x.rest!=null?+x.rest:30,kg:+x.kg||0}})};
  window.ntT4PlaySet&&window.ntT4PlaySet({w:w})},
 manual:function(){window.ntT4PlaySet&&window.ntT4PlaySet({manual:1})},
 setup:function(){window.ntTrainLegacy&&window.ntTrainLegacy("setup")},
 legacy:function(v){window.ntTrainLegacy&&window.ntTrainLegacy(v||"coach")},
 profile:function(){var b=document.querySelector('button[aria-label="Your account"]');b&&b.click()},
 initial:function(){var b=document.querySelector('button[aria-label="Your account"]');return b?b.innerText.trim().slice(0,2):""}};
function NtTrain4(){var r=React.useRef(null),O=React.useState(0),ok=O[0],setOk=O[1];
 React.useEffect(function(){ie("account",{}).then(function(a){var u=String(a&&a.email||"").toLowerCase();try{var o=localStorage.getItem("dasT4Uid");if(u&&o&&o!==u){localStorage.removeItem("dasTrainDemo");localStorage.removeItem("dasT4Run")}u&&localStorage.setItem("dasT4Uid",u)}catch(e){}setOk(1)},function(){setOk(1)})},[]);React.useEffect(function(){var n=document.querySelector(".nt-bottomnav"),hd=document.querySelector("header"),R=document.documentElement.style,
  // the frame sits under the app's own header (date, Coach, account, title), so Train's top matches every other tab
  // on a computer the app sits in a phone frame, so the frame's left/width/bottom come from the app's own bars, not the window
  f=function(){if(n){var nb=n.getBoundingClientRect();R.setProperty("--nt-t4-nav",Math.max(0,Math.round(window.innerHeight-nb.top))+"px");R.setProperty("--nt-t4-l",Math.round(nb.left)+"px");R.setProperty("--nt-t4-w",Math.round(nb.width)+"px")}
   if(hd&&hd.isConnected){R.setProperty("--nt-t4-top",Math.max(0,Math.round(hd.getBoundingClientRect().bottom+window.scrollY))+"px");R.setProperty("--nt-t4-pad","0px")}},
  ro=window.ResizeObserver&&hd?new ResizeObserver(f):null;window.scrollTo(0,0);f();ro&&ro.observe(hd);window.addEventListener("resize",f);
  return function(){ro&&ro.disconnect();R.removeProperty("--nt-t4-top");R.removeProperty("--nt-t4-pad");R.removeProperty("--nt-t4-l");R.removeProperty("--nt-t4-w");window.removeEventListener("resize",f)}},[]);
 return React.createElement("div",{className:"nt-t4"},ok?React.createElement("iframe",{ref:r,title:"Train",srcDoc:window.NT_T4_HTML||""}):null)}
// the app's own workout player and manual log, opened from the new Train screen
function NtT4Play(P){var ce=React.createElement,S=React.useState(null),st=S[0],setSt=S[1];
 React.useEffect(function(){var on=1;(async function(){var ss=[],vid={};try{ss=await ie("workout-sessions",[])}catch(e){}try{var R=await yt();if(R.db){var G=await R.db.doc("config/videos").get();G.exists&&(vid=G.data().map||{})}}catch(e){}on&&setSt({stats:en(ss),videos:vid})})();return function(){on=0}},[]);
 if(!st)return null;
 var done=async function(w,entries,secs,kc){try{var pr=await ie("profile",{}),kg=Number(pr&&pr.weight)||Number(pr&&pr.stats&&pr.stats.weight)||75;await ki(w,w.n,entries||[],secs||0,kc>0?kc:(w.focus==="walk"?3.8:5)*kg*(secs||0)/3600);(window.ntToast||function(){})("Workout saved")}catch(e){(window.ntToast||function(){})("Couldn\u2019t save that workout")}window.dispatchEvent(new Event("nt-train-logged"));P.onExit()};
 return P.manual?ce("div",{className:"nt-t4-man"},ce(vo,{w:null,stats:st.stats,onSave:function(o){done({id:null,n:o.name},o.entries,o.secs,o.kcal)},onClose:P.onExit}))
  :ce(bo,{w:P.w,stats:st.stats,videos:st.videos,onClose:P.onExit,onDone:function(R,G){done(P.w,R,G)}})}
function Fi(){var L=React.useState(0),leg=L[0],setLeg=L[1],K=React.useState(0),k=K[0],setK=K[1],PL=React.useState(null),pl=PL[0],setPl=PL[1];
 React.useEffect(function(){window.ntT4PlaySet=setPl;return function(){window.ntT4PlaySet=null}},[]);
 React.useEffect(function(){window.ntTrainLegacy=function(v){setLeg(v||0);window.scrollTo(0,0)};var f=function(){setK(function(x){return x+1})};window.addEventListener("nt-train-logged",f);
  return function(){window.ntTrainLegacy=null;window.removeEventListener("nt-train-logged",f)}},[]);
 var home=function(){setLeg(0)};
 if(leg)return React.createElement("div",null,leg==="setup"?React.createElement("button",{type:"button",className:"rd-link nt-t4-back",onClick:home},"\u2190 Train"):null,React.createElement(FiOld,{key:"o"+leg,v:leg==="setup"?"home":leg,onHome:home}));
 if(!window.ntTrainToday)window.ntTrainToday={plan:!1};
 return React.createElement("div",{className:"rd-train"},React.createElement("div",{className:"nt-t4-old","aria-hidden":"true"},React.createElement(FiBody,{key:k})),React.createElement(NtTrain4,null),pl?React.createElement(NtT4Play,{w:pl.w,manual:pl.manual,onExit:function(){setPl(null)}}):null)}
/*}ntTrain4*/`;
  // old Train becomes FiOld (opened from the new one for setup / Your Formula); its "Train" back goes to the new Train
  p.one('function Fi(){var s=React.useState("home"),v=s[0],setV=s[1];', HOST + '\nfunction FiOld(pr){var s=React.useState(pr&&pr.v||"home"),v=s[0],setV0=s[1],setV=function(x){x==="home"&&pr&&pr.onHome?pr.onHome():setV0(x)};');
};
