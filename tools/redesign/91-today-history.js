// 91 Today history + goals (spec 004 FR-1, FR-10, FR-11, FR-12):
// tappable week strip + month calendar -> Today shows that day (food, kcal, steps, water, all date-keyed already);
// one-tap "edit goals" sheet on the calorie card (same daily-target Settings uses); coloured macro bars; water -/+/set.
module.exports = (p) => {
  const E = 'React.createElement';
  const ico = (w, d, sw = 2) => `h("svg",{width:${w},height:${w},viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:${sw},strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},${d.map(x => `h("path",{d:"${x}"})`).join(',')})`;
  const CAL = ['M8 3v4M16 3v4M4 9h16', 'M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z'];
  const PEN = ['M4 20h4L19 9l-4-4L4 16v4z', 'M13.5 6.5l4 4'];

  // ---- shared "which day is Today showing" (null = today; never persisted, Today unmount resets it) + strip + calendar
  p.span('/* This week, Monday to Sunday: a tick on days with activity, today outlined */\nfunction NtWeek(){', 'x.n))}));\n}', `/* rd 91: the day the Today tab is showing. */
window.ntViewDay=null;
function ntView(){var v=window.ntViewDay,t=ntDay();return v&&v<t?v:t}
function ntSetView(d){window.ntViewDay=d&&d<ntDay()?d:null;try{window.dispatchEvent(new Event('nt-view'))}catch(e){}}
function ntUseView(){var s=React.useState(0);React.useEffect(function(){var f=function(){s[1](function(x){return x+1})};window.addEventListener('nt-view',f);return function(){window.removeEventListener('nt-view',f)}},[]);return ntView()}
function ntDayName(k,long){return new Date(k+'T12:00:00').toLocaleDateString('en-GB',long?{weekday:'long',day:'numeric',month:'long'}:{weekday:'short',day:'numeric',month:'short'}).replace(',','')}
function ntLogged(k,act){var f=ntRead('food-log-'+k,[]);return !!act[k]||(Array.isArray(f)&&f.length>0)}
/* First day the calendar offers: the sign-up day (account, then profile, then the oldest active day). */
function ntFirstDay(){var a=ntRead('account',{})||{},pr=ntRead('profile',{})||{},k=a.joined||pr.joined;
  if(!k){var ks=Object.keys(ntRead('active-days',{})||{}).sort();k=ks[0]}
  var t=ntDay();return k&&/^\\d{4}-\\d\\d-\\d\\d$/.test(k)&&k<=t?k:ntDay(new Date(new Date().getFullYear()-1,new Date().getMonth(),new Date().getDate()))}
function NtCal(props){
  var h=React.createElement,today=ntDay(),first=ntFirstDay(),sel=ntView(),act=ntRead('active-days',{})||{};
  var st=React.useState(sel.slice(0,7)),ym=st[0],setYm=st[1];
  var y=+ym.slice(0,4),m=+ym.slice(5,7)-1,lead=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();
  var shift=function(dx){var d=new Date(y,m+dx,1);setYm(ntDay(d).slice(0,7))};
  var canPrev=ym>first.slice(0,7),canNext=ym<today.slice(0,7),cells=[];
  for(var i=0;i<lead;i++)cells.push(h('span',{key:'b'+i}));
  for(var dd=1;dd<=n;dd++){var k=ntDay(new Date(y,m,dd)),off=k<first||k>today,lg=!off&&ntLogged(k,act);
    cells.push(h('button',{key:k,type:'button',disabled:off,className:'rd-cal-d'+(k===sel?' sel':'')+(k===today?' now':'')+(lg?' lg':''),
      'aria-label':ntDayName(k,true)+(lg?', logged':'')+(k===today?', today':''),'aria-pressed':k===sel?'true':'false',
      onClick:(function(k){return function(){ntSetView(k);props.onClose()}})(k)},dd))}
  var arrow=function(dx,ok,lbl,d){return h('button',{type:'button',className:'rd-cal-nav',disabled:!ok,'aria-label':lbl,onClick:function(){shift(dx)}},${ico(20, ['$D'], 2.2).replace('"$D"', 'd')})};
  return h(React.Fragment,null,h('div',{className:'rd-scrim',onClick:props.onClose}),
    h('div',{className:'rd-sheet rd-cal',role:'dialog','aria-label':'Pick a day'},
      h('div',{className:'rd-cal-h'},h('b',null,new Date(y,m,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'})),
        arrow(-1,canPrev,'Previous month','M15 6l-6 6 6 6'),arrow(1,canNext,'Next month','M9 6l6 6-6 6')),
      h('div',{className:'rd-cal-g rd-cal-wd','aria-hidden':'true'},'MTWTFSS'.split('').map(function(c,i){return h('span',{key:i},c)})),
      h('div',{className:'rd-cal-g'},cells),
      h('div',{className:'rd-cal-f'},h('span',null,h('i',null),'Food or activity logged'),
        sel!==today?h('button',{type:'button',className:'rd-btn soft sm',onClick:function(){ntSetView(null);props.onClose()}},'Go to today'):null)));
}
/* This week, Monday to Sunday: a tick on days with activity, today outlined; tap a day to see it, or open the calendar */
function NtWeek(){
  var h=React.createElement,sel=ntUseView(),cs=React.useState(!1),now=new Date(),dow=(now.getDay()+6)%7,today=ntDay(),act=ntRead('active-days',{})||{};
  var days=[];for(var i=0;i<7;i++){var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-dow+i),k=ntDay(d);
    days.push({l:'MTWTFSS'[i],n:d.getDate(),k:k,done:ntLogged(k,act),today:k===today,future:k>today})}
  return h('div',{className:'ntt-week rd-week','aria-label':'This week'},days.map(function(x){
    return h('button',{type:'button',key:x.k,disabled:x.future,onClick:function(){ntSetView(x.k)},'aria-label':ntDayName(x.k,true)+(x.done&&!x.future?', logged':''),'aria-pressed':x.k===sel?'true':'false',
      className:'ntt-day'+(x.done&&!x.future?' done':'')+(x.today?' today':'')+(x.future?' later':'')+(x.k===sel?' sel':'')},
      h('span',null,x.l),h('i',null,x.done&&!x.future?h(NtIcon,{name:'check',size:14}):x.n))}),
    h('button',{type:'button',className:'ntt-day rd-week-cal','aria-label':'Open calendar',onClick:function(){cs[1](!0)}},h('span',{'aria-hidden':'true'},'\\u00a0'),h('i',null,${ico(18, CAL)})),
    cs[0]?h(NtCal,{onClose:function(){cs[1](!1)}}):null);
}`);

  // ---- steps + water follow the shown day; water gets - / tap-to-set / +
  p.one("function read(){var t=ntDay(),", "function read(){var t=ntView(),");
  p.one("window.addEventListener('focus',f);return function(){clearInterval(id);window.removeEventListener('focus',f)}},[]);",
    "window.addEventListener('focus',f);window.addEventListener('nt-view',f);return function(){clearInterval(id);window.removeEventListener('focus',f);window.removeEventListener('nt-view',f)}},[]);\n  var vd=ntView(),past=vd<ntDay(),vdn=ntDayName(vd);");
  p.span('  async function addGlass(){var t=ntDay(),all={};', "window.ntToast('3 litres done today. Lovely.')}",
    `  /* add=true: change by v glasses; else set to v. Same habits-history map the rest of the app reads. */
  async function setWater(v,add){var t=ntView(),all={};try{var r=await window.storage.get('habits-history');all=r&&r.value?JSON.parse(r.value):{}}catch(e){}
    var day=Object.assign({},all[t]||{}),was=Number(day.water)||0;day.water=Math.max(0,Math.min(20,Math.round(add?was+v:v)));all[t]=day;
    try{await window.storage.set('habits-history',JSON.stringify(all))}catch(e){}
    if(day.water>0)try{var a=await window.storage.get('active-days'),m=a&&a.value?JSON.parse(a.value):{};if(!m[t]){m[t]=true;await window.storage.set('active-days',JSON.stringify(m))}}catch(e){}
    set(read());if(was<12&&day.water>=12&&t===ntDay()&&window.ntToast)window.ntToast('3 litres done today. Lovely.')}
  function addGlass(){return setWater(1,true)}
  async function askWater(){var q=(past?'Glasses of water on '+vdn:'Glasses of water today')+' (1 glass = 250 ml)',v=window.ntPrompt?await window.ntPrompt(q,String(d.water)):prompt(q,String(d.water));
    if(v===null||v===undefined||String(v).trim()==='')return;var n=Number(String(v).replace(/[^0-9.]/g,''));if(isFinite(n))setWater(n)}`);
  p.all("'Today\\u2019s step total'", "(past?'Steps on '+vdn:'Today\\u2019s step total')", 2);
  p.one('if(window.ntStepsWrite)await window.ntStepsWrite(ntDay(),n,true)', 'if(window.ntStepsWrite)await window.ntStepsWrite(vd,n,true)');
  p.span("h('div',{className:'v'},litres(d.water)+' L',", "ring(d.water,12,'Add a glass',addGlass)),",
    `h('button',{type:'button',className:'v rd-water-set','aria-label':'Water '+litres(d.water)+' litres. Tap to set',onClick:askWater},litres(d.water)+' L',h('small',null,' / 3 L')),
      h('em',null,d.water+' of 12 glasses')),
      h('button',{type:'button',className:'rd-water-minus','aria-label':'Remove a glass',disabled:!d.water,onClick:function(){setWater(-1,true)}},${ico(18, ['M5 12h14'], 2.6)}),
      ring(d.water,12,'Add a glass',addGlass)),`);

  // ---- food totals card: day title + coloured bars + fibre target
  p.one(`h('b',null,"Today's food")`, `h('b',null,p.title||"Today's food")`);
  p.one("bar('Fibre',t.fiber,30,'of 30g')", "bar('Fibre',t.fiber,p.fiberTarget||30,'of '+(p.fiberTarget||30)+'g')");
  p.one("h('div',{className:'ntfd-track'},h('i',{style:{width:pct+'%'}}))", "h('div',{className:'ntfd-track'},h('i',{className:'m-'+label.toLowerCase(),style:{width:pct+'%'}}))");

  // ---- goals sheet (FR-10): lives in the bundle scope to use ie/te like Settings (ja)
  const F = [['calories', 'Calories', 'kcal', 'k'], ['protein', 'Protein', 'g', 'p'], ['carbs', 'Carbs', 'g', 'c'], ['fat', 'Fat', 'g', 'f'], ['fiber', 'Fibre', 'g', 'fb']];
  p.one('function Da({go:t}={}){const n=ntDay(),', `function NtGoals({onClose:t,onSaved:n}){const h=React.createElement,[g,setG]=React.useState(null),[k0,setK0]=React.useState(0),[tc,setTc]=React.useState({}),[busy,setBusy]=React.useState(!1);
React.useEffect(()=>{(async()=>{const d=await ie("daily-target",{}),f=window.ntTargetFill?window.ntTargetFill(d):d;setK0(Number(d.calories)||0),setG({calories:f.calories||1400,protein:f.protein||100,carbs:f.carbs==null?"":f.carbs,fat:f.fat==null?"":f.fat,fiber:d.fiber||30})})()},[]);
const num=x=>x===""||x==null||!isFinite(Number(x))?null:Math.max(0,Math.round(Number(x)));
async function save(){if(busy)return;setBusy(!0);try{const d=await ie("daily-target",{}),cal=Math.max(1200,Math.min(6000,num(g.calories)||1400)),x={...d,calories:cal,protein:num(g.protein)==null?d.protein||100:num(g.protein),carbs:num(g.carbs),fat:num(g.fat),fiber:num(g.fiber)||30};
/* calories changed but carbs/fat left alone: let the shared rule refill them, as Settings does */
cal!==k0&&!tc.carbs&&(x.carbs=null),cal!==k0&&!tc.fat&&(x.fat=null);await te("daily-target",JSON.stringify(window.ntTargetFill?window.ntTargetFill(x):x)),window.ntToast&&window.ntToast("Daily goals saved"),n&&n(),t()}catch{setBusy(!1)}}
return h(React.Fragment,null,h("div",{className:"rd-scrim",onClick:t}),h("div",{className:"rd-sheet rd-goals",role:"dialog","aria-label":"Daily goals"},
h("div",{className:"rd-goals-h"},h("b",null,"Daily goals"),h("button",{type:"button",className:"rd-cal-nav","aria-label":"Close",onClick:t},${ico(20, ['M6 6l12 12M18 6L6 18'], 2.2)})),
g?h("div",null,${JSON.stringify(F)}.map(([k,l,u,c])=>h("label",{key:k,className:"rd-goal m-"+c},h("span",null,h("i",{"aria-hidden":"true"}),l),h("input",{type:"number",inputMode:"numeric",min:k==="calories"?1200:0,step:k==="calories"?50:1,value:g[k],placeholder:"Auto",onChange:e=>{setG({...g,[k]:e.target.value}),setTc({...tc,[k]:!0})}}),h("small",null,u))),
num(g.calories)!=null&&num(g.calories)<1200&&h("p",{className:"rd-goal-note"},"1,200 kcal is the lowest daily target we set."),
h("button",{type:"button",className:"rd-btn",disabled:busy,onClick:save},busy?"Saving\\u2026":"Save goals")):null));}
function Da({go:t}={}){React.useEffect(()=>()=>{window.ntViewDay=null},[]);const n=ntUseView(),past=n<ntDay(),[vk,setVk]=p(n),nR=React.useRef(n),[gl,setGl]=p(!1),`);
  // a new day: drop the old list and let the loader run again
  // a stale loader or food operation from another day saves to its own day but never replaces this day's list (nR = day on screen)
  p.one('s(Array.isArray(X)?X:[]);}catch{s([]);}}S||T();async function P(I){s(I),await te(`food-log-${n}`,JSON.stringify(I)),I.length>0&&$e();}', 'nR.current===n&&s(Array.isArray(X)?X:[]);}catch{nR.current===n&&s([]);}}nR.current=n;vk!==n&&(setVk(n),s(null),B(!1));S||T();async function P(I){nR.current===n&&s(I),await te(`food-log-${n}`,JSON.stringify(I)),I.length>0&&$e(n);}');
  // a bare-number daily-target (old/odd saves) is read as calories instead of crashing Today
  p.one('async function T(){B(!0);try{const I=await ee("daily-target");a(I?JSON.parse(I):{calories:1400,protein:100});}', 'async function T(){B(!0);try{const I=await ee("daily-target"),j=I?JSON.parse(I):null;a(j&&typeof j=="object"?j:{calories:Number(j)||1400,protein:100});}');
  // food logged on a past day marks that day active, not today
  p.one('async function $e(){const t=ntDay();', 'async function $e(d){const t=d||ntDay();');

  // ---- hero: back-to-today bar, edit goals, coloured macros incl. fibre, past-day copy
  const h2E = s => s.replace(/\bh\(/g, E + '(');
  p.one(`return ${E}("div",null,${E}("div",{className:"rd-card rd-today-hero"},`,
    `return ${E}("div",null,past&&${E}("div",{className:"rd-past"},${E}("span",null,${E}("b",null,ntDayName(n,!0)),"Past day"),${E}("button",{type:"button",className:"rd-past-back","aria-label":"Back to today",onClick:()=>ntSetView(null)},${h2E(ico(16, ['M15 6l-6 6 6 6'], 2.4))},"Today")),` +
    `gl&&${E}(NtGoals,{onClose:()=>setGl(!1),onSaved:()=>B(!1)}),${E}("div",{className:"rd-card rd-today-hero"},${E}("button",{type:"button",className:"rd-goals-edit","aria-label":"Edit daily goals",onClick:()=>setGl(!0)},${h2E(ico(18, PEN))}),`);
  p.one('O?"kcal over":"kcal left"', 'O?"kcal over":past?"kcal under":"kcal left"');
  p.span('[["Protein",_,Ne],["Carbs",we,o&&o.carbs||0],["Fat",We,o&&o.fat||0]].map(([I,X,ve])=>React.createElement("div",{key:I},', 'React.createElement("small",null," / ",ve,"g")),',
    `[["Protein",_,Ne,"p"],["Carbs",we,o&&o.carbs||0,"c"],["Fat",We,o&&o.fat||0,"f"],["Fibre",he,o&&o.fiber||30,"fb"]].map(([I,X,ve,cl])=>${E}("div",{key:I,className:"m-"+cl},${E}("span",null,I),${E}("b",null,X,${E}("small",null,"/",ve,"g")),`);
  p.one('!O&&Ce>150&&React.createElement("button",{type:"button",className:"rd-today-link"', '!past&&!O&&Ce>150&&React.createElement("button",{type:"button",className:"rd-today-link"');
  p.one(`${E}(NtBudget,{go:t}),${E}(oa,{eaten:V,target:xe,protein:_,proteinTarget:Ne,go:t}),${E}(NtStepsWater,null),${E}("div",{className:"rd-today-tools"}`,
    `!past&&${E}(NtBudget,{go:t}),!past&&${E}(oa,{eaten:V,target:xe,protein:_,proteinTarget:Ne,go:t}),${E}(NtStepsWater,null),!past&&${E}("div",{className:"rd-today-tools"}`);
  p.one(`${E}(Sa,null),${E}(Ai,{go:t}),${E}($o,null),${E}(Di,{go:t}),new Date().getHours()>=17&&${E}(Bo,{go:t}),R&&${E}(`,
    `!past&&${E}(Sa,null),!past&&${E}(Ai,{go:t}),!past&&${E}($o,null),!past&&${E}(Di,{go:t}),!past&&new Date().getHours()>=17&&${E}(Bo,{go:t}),!past&&R&&${E}(`);
  p.one('onEdit:NtEd,onRemove:C,', 'onEdit:NtEd,onRemove:C,title:past?"Food logged":null,fiberTarget:o&&o.fiber||30,');

  // macro colours: protein deep green, carbs amber, fat coral, fibre teal (bars + dots; labels carry the meaning too)
  const MC = { p: '#2F7308', c: '#D48A00', f: '#E05A4F', fb: '#11878A' };
  const mc = Object.entries(MC).map(([k, v]) => `#root .m-${k}{--mc:${v}}`).join('\n');
  p.css(`${mc}
#root .m-protein{--mc:${MC.p}}#root .m-fibre{--mc:${MC.fb}}
#root .rd-today-macros{grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
#root .rd-today-macros b{font-size:14.5px;white-space:nowrap;letter-spacing:-.01em}
#root .rd-today-macros b small{font-size:11.5px;letter-spacing:0}
#root .rd-today-macros .rd-bar>i,#root .ntfd-track i[class*="m-"]{background:var(--mc,#5DBC01)}
#root .ntfd-bar.warn .ntfd-track i{background:#C2410C}
#root .rd-today-hero{position:relative}
#root .rd-goals-edit{position:absolute;top:10px;right:10px;width:44px;height:44px;border-radius:999px;border:0;background:#F3F6F1;color:#0E351D;display:grid;place-items:center;cursor:pointer}
#root .rd-week{grid-template-columns:repeat(8,minmax(0,1fr));gap:2px}
#root .rd-week .ntt-day{border:0;background:none;padding:0;min-height:56px;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#root .rd-week .ntt-day:disabled{cursor:default}
#root .rd-week .ntt-day.sel i{background:#0E351D;color:#fff;box-shadow:none}
#root .rd-week .rd-week-cal i{background:#fff;color:#0E351D;box-shadow:none}
#root .rd-past{display:flex;align-items:center;gap:10px;background:#0E351D;color:#fff;border-radius:18px;padding:8px 8px 8px 16px;margin:0 0 12px}
#root .rd-past>span{flex:1;min-width:0;font-size:12.5px;font-weight:600;color:rgba(255,255,255,.72)}
#root .rd-past b{display:block;font-size:15px;font-weight:800;color:#fff}
#root .rd-past-back{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0 16px 0 12px;border-radius:999px;border:0;background:#5DBC01;color:#0E351D;font:800 14px 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer}
#root .rd-cal-h,#root .rd-goals-h{display:flex;align-items:center;gap:4px;margin:0 0 8px}
#root .rd-cal-h b,#root .rd-goals-h b{flex:1;font-size:19px;font-weight:800;color:#0E351D}
#root .rd-cal-nav{width:44px;height:44px;border-radius:999px;border:0;background:#F3F6F1;color:#0E351D;display:grid;place-items:center;cursor:pointer}
#root .rd-cal-nav:disabled{opacity:.35;cursor:default}
#root .rd-cal-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));row-gap:2px;text-align:center}
#root .rd-cal-wd span{font-size:12px;font-weight:700;color:#66706A;padding:6px 0}
#root .rd-cal-d{position:relative;height:44px;width:44px;max-width:100%;margin:0 auto;border-radius:999px;border:0;background:none;font:700 15px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D;font-variant-numeric:tabular-nums;cursor:pointer}
#root .rd-cal-d:disabled{color:#C3CABF;cursor:default}
#root .rd-cal-d.lg:after{content:"";position:absolute;left:50%;bottom:5px;width:5px;height:5px;margin-left:-2.5px;border-radius:9px;background:#5DBC01}
#root .rd-cal-d.now{box-shadow:inset 0 0 0 2px #0E351D}
#root .rd-cal-d.sel{background:#0E351D;color:#fff;box-shadow:none}
#root .rd-cal-d.sel.lg:after{background:#9BE15A}
#root .rd-cal-f{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:12px;min-height:44px;font-size:13px;color:#66706A;font-weight:600}
#root .rd-cal-f span{display:inline-flex;align-items:center;gap:8px}
#root .rd-cal-f i{width:7px;height:7px;border-radius:9px;background:#5DBC01}
#root .rd-goal{display:flex;align-items:center;gap:10px;min-height:56px;border-bottom:1px solid #EEF2EA}
#root .rd-goal>span{flex:1;display:flex;align-items:center;gap:10px;font-size:15px;font-weight:700;color:#0E351D}
#root .rd-goal>span i{width:10px;height:10px;border-radius:9px;background:var(--mc,#5DBC01)}
#root .rd-goal.m-k{--mc:#5DBC01}
#root .rd-goal input{width:96px;height:44px;border-radius:12px;border:0;background:#F3F6F1;padding:0 12px;text-align:right;font:800 16px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D;font-variant-numeric:tabular-nums;-moz-appearance:textfield}
#root .rd-goal input::-webkit-inner-spin-button,#root .rd-goal input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
#root .rd-goal small{width:30px;font-size:13px;font-weight:600;color:#66706A}
#root .rd-goal-note{font-size:13px;color:#A23A2C;margin:10px 0 0}
#root .rd-goals .rd-btn{margin-top:18px}
#root .rd-today-habit .rd-water-set{display:block;border:0;background:none;padding:0;font-family:inherit;text-align:left;cursor:pointer;text-decoration:underline dotted #B9C4B2;text-underline-offset:5px;text-decoration-thickness:2px}
#root .rd-water-minus{width:44px;height:44px;flex:none;border-radius:999px;border:0;background:#F3F6F1;color:#0E351D;display:grid;place-items:center;cursor:pointer;margin-right:-4px}
#root .rd-water-minus:disabled{opacity:.4;cursor:default}`);
};
