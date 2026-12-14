// Train tab (t==="move": Fi / FiBody / Wi setup / Un formula / wo reminders) -> approved mockups train.html + train-setup.html
module.exports = (p) => {
  const CE = 'React.createElement';

  // ---- Fi: voice pill sits on the title row
  p.one('function Fi(){return React.createElement("div",null,React.createElement("div",{style:{display:"flex",justifyContent:"flex-end",marginBottom:10}},React.createElement(NtVoicePill',
    'function Fi(){return React.createElement("div",{className:"rd-train"},React.createElement("div",{className:"rd-train-vp"},React.createElement(NtVoicePill');

  // ---- Wi: setup, one question per screen
  p.span('c=[{t:"How many days a week can you train?"', '"Build my plan \\u2728":"Next")))}',
    `ce=${CE},pk=(arr,val,set,unit)=>ce("div",{className:"rd-train-pick",role:"radiogroup"},arr.map(b=>ce("button",{key:b,type:"button",role:"radio","aria-checked":val===b,className:val===b?"on":"",onClick:()=>set(b)},ce("b",null,b),ce("small",null,val===b?unit:"")))),` +
    `lab=(x,y)=>ce("div",{className:"rd-train-lab"},ce("b",null,x),y!=null&&ce("span",null,y)),` +
    `tog=(k,on,click,ic,x)=>ce("button",{key:k,type:"button","aria-pressed":on,className:on?"on":"",onClick:click},ce("span",{className:"rd-train-kic"},ic),ce("span",{className:"rd-train-kt"},x),on&&ce("i",{className:"rd-train-tick"},ce(NtIcon,{name:"check",size:12,stroke:2.6}))),` +
    `c=[{t:"How many days a week?",ok:!0,body:ce(React.Fragment,null,pk([2,3,4,5,6],a.daysN,b=>l({daysN:b,days:Ut[b]}),"days"),lab("Which days?",a.days.length+" of "+a.daysN),` +
      `ce("div",{className:"rd-train-dp"},St.map((b,x)=>{const z=a.days.includes(x),k=[...a.days].sort((q1,q2)=>q1-q2).indexOf(x),ty=_t[a.daysN][k];return ce("button",{key:b,type:"button","aria-pressed":z,className:z?"on":"",onClick:()=>l({days:z?a.days.filter(F=>F!==x):a.days.length<a.daysN?[...a.days,x]:a.days})},ce("span",null,b),z&&ce(NtIcon,{name:ty==="LISS"?"run":"dumbbell",size:15}))})),` +
      `(()=>{const sN=_t[a.daysN].filter(b=>b!=="LISS").length,lN=_t[a.daysN].filter(b=>b==="LISS").length;return ce("div",{className:"rd-soft rd-train-sum"},ce("div",null,ce("b",null,sN),ce("small",null,"Strength")),lN?ce("i",null,"+"):null,lN?ce("div",null,ce("b",null,lN),ce("small",null,"LISS walks")):null,ce("i",null,"+"),ce("div",null,ce("b",null,"Daily"),ce("small",null,"Steps")))})())},` +
    `{t:"How long per session?",ok:!0,body:pk([20,30,45,60],a.mins,b=>l({mins:b}),"min")},` +
    `{t:"Where will you train?",ok:!0,body:ce(React.Fragment,null,ce("div",{className:"rd-seg"},[["home","Home"],["gym","Gym"],["both","Both"]].map(([b,x])=>ce("button",{key:b,type:"button","aria-pressed":a.place===b,className:a.place===b?"on":"",onClick:()=>l({place:b,kit:b==="home"?a.kit.filter(z=>z!=="gym"):Array.from(new Set([...a.kit,"gym"]))})},x))),` +
      `a.place!=="gym"&&ce(React.Fragment,null,lab("Your kit","Pick all you have"),ce("div",{className:"rd-train-kit"},mi.filter(([b])=>b!=="gym").map(([b,x,z])=>tog(b,a.kit.includes(b),()=>l({kit:w(a.kit,b)}),z,x)),` +
      `ce("label",{className:"rd-train-snap"},ce(NtIcon,{name:"camera",size:18}),ce("span",null,h?"Looking at your kit\\u2026":"Snap your kit"),ce("input",{type:"file",accept:"image/*",style:{display:"none"},onChange:async b=>{const x=b.target.files&&b.target.files[0];if(b.target.value="",!!x){u(!0),y("");try{const z=await vi(x),F=["none",...["db","kb","band","bench"].filter(S=>z[S])];l({kit:Array.from(new Set([...a.kit,...F]))}),y(z.seen?"I can see: "+z.seen:"Done")}catch{y("Couldn't read that photo. Tick your kit above instead.")}u(!1)}}}))),` +
      `v&&ce("div",{role:"status",className:"rd-sm rd-train-st"},v)))},` +
    `{t:"Your starting point",ok:a.q1!=null&&a.q2!=null&&a.q3!=null,body:ce(React.Fragment,null,[["q1","Lifting so far",[["New",0],["Under 6 mo",1],["6 mo +",2]]],["q2","10 press-ups on your knees",[["Not yet",0],["Just about",1],["Easily",2]]],["q3","15 squats in a row",[["Not yet",0],["Yes",1],["With weight",2]]]].map(([b,x,z])=>ce("div",{key:b,className:"rd-train-qq"},lab(x),ce("div",{className:"rd-seg"},z.map(([F,S])=>ce("button",{key:F,type:"button","aria-pressed":a[b]===S,className:a[b]===S?"on":"",onClick:()=>l({[b]:S})},F))))),` +
      `a.q1!=null&&a.q2!=null&&a.q3!=null&&ce("div",{className:"rd-card rd-train-lvl"},ce("div",null,ce("span",{className:"rd-label"},"You'll start at"),ce("b",null,["","Beginner","Intermediate","Advanced"][r])),ce("div",{className:"rd-train-lb","aria-hidden":"true"},[1,2,3].map(x=>ce("i",{key:x,className:x<=r?"on":""})))))},` +
    `{t:"Anything we should protect?",ok:!0,body:ce(React.Fragment,null,lab("Pick any that apply"),ce("div",{className:"rd-train-kit"},[["knee","\\u{1F9B5}","Knees"],["back","\\u{1F519}","Lower back"],["pelvic","\\u{1F338}","Pelvic floor / had a baby"],["meno","\\u{1F9B4}","Menopause"]].map(([b,ic,x])=>tog(b,b==="meno"?a.meno:a.care.includes(b),()=>l(b==="meno"?{meno:!a.meno}:{care:w(a.care,b)}),ic,x))),` +
      `ce("div",{className:"rd-sm rd-mut rd-train-gp"},"Pregnant, recently had surgery, or managing a heart, joint or other health condition? Please check with your GP before starting, and tell your coach."))}],` +
    `f=c[s],g=s===c.length-1;return ce("div",{className:"rd-train-setup"},ce("div",{className:"rd-train-in"},` +
      `ce("div",{className:"rd-train-top"},ce("button",{type:"button",className:"rd-train-back","aria-label":s?"Back":"Cancel",style:{visibility:s||o?"visible":"hidden"},onClick:()=>s?d(s-1):o&&o()},ce(NtIcon,{name:"chev",size:20,stroke:2.2})),ce("div",{className:"rd-train-prog"},c.map((b,x)=>ce("i",{key:x,className:x<=s?"on":""}))),ce(NtVoicePill,{say:"Voice guide on. Let's get moving!"})),` +
      `ce("div",{className:"rd-train-k"},"Plan setup \\xB7 ",s+1," of ",c.length),ce("h1",{className:"rd-h1 rd-train-q"},f.t),f.body),` +
      `ce("div",{className:"rd-train-foot"},ce("button",{type:"button",className:"rd-btn",disabled:!f.ok,onClick:()=>g?n({...a,level:r,days:a.days.length===a.daysN?a.days:Ut[a.daysN]}):d(s+1)},g?"Build my plan":"Next")))}`);

  // no-plan header above the setup is now inside the full-screen setup
  p.one('!t&&React.createElement("div",{style:{marginBottom:14}},React.createElement("h2",{style:{fontFamily:"\'Plus Jakarta Sans\', system-ui, sans-serif",fontSize:24,fontWeight:700,margin:0}},"Your training plan"),React.createElement("div",{style:{fontSize:13.5,color:e.mut,marginTop:4}},"5 quick questions, then a weekly plan made for you.")),', '');

  // ---- FiBody: plan screen (today card, week strip, formula, learn rail, more rows)
  p.span('return React.createElement("div",null,React.createElement("div",{style:{background:"#0E351D",color:"#fff",borderRadius:24,padding:"16px 18px"',
    'React.createElement("span",{style:{color:e.mut}},"\\u203A")))),',
    `const ce=${CE},kind=R=>R==="REST"?"Rest":R==="LISS"?"LISS walk":t.customWorkout?"Coach":R.length===1?"Strength "+R:R,dTot=V.filter(R=>R!=="REST").length,dDone=V.filter((R,G)=>R!=="REST"&&xe(G)).length;` +
    `return ce("div",null,` +
    // today
    `ce("div",{className:"rd-card rd-ink rd-train-today"},ce("div",{className:"rd-train-tk"},ce("span",null,"Today \\xB7 ",kind(we)),ce("b",null,wt[Z][0])),` +
      `We?ce(React.Fragment,null,ce("h2",null,We.n),ce("div",{className:"rd-mut rd-train-meta"},We.mins," min",We.coachCustom?\` \\xB7 \${We.ex.filter(x=>!x.isRest).length} exercises\`:We.planKey!=="LISS"?\` \\xB7 \${We.ex.length} moves \\xB7 \${We.style==="circuit"?\`\${We.rounds} rounds\`:\`\${We.ex[0].sets} sets each\`}\`:"",xe(_)?" \\xB7 \\u2713 done today":""),` +
        `We.ex&&We.ex.length?ce("div",{className:"rd-train-moves"},We.ex.filter(x=>!x.isRest).slice(0,6).map((x,i)=>ce("span",{key:i},x.n))):null,` +
        `ce("div",{className:"rd-train-tip"},ce(NtIcon,{name:"chart",size:18}),ce("span",null,wt[Z][1],C.week===1&&C.block>1?" New block: fresh exercises and a new rep range.":"")),` +
        `ce("div",{className:"rd-train-acts"},ce("button",{type:"button",className:"rd-btn ghost",onClick:()=>v(We)},"See workout"),ce("button",{type:"button",className:"rd-btn",onClick:()=>{We.coachCustom&&t.start&&ntDay()<t.start?(window.ntAlert||alert)("Your coach\\u2019s plan starts on "+t.start+"."):l(We)}},"\\u25B6 Start workout")))` +
      `:ce(React.Fragment,null,ce("h2",null,"Rest & recover"),ce("div",{className:"rd-mut rd-train-meta"},"Muscles grow on rest days. Still hit your steps, water and protein."),ce("div",{className:"rd-train-acts one"},ce("button",{type:"button",className:"rd-btn ghost",onClick:()=>q(!0)},"Bedtime stretch & more")))),` +
    // week
    `ce("div",{className:"rd-card rd-train-week"},ce("div",{className:"rd-train-wh"},ce("b",null,"Week ",C.week," of ",C.bw),ce("span",{className:"rd-train-tag"},"Block ",C.block),ce("button",{type:"button",className:"rd-link rd-train-all",onClick:()=>j(!0)},"All weeks",ce(NtIcon,{name:"chev",size:15,stroke:2.2}))),` +
      `ce("div",{className:"rd-train-blk",style:{gridTemplateColumns:\`repeat(\${C.bw},1fr)\`}},Array.from({length:C.bw},(R,G)=>ce("i",{key:G,className:G<C.week-1?"done":""},G===C.week-1?ce("b",{style:{width:Math.round((_+1)/7*100)+"%"}}):null))),` +
      `ce("div",{className:"rd-train-wk"},St.map((R,G)=>{const E=V[G],ge=xe(G),ke=G===_;return ce("button",{key:R,type:"button",disabled:E==="REST","aria-label":R+" "+(E==="REST"?"Rest":E==="LISS"?"LISS":t.customWorkout?"Coach":E)+(ge?" done":""),onClick:()=>E!=="REST"&&v(le(E))},ce("span",{className:"rd-train-dl"+(ke?" now":"")},R[0]),ce("span",{className:"rd-train-dt"+(ge?" done":E==="REST"?" rest":ke?" now":"")},ge?ce(NtIcon,{name:"check",size:18,stroke:2.6}):E==="REST"?null:E==="LISS"?ce(NtIcon,{name:"run",size:20}):t.customWorkout?ce(React.Fragment,null,ce(NtIcon,{name:"dumbbell",size:18}),ce("span",{className:"rd-train-sr"},"Coach")):E.length<=2?E:ce(NtIcon,{name:"dumbbell",size:18})))})),` +
      `ce("div",{className:"rd-train-wf"},ce("span",{className:"rd-mut"},dDone," of ",dTot," done \\xB7 ",t.customWorkout?t.template||t.customWorkout.n:["","Beginner","Intermediate","Advanced"][t.a.level]," \\xB7 ",t.a.place==="both"?"Home & gym":t.a.place==="gym"?"Gym":"Home"),!t.customWorkout&&ce("button",{type:"button",className:"rd-link",onClick:()=>a(!0)},"Change"))),` +
    // formula
    `ce("div",{className:"rd-sh"},ce("h2",null,"Your formula"),xi[0]&&ce("button",{type:"button",className:"rd-link",onClick:()=>g(xi[0])},"Why it works")),` +
    `ce(Un,{plan:t,target:z,stepsT:Ne,cfg:S,sched:V,age:be}),` +
    // learn
    `ce("div",{className:"rd-sh"},ce("h2",null,"Learn in 30 seconds")),ce("div",{className:"rd-train-learn"},xi.map(R=>ce("button",{key:R.id,type:"button",className:"rd-train-lc",onClick:()=>g(R)},ce("span",{className:"rd-train-li"},R.e),ce("b",null,R.t)))),` +
    // more
    `ce("div",{className:"rd-sh"},ce("h2",null,"More")),ce("div",{className:"rd-card rd-train-more"},[["chart","Training log & personal bests",()=>P(!0)],["pencil","Log a class or other workout",()=>w({blank:!0})],["book","Workout library",()=>q(!0)]].map(([R,G,E])=>ce("button",{key:G,type:"button",className:"rd-row",onClick:E},ce(NtIcon,{name:R,size:20}),ce("span",{className:"rd-train-rt"},G),ce(NtIcon,{name:"chev",size:18,stroke:2}))),ce(wo,{compact:"row"})),`);

  // ---- wo: calendar reminders as a More row
  p.one('return React.createElement("div",null,React.createElement("button",{onClick:a,style:{width:"100%",border:t?',
    'if(t==="row")return React.createElement(React.Fragment,null,React.createElement("button",{type:"button",className:"rd-row",onClick:a},React.createElement(NtIcon,{name:"calendar",size:20}),React.createElement("span",{className:"rd-train-rt"},"Add reminders to calendar"),React.createElement(NtIcon,{name:"chev",size:18,stroke:2})),n&&React.createElement("div",{role:"status",className:"rd-sm rd-mut rd-train-st"},n));return React.createElement("div",null,React.createElement("button",{onClick:a,style:{width:"100%",border:t?');

  // ---- Un: "Your formula" rows
  p.span('return React.createElement("div",{style:{background:e.card,borderRadius:20,padding:16,marginBottom:14,boxShadow:"0 0 0 1px rgba(15,36,24,.06)"}},React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline"}},React.createElement("div",{style:{fontFamily:"\'Plus Jakarta Sans\', system-ui, sans-serif",fontSize:18,fontWeight:700}},"Your weight-loss protocol")',
    'marginBottom:10}},$.why))))}',
    `const ce=${CE},goal=ntStepsGoal(t),Bx={food:{ic:"bowl",t:"Food",sub:m?\`\${w} g protein\`:"Set in Food \\u2192 Plan",v:m?m.toLocaleString():"",u:m?" kcal":""},str:{ic:"dumbbell",t:"Strength",sub:f.join(" \\xB7 ")+" \\xB7 "+b,v:f.length+"\\xD7",u:" "+t.a.mins+" min"},liss:{ic:"run",t:"LISS walk",sub:g.join(" \\xB7 ")+" \\xB7 "+z,v:g.length+"\\xD7",u:" 30\\u201345 min"},water:{ic:"drop",t:"Water",sub:"A glass with every meal",v:a.waterL||3,u:" L"}},` +
    `row=$=>{const X=Bx[$.id];return ce("div",{key:$.id,className:"rd-train-fr"},ce("button",{type:"button",className:"rd-row",onClick:()=>l(y===$.id?null:$.id),"aria-expanded":y===$.id},ce(NtIcon,{name:X.ic,size:22}),ce("span",{className:"rd-train-ft"},ce("b",null,X.t),ce("small",null,X.sub)),ce("span",{className:"rd-train-fv"},X.v,ce("small",null,X.u))),y===$.id&&ce("div",{className:"rd-soft rd-train-why"},$.why))},` +
    `ord=["str","liss"].map(k=>B.find($=>$.id===k)).filter(Boolean),rest=["water","food"].map(k=>B.find($=>$.id===k));` +
    `return ce("div",{className:"rd-card rd-train-formula"},ord.map(row),` +
      `ce("div",{className:"rd-train-fr rd-train-steps"},ce("div",{className:"rd-row"},ce(NtIcon,{name:"shoe",size:22}),ce("span",{className:"rd-train-ft"},ce("b",null,"Steps"),ce("small",null,o<goal?\`Building up to \${goal.toLocaleString()}\`:\`\${o.toLocaleString()} steps a day\`)),ce("span",{className:"rd-train-fv"},d!=null?d.toLocaleString():"0",ce("small",null," / ",o.toLocaleString()))),` +
        `ce("div",{className:"rd-bar"},ce("i",{style:{width:S+"%"}})),ce("div",{className:"rd-train-sa"},ce(NtHC,null),ce("button",{type:"button",className:"rd-train-mini","aria-expanded":ad,onClick:()=>setAd(!ad)},ad?"Close":"+ Add")),` +
        `ad&&ce("div",{className:"rd-train-in2"},ce("input",{"aria-label":"Today's step total",inputMode:"numeric",placeholder:"Enter today's step total",value:u,onChange:$=>v($.target.value.replace(/\\D/g,"").slice(0,5))}),ce("button",{type:"button",className:"rd-btn sm",disabled:!u,onClick:async()=>{const $=await Ci(Number(u),!0);h($),v(""),setAd(!1)}},"Save"))),` +
      `rest.map(row))}`);
  // one more hook in Un (after its existing hooks) for the Add-steps toggle
  p.one('function Un({plan:t,target:n,stepsT:o,cfg:a,sched:i,age:s}){const[d,h]=p(null),[u,v]=p(""),[y,l]=p(null);',
    'function Un({plan:t,target:n,stepsT:o,cfg:a,sched:i,age:s}){const[d,h]=p(null),[u,v]=p(""),[y,l]=p(null),[ad,setAd]=p(!1);');

  p.css(`#root .rd-train-vp{display:flex;justify-content:flex-end;align-items:flex-start;height:0;position:relative;top:-40px;z-index:2}
#root .rd-train .rd-sh h2{font-size:19px;font-weight:800;color:#0E351D;margin:0}
#root .rd-train-today{border-radius:24px;padding:20px}
#root .rd-train-tk{display:flex;justify-content:space-between;font-size:13px;font-weight:700;color:rgba(255,255,255,.7)}
#root .rd-train-tk b{color:#5DBC01}
#root .rd-train-today h2{font-size:28px;font-weight:800;letter-spacing:-.02em;margin:6px 0 2px;color:#fff;line-height:1.15}
#root .rd-train-meta{font-size:14px}
#root .rd-train-moves{display:flex;flex-wrap:wrap;gap:6px;margin:16px 0 0}
#root .rd-train-moves span{padding:6px 11px;border-radius:999px;background:rgba(255,255,255,.1);font-size:13px;font-weight:600}
#root .rd-train-tip{display:flex;gap:10px;align-items:flex-start;font-size:13px;line-height:1.4;color:rgba(255,255,255,.75);padding:12px 0 16px;margin-top:16px;border-top:1px solid rgba(255,255,255,.12)}
#root .rd-train-tip .nt-ico,#root .rd-train-tip svg{color:#5DBC01;flex:none}
#root .rd-train-acts{display:grid;grid-template-columns:1fr 1.5fr;gap:10px}
#root .rd-train-acts.one{grid-template-columns:1fr;margin-top:16px}
#root .rd-train-acts .rd-btn{min-height:50px;padding:0 10px;white-space:nowrap}
#root .rd-train-acts .rd-btn.ghost{background:rgba(255,255,255,.12);color:#fff}
#root .rd-train-wh{display:flex;align-items:center;gap:8px}
#root .rd-train-wh>b{font-size:17px;font-weight:800;color:#0E351D}
#root .rd-train-tag{padding:3px 9px;border-radius:999px;background:#EEF8E3;color:#2F7308;font-size:12px;font-weight:700}
#root .rd-train-all{margin-left:auto;display:inline-flex;align-items:center;gap:2px;min-height:40px}
#root .rd-train-blk{display:grid;gap:4px;margin:8px 0 4px}
#root .rd-train-blk i{height:5px;border-radius:99px;background:#E3E9DE;display:block;overflow:hidden}
#root .rd-train-blk i.done{background:#5DBC01}
#root .rd-train-blk i b{display:block;height:100%;background:#0E351D;border-radius:99px}
#root .rd-train-wk{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin:14px 0}
#root .rd-train-wk button{background:none;border:0;padding:0;font-family:inherit;cursor:pointer;display:grid;gap:6px;justify-items:stretch;min-width:0}
#root .rd-train-wk button:disabled{cursor:default}
#root .rd-train-dl{font-size:12px;font-weight:700;color:#66706A;text-align:center}
#root .rd-train-dl.now{color:#0E351D}
#root .rd-train-dt{height:44px;border-radius:14px;background:#EEF2EA;display:grid;place-items:center;font-size:15px;font-weight:800;color:#0E351D;position:relative}
#root .rd-train-dt.done{background:#5DBC01}
#root .rd-train-dt.now{background:#0E351D;color:#fff}
#root .rd-train-dt.rest{background:none}
#root .rd-train-dt.rest:after{content:"";width:5px;height:5px;border-radius:9px;background:#66706A;opacity:.45}
#root .rd-train-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
#root .rd-train-wf{display:flex;justify-content:space-between;align-items:center;gap:10px;border-top:1px solid #E6EAE3;padding-top:4px;font-size:13px}
#root .rd-train-wf .rd-link{min-height:40px;flex:none}
#root .rd-train-formula{padding:6px 18px}
#root .rd-train-fr+.rd-train-fr{border-top:1px solid #E6EAE3}
#root .rd-train-fr .rd-row{padding:13px 0;cursor:pointer;color:#0E351D}
#root .rd-train-ft{flex:1;min-width:0;display:grid;gap:1px}
#root .rd-train-ft b{font-size:15px;font-weight:700;color:#0E351D}
#root .rd-train-ft small{font-size:13px;color:#66706A;font-weight:500}
#root .rd-train-fv{font-size:15px;font-weight:800;color:#0E351D;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
#root .rd-train-fv small{font-size:13px;color:#66706A;font-weight:600}
#root .rd-train-why{border-radius:14px;padding:10px 12px;font-size:13px;line-height:1.5;margin:0 0 12px}
#root .rd-train-steps{padding-bottom:14px}
#root .rd-train-steps .rd-row{cursor:default}
#root .rd-train-sa>:first-child:not(button){flex:1;min-width:0}
#root .rd-train-sa{display:flex;justify-content:flex-end;align-items:flex-end;gap:8px;margin-top:10px}
#root .rd-train-mini{display:inline-flex;align-items:center;gap:5px;min-height:36px;padding:0 13px;border-radius:999px;background:#EEF2EA;font-size:13px;font-weight:700;color:#0E351D;border:0;cursor:pointer;font-family:inherit}
#root .rd-train-in2{display:flex;gap:8px;margin-top:10px}
#root .rd-train-in2 input{flex:1;min-width:0;min-height:42px;border-radius:12px;border:1px solid #E6EAE3;padding:0 12px;font-size:14px;font-family:inherit;background:#fff}
#root .rd-train-learn{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:0 16px 2px}
#root .rd-train-learn::-webkit-scrollbar{display:none}
#root .rd-train-lc{flex:none;width:150px;min-height:118px;background:#fff;border-radius:18px;padding:14px;border:0;text-align:left;display:flex;flex-direction:column;justify-content:space-between;gap:10px;cursor:pointer;font-family:inherit}
#root .rd-train-li{font-size:22px;color:#2F7308;line-height:1}
#root .rd-train-lc b{font-size:14px;font-weight:700;color:#0E351D;line-height:1.3}
#root .rd-train-more{padding:4px 18px}
#root .rd-train-more .rd-row{padding:13px 0;cursor:pointer;color:#0E351D;min-height:48px}
#root .rd-train-more .rd-row+.rd-row{border-top:1px solid #E6EAE3}
#root .rd-train-rt{flex:1;font-size:15px;font-weight:600;color:#0F2418}
#root .rd-train-more .rd-row>:last-child{color:#66706A}
#root .rd-train-st{color:#2F7308;padding:0 0 10px}
#root .rd-btn:disabled{opacity:.45;cursor:default}
/* setup: one question per screen */
#root .rd-train-setup{position:fixed;inset:0;z-index:55;background:#F3F6F1;overflow-y:auto;padding:calc(14px + env(safe-area-inset-top,0px)) 20px calc(170px + env(safe-area-inset-bottom,0px))}
#root .rd-train-in{max-width:480px;margin:0 auto}
#root .rd-train-top{display:flex;align-items:center;gap:12px;min-height:44px;margin-bottom:22px}
#root .rd-train-back{width:40px;height:40px;border-radius:999px;background:#fff;border:0;display:grid;place-items:center;color:#0E351D;cursor:pointer;flex:none;padding:0}
#root .rd-train-back>*{transform:rotate(90deg)}
#root .rd-train-more .rd-row>:last-child,#root .rd-train-all>*{transform:rotate(-90deg)}
#root .rd-train-prog{flex:1;display:flex;gap:6px}
#root .rd-train-prog i{flex:1;height:4px;border-radius:99px;background:#E3E9DE}
#root .rd-train-prog i.on{background:#0E351D}
#root .rd-train-k{font-size:13px;font-weight:700;color:#2F7308}
#root .rd-train-q{margin:6px 0 26px}
#root .rd-train-pick{display:flex;justify-content:space-around;align-items:flex-start;margin:4px 0 22px}
#root .rd-train-pick button{background:none;border:0;cursor:pointer;font-family:inherit;min-width:48px;min-height:64px;display:grid;justify-items:center;align-content:start;padding:4px 0;color:#66706A}
#root .rd-train-pick b{font-size:26px;font-weight:600;height:48px;display:flex;align-items:center}
#root .rd-train-pick small{font-size:13px;font-weight:600;min-height:16px}
#root .rd-train-pick button.on{color:#0E351D}
#root .rd-train-pick button.on b{font-size:48px;font-weight:800;letter-spacing:-.03em}
#root .rd-train-lab{display:flex;justify-content:space-between;align-items:baseline;margin:0 0 10px}
#root .rd-train-lab b{font-size:15px;font-weight:700;color:#0F2418}
#root .rd-train-lab span{font-size:13px;color:#66706A}
#root .rd-train-dp{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}
#root .rd-train-dp button{min-height:64px;border-radius:14px;border:0;background:#fff;color:#66706A;font-family:inherit;font-size:13px;font-weight:700;display:grid;align-content:start;justify-items:center;gap:6px;padding:12px 0 8px;cursor:pointer}
#root .rd-train-dp button.on{background:#0E351D;color:#fff}
#root .rd-train-dp button.on>:last-child{color:#5DBC01}
#root .rd-train-sum{display:flex;justify-content:space-around;align-items:center;border-radius:20px;padding:16px 10px;margin-top:12px;text-align:center}
#root .rd-train-sum div{display:grid}
#root .rd-train-sum b{font-size:22px;font-weight:800;color:#0E351D;line-height:1.2}
#root .rd-train-sum small{font-size:12.5px;color:#66706A}
#root .rd-train-sum i{font-style:normal;font-size:18px;font-weight:700;color:#2F7308}
#root .rd-train-setup .rd-seg{margin-bottom:22px}
#root .rd-train-setup .rd-seg button{min-height:42px}
#root .rd-train-kit{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#root .rd-train-kit button,#root .rd-train-snap{position:relative;display:flex;align-items:center;gap:10px;min-height:56px;padding:10px 12px;border-radius:16px;border:2px solid transparent;background:#fff;font-family:inherit;font-size:14px;font-weight:700;color:#0F2418;text-align:left;cursor:pointer}
#root .rd-train-kit button.on{border-color:#0E351D}
#root .rd-train-kic{flex:none;font-size:18px;color:#0E351D}
#root .rd-train-kt{flex:1;line-height:1.25}
#root .rd-train-tick{flex:none;width:20px;height:20px;border-radius:99px;background:#5DBC01;color:#fff;display:grid;place-items:center}
#root .rd-train-snap{background:#EEF8E3;color:#2F7308}
#root .rd-train-qq{margin-bottom:4px}
#root .rd-train-qq .rd-seg button{font-size:13px}
#root .rd-train-lvl{display:flex;justify-content:space-between;align-items:center;padding:18px}
#root .rd-train-lvl>div:first-child{display:grid;gap:2px}
#root .rd-train-lvl b{font-size:21px;font-weight:800;color:#0E351D}
#root .rd-train-lb{display:flex;gap:4px}
#root .rd-train-lb i{width:28px;height:5px;border-radius:99px;background:#E3E9DE}
#root .rd-train-lb i.on{background:#5DBC01}
#root .rd-train-gp{line-height:1.45;margin-top:14px}
#root .rd-train-foot{position:fixed;left:0;right:0;bottom:calc(64px + env(safe-area-inset-bottom,0px));padding:12px 20px;background:#F3F6F1;z-index:56}
#root .rd-train-foot .rd-btn{max-width:480px;margin:0 auto;min-height:52px}`);
};
