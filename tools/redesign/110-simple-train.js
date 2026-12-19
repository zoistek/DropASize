// 009 Simplify, part A: Train. The main screen shows only Today's training (the AI pick, existing hero), then
// Coach training, Make your own workout, Log a workout manually, Workout library, and "More options" for the rest
// (MyFitnessPal-style list). Nothing is removed: the existing sections are regrouped into drill-in views by CSS.
// Log manually asks Cardio or Strength first (MFP Add Exercise). Workouts: no voice, no whistle, only the 1-2-3 beeps.
module.exports = (p) => {
  // sounds: owner wants only the counter beeps
  p.one('function ntSay(t,dev){return new Promise(function(r){', 'function ntSay(t,dev){return Promise.resolve();return new Promise(function(r){');
  p.one('function ntWhistle(){try{', 'function ntWhistle(){return;try{');

  p.one(
    'function Fi(){return React.createElement("div",{className:"rd-train"},React.createElement("div",{className:"rd-train-vp"},React.createElement(NtVoicePill,{say:"Voice guide on. Let\'s get moving!"})),React.createElement(FiBody,null))}',
    String.raw`function NtTrainNav(props){var h=React.createElement,v=props.v,go=props.setV,
 tap=function(sel){var b=document.querySelector(sel);b&&b.click()},
 row=function(ic,t,sub,fn){return h("button",{key:t,type:"button",className:"rd-ts-row",onClick:fn},h("span",{className:"rd-ts-ic"},h(NtIcon,{name:ic,size:21})),h("span",{className:"rd-ts-t"},h("b",null,t),sub&&h("small",null,sub)),h(NtIcon,{name:"chev",size:18,stroke:2}))};
 if(v==="home")return h("div",{className:"rd-ts-nav"},
  h("button",{type:"button",className:"rd-btn rd-ts-start",onClick:function(){go("lib")}},"Start training"),
  h("div",{className:"rd-ts-hh"},h("h2",null,"Training"),h("button",{type:"button",className:"rd-ts-hist",onClick:function(){tap(".rd-train-qa button:nth-child(4)")}},h(NtIcon,{name:"chart",size:18}),"History")),
  h("div",{className:"rd-card rd-ts-list"},
   row("sparkle","Coach training","Your Formula plan, week by week",function(){go("coach")}),
   row("pencil","Make your own workout","Pick moves, sets and rest",function(){tap(".rd-train-qa button:nth-child(3)")}),
   row("run","Log a workout manually","Cardio or strength you already did",function(){tap(".rd-train-more .rd-row")}),
   row("book","Workout library","Home, gym, chair, menopause and more",function(){go("lib")})));
 var T={coach:["Coach training","Your plan from your coach, with tips and reminders"],lib:["Workout library","Choose by place or need, or browse everything"],more:["More options","History, tips and reminders"]}[v];
 return h("div",{className:"rd-ts-nav rd-ts-head"},h("button",{type:"button",className:"rd-link rd-ts-back",onClick:function(){go("home")}},"← Train"),h("h2",null,T[0]),h("p",null,T[1]))}
function Fi(){var s=React.useState("home"),v=s[0],setV=s[1];React.useEffect(function(){window.scrollTo(0,0)},[v]);
 return React.createElement("div",{className:"rd-train rd-ts","data-v":v},React.createElement(FiBody,null),React.createElement(NtTrainNav,{v:v,setV:setV}))}`);

  // Log manually: Cardio or Strength first; Strength is the existing form, Cardio is a short timed entry
  p.one('function vo({w:t,stats:n,onSave:o,onClose:a}){', String.raw`var NT_CARDIO=[["Brisk walk",4.3],["Running",9.8],["Cycling",7.5],["Swimming",7],["Exercise class",6],["Dancing",5],["Rowing",7],["Other cardio",5]];
function vo(P){var h=React.createElement,S=React.useState(P.w?"strength":"pick"),m=S[0],setM=S[1],A=React.useState(0),ai=A[0],setAi=A[1],M=React.useState(30),mins=M[0],setMins=M[1],
  K=React.useState(""),kc=K[0],setKc=K[1],PR=ntRead("profile",null)||{},kg=Number(PR.weightKg)||(Number(PR.weight)>0?Number(PR.weight)*(PR.weightUnit==="lbs"?.4536:1):70),est=Math.round(NT_CARDIO[ai][1]*kg*(Number(mins)||0)/60);
 if(m==="strength")return h(voS,P);
 var opt=function(t,sub,fn){return h("button",{type:"button",className:"rd-ts-row",onClick:fn},h("span",{className:"rd-ts-t"},h("b",null,t),h("small",null,sub)),h(NtIcon,{name:"chev",size:18,stroke:2}))};
 if(m==="pick")return ft(P.onClose,h("div",{className:"rd-ts-log"},h("h2",null,"Log a workout"),h("div",{className:"rd-card rd-ts-list"},
   opt("Cardio","Walk, run, bike, swim, a class",function(){setM("cardio")}),opt("Strength","Exercises with sets, reps and kg",function(){setM("strength")}))),"Log a workout");
 var save=function(){var n=NT_CARDIO[ai][0],sec=(Number(mins)||0)*60;P.onSave({name:n,entries:[{k:Ze(n),n:n,set:1,secs:sec}],secs:sec,kcal:Number(kc)||est})};
 return ft(P.onClose,h("div",{className:"rd-ts-log"},h("h2",null,"Log cardio"),
  h("label",null,"Activity",h("select",{value:ai,onChange:function(e){setAi(+e.target.value)}},NT_CARDIO.map(function(c,i){return h("option",{key:c[0],value:i},c[0])}))),
  h("label",null,"Minutes",h("input",{inputMode:"numeric",value:mins,onChange:function(e){setMins(e.target.value.replace(/\D/g,"").slice(0,3))}})),
  h("label",null,"Calories burned",h("input",{inputMode:"numeric",placeholder:"about "+est,value:kc,onChange:function(e){setKc(e.target.value.replace(/\D/g,"").slice(0,4))}})),
  h("p",{className:"rd-mut"},"About "+est+" kcal for "+(Number(mins)||0)+" min. Change it if your watch says different."),
  h("button",{type:"button",className:"rd-btn",disabled:!(Number(mins)>0),onClick:save},"Save to my training log")),"Log cardio")}
function voS({w:t,stats:n,onSave:o,onClose:a}){`);

  p.css(String.raw`#root .rd-ts{display:flex;flex-direction:column}
#root .rd-ts>div:has(>.rd-train-today){display:contents}
#root .rd-ts>div:has(>.rd-train-today)>*{order:3}
#root .rd-ts>div:has(>.rd-train-today)>.rd-train-today{order:1}#root .rd-ts .rd-ts-nav{order:2}
#root .rd-ts:not(:has(.rd-train-today)) .rd-ts-nav{display:none}
#root .rd-ts>div:has(>.rd-train-today)>.rd-sh{display:none}
#root .rd-ts:not([data-v=home]) .rd-train-today{display:none}
#root .rd-ts[data-v=home] .rd-ts-nav{margin-top:14px}
#root .rd-ts[data-v=coach] .rd-sh:has(+.rd-train-formula),#root .rd-ts[data-v=coach] .rd-sh:has(+.rd-train-learn),#root .rd-ts[data-v=coach] .rd-sh:has(+.rd-train-more){display:flex}
#root .rd-ts .rd-train-week,#root .rd-ts .rd-train-formula,#root .rd-ts .rd-train-qa,#root .rd-ts .rd-train-ex,#root .rd-ts .rd-train-learn,#root .rd-ts .rd-train-more{display:none}
#root .rd-ts[data-v=coach] .rd-train-week,#root .rd-ts[data-v=coach] .rd-train-formula,#root .rd-ts[data-v=coach] .rd-train-more{display:block}#root .rd-ts[data-v=coach] .rd-train-learn{display:flex}
#root .rd-ts[data-v=lib] .rd-train-qa,#root .rd-ts[data-v=more] .rd-train-qa{display:grid}
#root .rd-ts[data-v=lib] .rd-train-ex{display:grid;grid-template-columns:1fr 1fr;gap:10px;overflow:visible}
#root .rd-ts[data-v=lib] .rd-train-ex>button{width:auto;min-width:0}
#root .rd-ts[data-v=lib] .rd-train-qa{order:4;grid-template-columns:1fr 1fr;margin-top:18px}
#root .rd-ts[data-v=lib] .rd-train-qa::before{content:"Browse everything";grid-column:1/-1;font-weight:700;font-size:17px;color:#0E351D}
#root .rd-ts[data-v=lib] .rd-train-qa>button:nth-child(n+3),#root .rd-ts[data-v=more] .rd-train-qa>button:nth-child(-n+3){display:none}
#root .rd-ts[data-v=more] .rd-train-qa{grid-template-columns:1fr}
#root .rd-ts[data-v=more] .rd-train-qa>button{flex-direction:row;justify-content:flex-start;gap:12px;min-height:0;padding:14px 16px}
#root .rd-ts[data-v=coach] .rd-train-more>.rd-row:first-child{display:none}
#root .rd-ts-start{width:100%;min-height:56px;font-size:17px;margin:0 0 16px}#root .rd-ts:has(.rd-train-acts:not(.one)) .rd-ts-start{display:none}
#root .rd-ts-hh{display:flex;align-items:center;justify-content:space-between;margin:0 2px 10px}#root .rd-ts-hh h2{margin:0;font-size:20px;color:#0E351D}
#root .rd-ts-hist{display:flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border:0;border-radius:99px;background:#EEF6E6;color:#2E7D0A;font:inherit;font-weight:700;font-size:14px;cursor:pointer}
#root .rd-ts-head{padding:4px 2px 12px}#root .rd-ts-head h2{font-size:26px;margin:6px 0 4px;color:#0E351D}#root .rd-ts-head p{margin:0;color:#5b6b60;font-size:14px}
#root .rd-ts-back{padding:6px 0}
#root .rd-ts-list{padding:4px 0}
#root .rd-ts-row{display:flex;align-items:center;gap:14px;width:100%;padding:15px 16px;min-height:64px;background:none;border:0;text-align:left;color:#0E351D;font:inherit;cursor:pointer}
#root .rd-ts-row>:last-child:not(.rd-ts-t){transform:rotate(-90deg);color:#8a978d;flex-shrink:0}
#root .rd-ts-row+.rd-ts-row{border-top:1px solid #e6ebe3}
#root .rd-ts-ic{width:40px;height:40px;border-radius:12px;background:#EEF6E6;color:#2E7D0A;display:grid;place-items:center;flex-shrink:0}
#root .rd-ts-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}#root .rd-ts-t b{font-size:16px}#root .rd-ts-t small{font-size:13px;color:#5b6b60}
#root .rd-ts-more{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;margin-top:14px;padding:14px;border:0;border-radius:14px;background:#E9EEE5;color:#0E351D;font:inherit;font-weight:700;font-size:15px;cursor:pointer;min-height:48px}
#root .rd-ts-log{display:flex;flex-direction:column;gap:12px}#root .rd-ts-log h2{margin:0;font-size:22px;color:#0E351D}
#root .rd-ts-log label{display:flex;flex-direction:column;gap:6px;font-size:13px;color:#5b6b60;font-weight:600}
#root .rd-ts-log select,#root .rd-ts-log input{font:inherit;font-size:16px;padding:12px;border:1px solid #d9e1d4;border-radius:12px;background:#fff;color:#0E351D;min-height:48px}
#root .rd-ts-log .rd-mut{margin:0;font-size:13px}#root .rd-ts-log .rd-btn{width:100%;min-height:52px}`);
  // manual cardio: keep the calories the member set on the saved session
  p.one("onSave:({name:k,entries:U,secs:L})=>Oe(b===\"blank\"?null:b,k,U,L)", "onSave:({name:k,entries:U,secs:L,kcal:KC})=>Oe(b===\"blank\"?null:b,k,U,L,KC)");
  p.one("name:U,secs:ae,sets:L,pbs:Se}", "name:U,secs:ae,sets:L,pbs:Se,...(arguments[4]>0?{kcal:Math.round(arguments[4])}:{})}");
  p.one("onSave:({name:R,entries:G,secs:E})=>Ce(m.blank?{id:null,n:R}:m,G,E)", "onSave:({name:R,entries:G,secs:E,kcal:KC})=>Ce(m.blank?{id:null,n:R}:m,G,E,KC)");
  p.one("Ce=async(R,G,E)=>{const ge=await ki(R,R.n,G,E);", "Ce=async(R,G,E,KC)=>{const ge=await ki(R,R.n,G,E,KC);");
  p.one("async function ki(t,n,o,a){", "async function ki(t,n,o,a,kc){");
  p.one("name:n,secs:a,sets:o,pbs:d}", "name:n,secs:a,sets:o,pbs:d,...(kc>0?{kcal:Math.round(kc)}:{})}");
};
