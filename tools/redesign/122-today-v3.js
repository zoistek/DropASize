// 122 Today v3: the "Today screen redesign" artifact. Header (date + greeting left, seed points + avatar right),
// goal + streak week card, ring hero with 4 macros and the next-step ink row inside, steps/water tiles,
// SOS/workout row, "How was your day?" mood card -> Close-day sheet, Today's meals card, restyled Log food sheet.
// Same data and storage as before (food-log-*, habits-history, steps-log, reflections, profile.shareWithCoach).
module.exports = (p) => {
  const R = String.raw;

  // ---------- new components (same scope as Bo, so they share ee/te/De/$e/Je/Oo/p/ye) ----------
  p.one('function Bo({go:t}){', R`
var NT_TSLOTS=[["Breakfast",.2,.3,"#FFF1D6","M5 11h14a7 7 0 0 1-14 0zM9 4v3M12 3v4M15 4v3"],["Lunch",.3,.4,"#E6F4D7","M4 12h16a8 8 0 0 1-16 0zM8 8c1-2 3-3 4-3s3 1 4 3"],["Dinner",.3,.4,"#E3EDF6","M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"],["Snacks",.05,.1,"#F6E1E4","M12 7c-3-3-8-1-7 4s4 9 7 8c3 1 6-3 7-8s-4-7-7-4zM12 7c0-2 1-3 3-4"]];
var NT_MOODS=[[1,"Rough","M8 16.5c2-2 6-2 8 0","#FBE3E6","#9F2A3D"],[2,"Meh","M8.5 15.5h7","#FFEAD6","#9A4A12"],[3,"OK","M8.5 15c1.5 1 5.5 1 7 0","#FFF3D1","#7A5A00"],[4,"Good","M8 14.5c2 2.5 6 2.5 8 0","#E6F4D7","#2C5A00"],[5,"Great","M7.5 14c2 4 7 4 9 0z","#CDEBB4","#1E4A00"]];
var NT_MOON="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z",NT_PLUS="M12 5v14M5 12h14",NT_X="M6 6l12 12M18 6L6 18";
function ntI(d,c,s,w){return React.createElement("svg",{width:s||18,height:s||18,viewBox:"0 0 24 24",fill:"none",stroke:c||"currentColor",strokeWidth:w||2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},React.createElement("path",{d:d}))}
function ntSlotRange(n,T){var s=NT_TSLOTS.find(function(x){return x[0].slice(0,4)===String(n).slice(0,4)})||NT_TSLOTS[3];return Math.round(T*s[1]/10)*10+"\u2013"+Math.round(T*s[2]/10)*10}
function ntFace(m,s){var h=React.createElement;return h("svg",{width:s,height:s,viewBox:"0 0 24 24",fill:"none",stroke:m[4],strokeWidth:1.7,strokeLinecap:"round","aria-hidden":"true"},h("circle",{cx:12,cy:12,r:9.5}),h("circle",{cx:9,cy:10,r:.9,fill:m[4],stroke:"none"}),h("circle",{cx:15,cy:10,r:.9,fill:m[4],stroke:"none"}),h("path",{d:m[2]}))}
/* Goal + streak + this week (replaces the why ribbon and the date strip; days still open past days, calendar kept) */
function NtGoalWeek(props){
  var h=React.createElement,sel=ntUseView(),cs=React.useState(!1),bump=React.useState(0)[1];
  React.useEffect(function(){var f=function(){bump(function(x){return x+1})};var id=setInterval(f,4000);window.addEventListener("nt-why",f);window.addEventListener("focus",f);return function(){clearInterval(id);window.removeEventListener("nt-why",f);window.removeEventListener("focus",f)}},[]);
  var now=new Date(),dow=(now.getDay()+6)%7,today=ntDay(),act=ntRead("active-days",{})||{},pr=ntRead("profile",{})||{},why=pr.why&&pr.why.statement,st=0;
  for(var s=ntLogged(today,act)?0:1;s<366;s++){if(!ntLogged(ntDay(new Date(now.getFullYear(),now.getMonth(),now.getDate()-s)),act))break;st++}
  var days=[];for(var i=0;i<7;i++){var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-dow+i),k=ntDay(d);days.push({l:"MTWTFSS"[i],n:d.getDate(),k:k,done:ntLogged(k,act),today:k===today,future:k>today})}
  return h(React.Fragment,null,!why&&props.fallback?h(props.fallback,null):null,h("section",{className:"rd-gw"},
    h("div",{className:"rd-gw-top"},
      h("button",{type:"button",className:"rd-gw-goal",onClick:function(){props.go&&props.go("mind")},"aria-label":why?"Your goal: "+why:"This week"},why?"Goal \u00b7 \u201c"+why+"\u201d":"This week"),
      h("span",{className:"rd-gw-streak"},st>0?st+"-day streak":"Start a streak"),
      h("button",{type:"button",className:"rd-gw-cal","aria-label":"Open calendar",onClick:function(){cs[1](!0)}},h("svg",{width:16,height:16,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},h("path",{d:"M8 3v4M16 3v4M4 9h16"}),h("path",{d:"M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"})))),
    h("div",{className:"rd-gw-days","aria-label":"This week"},days.map(function(x){var dn=x.done&&!x.future;
      return h("button",{type:"button",key:x.k,disabled:x.future,onClick:function(){ntSetView(x.k)},"aria-label":ntDayName(x.k,true)+(dn?", logged":""),"aria-pressed":x.k===sel?"true":"false",className:"rd-gw-day"+(dn?" done":"")+(x.today?" today":"")+(x.future?" later":"")+(x.k===sel?" sel":"")},
        h("span",null,x.l),h("i",null,dn?ntI("M5 12l5 5 9-10","currentColor",14,3):x.n))})),
    cs[0]?h(NtCal,{onClose:function(){cs[1](!1)}}):null))
}
/* Today's meals: one row per slot, suggested range from the calorie target, + opens Log food on that slot */
function NtMealsCard({items:Z,target:T,onAdd:A}){
  var h=React.createElement,ic={Dinner:"M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 0-3 3-3 6s1 4 3 4v8"},sl=function(n){return Z.filter(function(x){return String(x.slot||"").slice(0,4)===n.slice(0,4)})},dn=NT_TSLOTS.filter(function(x){return sl(x[0]).length}).length;
  return h("section",{className:"rd-t3-meals"},h("div",{className:"rd-t3-mh"},h("h2",null,"Today\u2019s meals"),h("span",null,dn+" of 4 logged")),
    NT_TSLOTS.map(function(x){var it=sl(x[0]),k=Math.round(it.reduce(function(a,b){return a+(Number(b.kcal)||0)},0));
      return h("div",{key:x[0],className:"rd-t3-meal"},h("span",{className:"ic",style:{background:x[3]}},ntI(ic[x[0]]||x[4],"#0E351D",20)),
        h("span",{className:"tx"},h("b",null,x[0]),h("small",null,it.length?k.toLocaleString("en-GB")+" kcal \u00b7 "+it.map(function(i){return i.name}).join(", "):"Suggested "+ntSlotRange(x[0],T)+" kcal")),
        h("button",{type:"button",className:"rd-t3-add","aria-label":"Add "+x[0],onClick:function(){A(x[0])}},ntI(NT_PLUS,"#0E351D",18,2.6)))}))
}
/* Your usuals in the Log food sheet: one tap logs it */
function NtUsuals({list:L,onAdd:A,disabled:D}){
  var h=React.createElement,o=React.useState(!1),K=[[/milk|latte|chai|tea|coffee|juice|shake|lassi|smoothie|water/i,"#E3EDF6","#1D5E99","M7 3h10l-1.5 18h-7zM7.5 9h9"],[/roti|chapati|chapatti|naan|paratha|bread|toast|wrap|tortilla/i,"#F5EBD3","#7A5A12","M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16zM9 10h.01M14 9h.01M12 14h.01M15 14h.01"],[/salad|spinach|veg|cucumber|fruit|apple|banana|berr|leaf/i,"#E6F4D7","#2C5A00","M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l8-8"],[/cutlet|fried|samosa|pakora|bhaji|tikki|chips|fries/i,"#FFF1D6","#8A5A00","M4 12c0-4 4-6 8-6s8 2 8 6-4 6-8 6-8-2-8-6zM9 11h.01M13 10h.01M15 13h.01"],[/./,"#FFE7D1","#9A4A12","M4 12h16a8 8 0 0 1-16 0zM9 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4"]];
  if(!L||!L.length)return null;
  return h("div",{className:"rd-t3-us"},h("div",{className:"rd-t3-us-h"},h("h3",null,"Your usuals"),L.length>5&&h("button",{type:"button",onClick:function(){o[1](!o[0])}},o[0]?"Show less":"See all")),
    (o[0]?L:L.slice(0,5)).map(function(I,X){var n=String(I.name||""),m=/^(.*?)\s*\((.+)\)\s*$/.exec(n),k=K.find(function(q){return q[0].test(n)});
      return h("div",{key:X,className:"rd-t3-u"},h("span",{className:"ic",style:{background:k[1]}},ntI(k[3],k[2],20)),
        h("span",{className:"tx"},h("b",null,m?m[1]:n),h("small",null,m?m[2]:"Logged before")),
        h("span",{className:"k"},Math.round(Number(I.kcal)||0)," ",h("small",null,"kcal")),
        h("button",{type:"button",className:"pl","aria-label":"Add "+n,disabled:D,onClick:function(){A(I)}},ntI(NT_PLUS,"#2C5A00",16,2.6)))}))
}
/* How was your day? card. Closed already -> the existing closed-day view (Bo). */
function NtDayCard({go:t}){const[n,o]=p(null),[a,i]=p(0),h=React.createElement;ye(()=>{(async()=>{try{const S=await ee("reflections"),B=S?JSON.parse(S):[];o(B.find($=>$.date===De(0))||!1)}catch{o(!1)}})()},[]);
  if(n===null)return null;if(n)return h(Bo,{go:t});
  return h("section",{className:"rd-t3-day"},h("div",{className:"rd-t3-dh"},h("span",{className:"rd-t3-moon"},ntI(NT_MOON,"#A6E36A",20)),h("div",null,h("h2",null,"How was your day?"),h("small",null,"Close your day \u00b7 takes 30 seconds"))),
    h("div",{className:"rd-t3-moods"},NT_MOODS.map(m=>h("button",{type:"button",key:m[0],className:"rd-t3-mood","aria-label":m[1],onClick:()=>i(m[0])},h("span",{style:{background:m[3]}},ntFace(m,30)),m[1]))),
    a?h(NtCloseDay,{mood:a,go:t,onClose:()=>i(0),onDone:S=>{i(0),o(S)}}):null)}
/* Close-day sheet: saves the same reflection Bo saves */
function NtCloseDay({mood:m0,go:t,onClose:cl,onDone:dn}){const[a,i]=p(m0),[s,d]=p(""),[c,u]=p(""),[v,y]=p(""),[l,m]=p(""),[w,r]=p(!1),[bz,setBz]=p(!1),h=React.createElement;
  ye(()=>{(async()=>{try{const S=await ee("profile"),B=S?JSON.parse(S):{};r(!!B.shareWithCoach)}catch{}})()},[]);
  async function x(){if(bz)return;setBz(!0);const S={date:De(0),mood:a,energy:s,cravings:c,win:v.trim(),struggle:l.trim()};try{const B=await ee("reflections"),$=B?JSON.parse(B):[];await te("reflections",JSON.stringify([...$.filter(J=>J.date!==S.date),S].slice(-60)))}catch{}try{const B=await ee("profile"),$=B?JSON.parse(B):{};await te("profile",JSON.stringify({...$,shareWithCoach:w}))}catch{}$e(),await ot();
    try{window.ntToast&&window.ntToast(a<=2?"Thank you for being honest. Hard days count too.":c==="3+"?"Lots of cravings today. Try Craving SOS the moment one starts.":"Lovely. Days like this are how results are built.")}catch{}a>=4&&Je(),dn(S)}
  const bat=f=>h("svg",{width:16,height:16,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},h("rect",{x:3,y:7,width:16,height:10,rx:2}),h("path",{d:"M22 11v2"}),h("path",{d:f,strokeWidth:3}));
  return h("div",{className:"rd-t3-ov",onClick:()=>!bz&&cl()},h("div",{className:"rd-t3-dlg",role:"dialog","aria-label":"Close your day",onClick:I=>I.stopPropagation()},
    h("span",{className:"rd-t3-grab"}),
    h("div",{className:"rd-t3-cdh"},h("span",{className:"rd-t3-moon"},ntI(NT_MOON,"#A6E36A",20)),h("div",null,h("h2",null,"How was your day?"),h("small",null,"Close your day \u00b7 takes 30 seconds")),h("button",{type:"button",className:"rd-t3-x","aria-label":"Close",onClick:cl},ntI(NT_X,"#0E351D",16,2.5))),
    h("div",{className:"rd-t3-moods"},NT_MOODS.map(M=>{const on=a===M[0];return h("button",{type:"button",key:M[0],className:"rd-t3-mood"+(on?" on":""),"aria-pressed":on,onClick:()=>i(M[0])},h("span",{style:{background:M[3],borderColor:on?M[4]:"transparent"}},ntFace(M,30)),M[1])})),
    h("div",{className:"rd-t3-q"},
      h("div",null,h("b",null,"Energy"),h("div",{className:"rd-t3-q3"},[["low","Low","M6 12h2"],["ok","OK","M6 12h6"],["high","High","M6 12h10"]].map(([k,L,f])=>h("button",{type:"button",key:k,className:s===k?"on":"","aria-pressed":s===k,onClick:()=>d(k)},bat(f),L)))),
      h("div",null,h("b",null,"Cravings today"),h("div",{className:"rd-t3-q3"},[["none","None"],["1-2","1\u20132"],["3+","3 or more"]].map(([k,L])=>h("button",{type:"button",key:k,className:c===k?"on":"","aria-pressed":c===k,onClick:()=>u(k)},L))))),
    h("div",{className:"rd-t3-in"},
      h("label",{htmlFor:"refl-win"},ntI("M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4","#3E7D00",16),"Today\u2019s win"),
      h("input",{id:"refl-win",value:v,onChange:I=>y(I.target.value),placeholder:"Big or small, e.g. hit 10k steps"}),
      h("label",{htmlFor:"refl-struggle"},"What got in the way? ",h("span",null,"Optional")),
      h("input",{id:"refl-struggle",value:l,onChange:I=>m(I.target.value),placeholder:"Anything that made it harder"}),
      h(Oo,{text:v+" "+l,go:t})),
    h("div",{className:"rd-t3-sw"},h("span",null,h("b",null,"Share with my coach"),h("small",null,"They see your goal, weight and waist trend, mood, energy, cravings, wins, struggles and weekly insight. Food diary and cycle data stay private.")),
      h("button",{type:"button",className:"rd-t3-tg"+(w?" on":""),"aria-label":"Share check-ins with coach","aria-pressed":w,onClick:()=>r(!w)},h("i",null))),
    h("button",{type:"button",className:"rd-t3-done",onClick:x,disabled:bz||!s||!c},bz?"Saving\u2026":"Close my day",!bz&&ntI("M5 12l5 5 9-10","#A6E36A",18,2.6)),
    (!s||!c)&&h("small",{style:{textAlign:"center",color:"#4D6B57",fontSize:12,marginTop:-10}},"Pick your energy and cravings to close the day.")))}
function Bo({go:t}){`);

  // ---------- header: date + greeting on the left, seed points + avatar on the right, coach button kept ----------
  p.one(R`t==="today"&&React.createElement(React.Fragment,null,React.createElement("h1",{className:"ntt-hello"},U,", ",m.name),!o&&React.createElement(NtWhyRibbon,{go:n,fallback:da}),!o&&React.createElement(NtWeek,null))`,
    R`t==="today"&&React.createElement(React.Fragment,null,React.createElement("h1",{className:"ntt-hello"},U,", ",m.name),!o&&React.createElement(NtGoalWeek,{go:n,fallback:da}))`);
  p.one(R`React.createElement("span",null,n.lv.name),React.createElement("i",null,n.pts.toLocaleString()," pts")`, R`React.createElement("b",null,n.pts.toLocaleString())`);

  // ---------- hero: class hook, next-step row moves inside the card ----------
  p.one(R`React.createElement("div",{className:"rd-card rd-today-hero"+(O?" over":"")}`, R`React.createElement("div",{className:"rd-card rd-today-hero rd-t3"+(O?" over":"")}`);
  p.one(R`{d:"M9 6l6 6-6 6"})))),(!o||o.calories===1400)`, R`{d:"M9 6l6 6-6 6"}))),!past&&React.createElement(oa,{eaten:V,target:xe,protein:_,proteinTarget:Ne,go:t})),(!o||o.calories===1400)`);
  p.span(R`React.createElement("div",{className:"ntt-next rd-ink rd-today-next"},`, R`i&&React.createElement("button",{type:"button",onClick:()=>i(l)},y))}`,
    R`React.createElement("button",{type:"button",className:"rd-t3-next",onClick:()=>i&&i(l),"aria-label":u+". "+y},ntI("M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z","#A6E36A",20),React.createElement("span",null,React.createElement("b",null,u),React.createElement("small",null,t===0?"A rough log beats none. Ask your coach what fits.":v)),ntI("M9 6l6 6-6 6","#FFFFFF",16))}`);

  // ---------- order: steps/water + tools, then the day card and meals, then the rest; Bo no longer inline on Today ----------
  p.one(R`!past&&React.createElement(NtBudget,{go:t}),!past&&React.createElement(oa,{eaten:V,target:xe,protein:_,proteinTarget:Ne,go:t}),React.createElement(NtStepsWater,null),`, R`React.createElement(NtStepsWater,null),`);
  p.one(R`!past&&React.createElement(Sa,null),`, R`!past&&React.createElement(NtDayCard,{go:t}),!past&&React.createElement(NtMealsCard,{items:Z,target:xe,onAdd:I=>{j(I),l(""),c(!0)}}),!past&&React.createElement(NtBudget,{go:t}),!past&&React.createElement(Sa,null),`);
  p.one(R`!past&&new Date().getHours()>=17&&React.createElement(Bo,{go:t}),`, '');

  // ---------- steps + water tiles ----------
  p.span(R`  return h('div',{className:'rd-card rd-today-hw'},`, R`h('div',{className:'rd-today-sync'},h(NtHC,null)));`, R`  var sp=Math.min(100,d.stepsT?d.steps/d.stepsT*100:0),wp=Math.min(100,d.water/12*100);
  return h(React.Fragment,null,h('div',{className:'rd-t3-hw'},
    h('button',{type:'button',className:'rd-t3-tile','aria-label':'Steps '+d.steps+' of '+d.stepsT+'. Tap to add steps',onClick:addSteps},
      h('div',{className:'rd-t3-th'},h('span',null,'Steps'),sp>=100?h('em',null,'Goal hit'):null),
      h('b',null,d.steps.toLocaleString('en-GB')),
      h('i',{className:'rd-t3-bar'},h('i',{style:{width:sp+'%'}})),
      h('small',null,'of '+d.stepsT.toLocaleString('en-GB')+(past?'':' today')+(d.wk&&d.goal&&d.stepsT<d.goal?' \u00b7 week '+d.wk:''))),
    h('div',{className:'rd-t3-tile'},
      h('div',{className:'rd-t3-th'},h('span',null,'Water')),
      h('button',{type:'button',className:'rd-t3-wv','aria-label':'Water '+litres(d.water)+' litres. Tap to set',onClick:askWater},litres(d.water),h('small',null,' / 3 L')),
      h('i',{className:'rd-t3-bar w'},h('i',{style:{width:wp+'%'}})),
      h('div',{className:'rd-t3-wb'},h('button',{type:'button','aria-label':'Remove a glass',disabled:!d.water,onClick:function(){setWater(-1,true)}},'\u2212'),h('button',{type:'button',className:'add','aria-label':'Add a glass',onClick:addGlass},'+')))),
    h('div',{className:'rd-t3-sync'},h(NtHC,null)));`);

  // ---------- Log food sheet ----------
  p.one(R`role:"dialog","aria-label":"Log food",style:{width:"100%",maxWidth:412,maxHeight:"100%",minHeight:0,boxSizing:"border-box",overflowY:"auto",background:e.bg,`,
    R`role:"dialog","aria-label":"Log food",style:{width:"100%",maxWidth:412,maxHeight:"100%",minHeight:0,boxSizing:"border-box",overflowY:"auto",background:"#fff",`);
  p.span(R`React.createElement("div",{style:{width:40,height:5,borderRadius:99,background:"#DDE2DD",margin:"0 auto 14px"}}),React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}},React.createElement("div",{style:{fontFamily:"'Plus Jakarta Sans', system-ui, sans-serif",fontSize:22,fontWeight:700}},"Log food")`,
    R`b?"Listening\u2026":"Say it")),`,
    R`React.createElement("span",{className:"rd-t3-grab"}),React.createElement("div",{className:"rd-t3-sh"},React.createElement("div",null,React.createElement("small",null,O?(V-xe).toLocaleString("en-GB")+" kcal over"+(past?"":" today"):Ce.toLocaleString("en-GB")+" kcal left"+(past?"":" today")),React.createElement("h2",null,"Log food")),React.createElement("button",{type:"button",className:"rd-t3-x",onClick:()=>c(!1),"aria-label":"Close"},ntI(NT_X,"#0E351D",16,2.5))),React.createElement("div",{className:"rd-t3-tiles"},NT_TSLOTS.map(I=>React.createElement("button",{key:I[0],type:"button",className:"rd-t3-slot"+(M===I[0]?" on":""),"aria-pressed":M===I[0],onClick:()=>j(I[0])},React.createElement("span",{style:{background:M===I[0]?"rgba(255,255,255,.14)":I[3]}},ntI(I[4],M===I[0]?"#A6E36A":"#0E351D")),I[0]))),`);
  p.span(R`React.createElement("textarea",{id:"log-food-input",`, R`I.kcal," kcal \uFF0B")))))`,
    R`React.createElement("div",{className:"rd-t3-desc"},React.createElement("label",{htmlFor:"log-food-input"},"What did you have for ",M.toLowerCase(),"?"),React.createElement("small",null,"Suggested ",ntSlotRange(M,xe)," kcal \xB7 describe it, we\u2019ll do the maths"),React.createElement("textarea",{id:"log-food-input",rows:2,value:d,onChange:I=>h(I.target.value),placeholder:"e.g. 2 rotis with dal and a small bowl of rice"}),React.createElement("div",{className:"rd-t3-row"},React.createElement("label",{className:"rd-t3-chip",style:{cursor:u?"wait":"pointer"}},ntI("M4 8h3l2-3h6l2 3h3v11H4zM15.5 13a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0"),"Snap",React.createElement("input",{type:"file",accept:"image/*",id:"nt-snap-input",disabled:u,style:{display:"none"},onChange:ce=>{const fe=ce.target.files&&ce.target.files[0];fe&&pe(fe,"photo"),ce.target.value="";}})),z&&React.createElement("button",{type:"button",className:"rd-t3-chip"+(b?" on":""),onClick:F,disabled:u||b},ntI("M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3"),b?"Listening\u2026":"Say it"),React.createElement("button",{type:"button",className:"rd-t3-go",onClick:se,disabled:u||!d.trim()},u?"Working it out\u2026":"Log it",!u&&ntI("M5 12h14M13 6l6 6-6 6","#A6E36A",16,2.6)))),y&&React.createElement("div",{style:{background:"#FBE9E7",color:e.berryDark,borderRadius:12,padding:"10px 14px",fontSize:13,marginBottom:14,fontWeight:600}},y),React.createElement(NtUsuals,{list:A,disabled:u,onAdd:async I=>{await be(I),c(!1)}})`);

  p.css(R`
.rd-hd-left{flex-direction:column!important;align-items:flex-start!important;gap:2px!important}
.rd-hd-left>span{font-size:13px!important;font-weight:600!important;color:#4D6B57}
.rd-hd-left{flex:1;min-width:0}
.rd-hd-left .ntt-hello{margin:0!important;font-size:24px!important;font-weight:800!important;letter-spacing:-.5px!important;color:#0E351D!important;line-height:1.2!important}
.ntt-actions .rd-today-lvl{height:36px!important;padding:0 12px!important;border-radius:18px!important;background:#fff!important;border:0!important;box-shadow:none!important;display:flex!important;align-items:center!important;gap:6px!important;font-size:14px!important;font-weight:700!important;color:#0E351D!important}
.ntt-actions .rd-today-lvl b{font-weight:700;color:#0E351D}
.rd-gw{background:#fff;border-radius:20px;padding:16px;display:flex;flex-direction:column;gap:12px;margin:14px 0 16px}
.rd-gw-top{display:flex;align-items:center;gap:8px}
.rd-gw-goal{flex:1;min-width:0;min-height:32px;text-align:left;border:0;background:none;padding:0;font:600 13px 'Plus Jakarta Sans',system-ui,sans-serif;color:#4D6B57;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
.rd-gw-streak{font-size:13px;font-weight:700;color:#3E7D00;white-space:nowrap}
.rd-gw-cal{width:32px;height:32px;border-radius:16px;border:0;background:#F4F6F1;color:#0E351D;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;padding:0}
.rd-gw-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.rd-gw-day{border:0;background:none;padding:0;display:flex;flex-direction:column;align-items:center;gap:6px;font:700 11px 'Plus Jakarta Sans',system-ui,sans-serif;color:#4D6B57;cursor:pointer;min-height:44px}
.rd-gw-day i{font-style:normal;width:32px;height:32px;border-radius:16px;display:flex;align-items:center;justify-content:center;background:#EEF2EA;color:#4D6B57;font-size:12px;font-weight:700}
.rd-gw-day.done i{background:#5DBC01;color:#0E351D}
.rd-gw-day.sel i{background:#0E351D;color:#fff}
.rd-gw-day.later{opacity:.45;cursor:default}
.rd-today-hero.rd-t3{display:grid!important;grid-template-columns:132px minmax(0,1fr) 44px!important;column-gap:20px!important;row-gap:20px!important;align-items:center!important;padding:20px!important;border-radius:24px!important;background:#fff!important;position:relative}
#root .rd-t3 .rd-goals-edit{position:static!important;grid-area:1/3!important;align-self:start;width:44px!important;height:44px!important;border-radius:22px!important;border:0;background:#F4F6F1!important;color:#0E351D!important;display:flex;align-items:center;justify-content:center;margin:0!important}
#root .rd-t3>.rd-today-arc{grid-area:1/1!important;position:relative!important;width:132px!important;height:132px!important;margin:0!important}
.rd-t3 .rd-today-arc svg{width:132px!important;height:132px!important;display:block}
.rd-t3 .rd-today-arc-c{position:absolute!important;inset:0!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;transform:none!important;top:0!important;left:0!important}
.rd-t3 .rd-today-arc-c .rd-num{font-size:30px!important;font-weight:800!important;letter-spacing:-1px;line-height:1.1}
.rd-t3 .rd-today-arc-c .rd-mut{font-size:12px!important;font-weight:600;color:#4D6B57}
#root .rd-t3>.rd-today-feet{grid-area:1/2!important;display:flex!important;flex-direction:column!important;gap:14px!important;margin:0!important;padding:0!important;border:0!important;position:static!important}
.rd-t3 .rd-today-feet>div{display:flex!important;flex-direction:column-reverse!important;gap:2px!important;align-items:flex-start!important}
.rd-t3 .rd-today-feet span{font-size:12px!important;font-weight:600!important;color:#4D6B57!important}
#root .rd-t3 .rd-today-feet b{display:block!important;white-space:nowrap;font-size:20px!important;font-weight:800!important;color:#0E351D}
.rd-t3 .rd-today-feet b::after{content:" kcal";font-size:13px;font-weight:600;color:#4D6B57}
#root .rd-t3>.rd-today-macros,#root .rd-t3>.rd-today-acts,#root .rd-t3>.rd-today-link,#root .rd-t3>.rd-t3-next{grid-area:auto/1/auto/-1!important}
.rd-t3 .rd-today-macros{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:12px!important;margin:0!important;padding:0!important;border:0!important}
.rd-t3 .rd-today-macros>div{display:flex!important;flex-direction:column!important;gap:6px!important;padding:0!important}
.rd-t3 .rd-today-macros span{font-size:12px!important;font-weight:700!important;color:#0E351D!important;order:1}
#root .rd-t3 .rd-today-macros .rd-bar{order:2;display:block!important;width:100%!important;height:6px!important;border-radius:3px!important;margin:0!important;overflow:hidden}
#root .rd-t3 .rd-today-macros .rd-bar i{display:block!important;height:100%!important;border-radius:3px}
#root .rd-t3 .rd-today-macros b,#root .rd-t3 .rd-today-macros b small{order:3;margin:0!important;}
#root .rd-t3 .rd-today-macros b{display:block!important;font-size:12px!important;font-weight:500!important;color:#4D6B57!important}
#root .rd-t3 .rd-today-macros b small{display:inline!important;font-size:12px!important;font-weight:500!important;color:#4D6B57!important}
.rd-t3 .m-p .rd-bar{background:#F6E1E4!important}.rd-t3 .m-p .rd-bar i{background:#D9506A!important}
.rd-t3 .m-c .rd-bar{background:#E1E6F6!important}.rd-t3 .m-c .rd-bar i{background:#5570D0!important}
.rd-t3 .m-f .rd-bar{background:#F4ECD6!important}.rd-t3 .m-f .rd-bar i{background:#C99A2E!important}
.rd-t3 .m-fb .rd-bar{background:#DDEFD9!important}.rd-t3 .m-fb .rd-bar i{background:#5DBC01!important}
.rd-t3 .rd-today-acts{display:flex!important;gap:10px!important;margin:0!important}
.rd-t3 .rd-today-acts .rd-btn{flex:1;height:52px!important;min-height:0!important;border-radius:26px!important;font-size:15px!important;font-weight:800!important;color:#0E351D!important;background:#5DBC01!important;gap:8px;display:flex;align-items:center;justify-content:center;border:0!important;box-shadow:none!important;padding:0 10px!important}
.rd-t3 .rd-today-acts .rd-btn.soft{background:#EEF2EA!important}
.rd-t3 .rd-today-link{display:flex!important;align-items:center;gap:12px;padding:12px 14px!important;border-radius:16px!important;background:#F2F7EE!important;border:0!important;margin:0!important;text-align:left;font-size:14px!important;font-weight:700!important;color:#0E351D!important;width:100%}
.rd-t3 .rd-today-link>svg:first-child{width:36px;height:36px;padding:9px;box-sizing:border-box;border-radius:12px;background:#E1F0D3;flex-shrink:0}
.rd-t3 .rd-today-link span{flex:1;line-height:1.35}
.rd-t3-next{display:flex;align-items:center;gap:12px;padding:14px;border-radius:16px;background:#0E351D;color:#fff;border:0;text-align:left;width:100%;cursor:pointer;font-family:inherit}
.rd-t3-next>span{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}
.rd-t3-next b{font-size:14px;font-weight:700}
.rd-t3-next small{font-size:12px;color:#C9D9CE;line-height:1.4}
.rd-t3-hw{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:16px 0 12px}
.rd-t3-tile{background:#fff;border-radius:20px;padding:16px;display:flex;flex-direction:column;gap:10px;border:0;text-align:left;font-family:inherit;color:#0E351D;min-width:0;box-sizing:border-box}
button.rd-t3-tile{cursor:pointer}
.rd-t3-th{display:flex;justify-content:space-between;align-items:center;gap:6px}
.rd-t3-th span{font-size:13px;font-weight:700;color:#4D6B57}
.rd-t3-th em{font-style:normal;font-size:11px;font-weight:800;color:#3E7D00;background:#E6F4D7;padding:3px 8px;border-radius:10px;white-space:nowrap}
.rd-t3-tile>b,.rd-t3-wv{font-size:24px;font-weight:800;letter-spacing:-.5px;line-height:1.2}
.rd-t3-wv{border:0;background:none;padding:0;text-align:left;color:#0E351D;font-family:inherit;cursor:pointer}
.rd-t3-wv small{font-size:14px;color:#4D6B57;font-weight:700}
.rd-t3-bar{display:block;height:6px;border-radius:3px;background:#E3E9DE;overflow:hidden}
.rd-t3-bar>i{display:block;height:100%;background:#5DBC01;border-radius:3px}
.rd-t3-bar.w{background:#E3EDF6}.rd-t3-bar.w>i{background:#3B8FD9}
.rd-t3-tile>small{font-size:12px;color:#4D6B57}
.rd-t3-wb{display:flex;gap:8px}
.rd-t3-wb button{flex:1;height:44px;border-radius:14px;border:0;background:#EEF2EA;font-size:20px;font-weight:700;color:#0E351D;cursor:pointer;font-family:inherit}
.rd-t3-wb button.add{background:#E3EDF6;color:#1D5E99}
.rd-t3-wb button:disabled{opacity:.45;cursor:default}
.rd-t3-sync{background:#fff;border-radius:16px;padding:10px 14px;margin:0 0 12px}
.rd-t3-sync:empty{display:none}
.rd-today-tools{display:flex!important;gap:10px!important;margin:0 0 16px!important}
.rd-today-tools button{flex:1;height:52px!important;min-height:0!important;padding:0 8px!important;border-radius:16px!important;border:0!important;background:#fff!important;box-shadow:none!important;display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:center!important;gap:8px!important;font-size:14px!important;font-weight:700!important;color:#0E351D!important}
.rd-today-tools button:first-child svg{color:#C2410C}
.rd-t3-day,.rd-t3-meals{background:#fff;border-radius:24px;padding:20px 16px 18px;display:flex;flex-direction:column;gap:18px;margin:0 0 16px}
.rd-t3-dh{display:flex;align-items:center;gap:12px;padding:0 4px}
.rd-t3-moon{width:44px;height:44px;border-radius:14px;background:#0E351D;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.rd-t3-dh h2,.rd-t3-mh h2{margin:0;font-size:18px;font-weight:800;letter-spacing:-.3px;color:#0E351D}
.rd-t3-dh small{display:block;font-size:12px;font-weight:600;color:#4D6B57;margin-top:2px}
.rd-t3-moods{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
.rd-t3-mood{border:0;background:none;padding:6px 0;display:flex;flex-direction:column;align-items:center;gap:8px;font:600 12px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D;cursor:pointer}
.rd-t3-day .rd-t3-mood{font-weight:700}
.rd-t3-mood>span{width:52px;height:52px;border-radius:26px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;border:3px solid transparent;transition:transform .15s}
.rd-t3-mood.on{font-weight:800}
.rd-t3-mood.on>span{transform:scale(1.08)}
.rd-t3-meals{padding:20px 16px 12px;gap:0}
.rd-t3-mh{display:flex;justify-content:space-between;align-items:center;padding:0 4px 6px}
.rd-t3-mh span{font-size:12px;font-weight:600;color:#4D6B57}
.rd-t3-meal{display:flex;align-items:center;gap:12px;padding:8px 0 8px 4px}
.rd-t3-meal+.rd-t3-meal{border-top:1px solid #EEF2EA}
.rd-t3-meal .ic{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.rd-t3-meal .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.rd-t3-meal .tx b{font-size:15px;font-weight:700;color:#0E351D}
.rd-t3-meal .tx small{font-size:12px;font-weight:500;color:#4D6B57;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rd-t3-add{width:44px;height:44px;border-radius:22px;border:0;background:#5DBC01;display:flex;align-items:center;justify-content:center;flex-shrink:0;cursor:pointer;padding:0}
.rd-t3-grab{display:block;width:40px;height:5px;border-radius:3px;background:#DDE4D9;margin:0 auto 18px}
.rd-t3-sh{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px}
.rd-t3-sh small{display:block;font-size:12px;font-weight:700;color:#3E7D00;letter-spacing:.4px;text-transform:uppercase}
.rd-t3-sh h2{margin:2px 0 0;font-size:26px;font-weight:800;letter-spacing:-.6px;color:#0E351D}
.rd-t3-x{width:44px;height:44px;border-radius:22px;border:0;background:#F2F5EF;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;padding:0}
.rd-t3-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:18px}
.rd-t3-slot{height:84px;border-radius:20px;border:0;background:#F2F5EF;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer;padding:0;font:800 12px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D}
.rd-t3-slot>span{width:34px;height:34px;border-radius:12px;display:flex;align-items:center;justify-content:center}
.rd-t3-slot.on{background:#0E351D;color:#fff}
.rd-t3-desc{background:#F2F7EE;border-radius:24px;padding:16px;display:flex;flex-direction:column;gap:4px;margin-bottom:18px}
.rd-t3-desc>label{font-size:16px;font-weight:800;color:#0E351D}
.rd-t3-desc>small{font-size:12px;font-weight:600;color:#4D6B57;margin-bottom:10px}
.rd-t3-desc textarea{border:0;resize:none;font:15px/1.45 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D;background:transparent;padding:0;outline:none;min-height:44px;margin-bottom:10px;width:100%}
.rd-t3-desc textarea::placeholder{color:#6B8273}
.rd-t3-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.rd-t3-chip{height:44px;padding:0 14px;border-radius:22px;border:1.5px solid #D3E2CA;background:#fff;display:inline-flex;align-items:center;gap:6px;font:700 13px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D;cursor:pointer;box-sizing:border-box}
.rd-t3-chip.on{background:#FFE7D1}
.rd-t3-go{margin-left:auto;height:48px;padding:0 20px;border-radius:24px;border:0;background:#0E351D;color:#fff;font:800 15px 'Plus Jakarta Sans',system-ui,sans-serif;display:inline-flex;align-items:center;gap:8px;cursor:pointer}
.rd-t3-go:disabled{opacity:.5;cursor:default}
.rd-t3-us{display:flex;flex-direction:column;gap:8px}
.rd-t3-us-h{display:flex;justify-content:space-between;align-items:center}
.rd-t3-us-h h3{margin:0;font-size:16px;font-weight:800;color:#0E351D}
.rd-t3-us-h button{border:0;background:none;font:700 13px 'Plus Jakarta Sans',system-ui,sans-serif;color:#3E7D00;cursor:pointer;padding:8px 0}
.rd-t3-u{display:flex;align-items:center;gap:12px;padding:6px 0}
.rd-t3-u+.rd-t3-u{border-top:1px solid #EEF2EA}
.rd-t3-u .ic{width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.rd-t3-u .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.rd-t3-u .tx b{font-size:15px;font-weight:700;color:#0E351D;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rd-t3-u .tx small{font-size:12px;font-weight:500;color:#4D6B57;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rd-t3-u .k{font-size:13px;font-weight:800;color:#0E351D;white-space:nowrap}
.rd-t3-u .k small{font-weight:600;color:#4D6B57}
.rd-t3-u .pl{width:44px;height:44px;border-radius:22px;border:1.5px solid #D3E2CA;background:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;cursor:pointer;padding:0}
.rd-t3-ov{position:fixed;inset:0;z-index:90;background:rgba(16,35,27,.45);display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding-top:calc(12px + env(safe-area-inset-top,0px));animation:ntFade .2s ease-out}
.rd-t3-dlg{width:100%;max-width:412px;max-height:100%;overflow-y:auto;box-sizing:border-box;background:#fff;border-radius:32px 32px 0 0;padding:10px 20px calc(24px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:20px;color:#0E351D;animation:ntSheet .28s cubic-bezier(.2,.8,.2,1)}
.rd-t3-dlg .rd-t3-grab{margin:0 auto -6px}
.rd-t3-cdh{display:flex;align-items:center;gap:12px}
.rd-t3-cdh>div{flex:1;min-width:0}
.rd-t3-cdh h2{margin:0;font-size:22px;font-weight:800;letter-spacing:-.5px}
.rd-t3-cdh small{font-size:12px;font-weight:600;color:#4D6B57}
.rd-t3-dlg .rd-t3-mood{padding:0}
.rd-t3-dlg .rd-t3-mood>span{width:56px;height:56px;border-radius:28px}
.rd-t3-q{display:flex;flex-direction:column;gap:14px;background:#F6F8F3;border-radius:20px;padding:16px}
.rd-t3-q>div{display:flex;flex-direction:column;gap:8px}
.rd-t3-q b{font-size:13px;font-weight:800}
.rd-t3-q3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.rd-t3-q3 button{height:44px;border-radius:14px;border:1.5px solid #E1E8DC;background:#fff;color:#0E351D;display:flex;align-items:center;justify-content:center;gap:6px;font:700 13px 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer}
.rd-t3-q3 button.on{background:#0E351D;border-color:#0E351D;color:#fff}
.rd-t3-in{display:flex;flex-direction:column;gap:10px}
.rd-t3-in label{font-size:13px;font-weight:800;display:flex;align-items:center;gap:6px}
.rd-t3-in label+input+label{margin-top:4px}
.rd-t3-in label span{font-weight:500;color:#4D6B57}
.rd-t3-in input{height:48px;box-sizing:border-box;border:0;border-radius:14px;background:#F2F7EE;padding:0 14px;font:14px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D;outline:none;width:100%}
.rd-t3-in input::placeholder{color:#6B8273}
.rd-t3-sw{display:flex;align-items:center;gap:12px}
.rd-t3-sw>span{flex:1;display:flex;flex-direction:column;gap:2px}
.rd-t3-sw b{font-size:13px;font-weight:700}
.rd-t3-sw small{font-size:12px;color:#4D6B57;line-height:1.4}
.rd-t3-tg{width:52px;height:32px;border-radius:16px;border:0;background:#C9D3C4;position:relative;padding:0;cursor:pointer;flex-shrink:0}
.rd-t3-tg.on{background:#5DBC01}
.rd-t3-tg i{position:absolute;top:4px;left:4px;width:24px;height:24px;border-radius:12px;background:#fff;box-shadow:0 1px 3px rgba(15,51,32,.25);transition:left .15s}
.rd-t3-tg.on i{left:24px}
.rd-t3-done{height:56px;border-radius:28px;border:0;background:#0E351D;color:#fff;font:800 16px 'Plus Jakarta Sans',system-ui,sans-serif;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;width:100%;flex-shrink:0}
.rd-t3-done:disabled{opacity:.5;cursor:default}`);
};
