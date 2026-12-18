// 007 Train redesign, part 2: pick moves from the exercise library (builder + quick log) with pictures,
// a Progress tab in the training log (minutes per week + sets per muscle), PB pictures,
// and a "Short on time / Low energy" tweak on today's strength card built by the existing plan engine (_n).
// No data changes: tweaked sessions save to the log exactly like the normal session.
module.exports = (p) => {
  // ---- Exercise library: pick mode
  p.one('return ce("div",{className:"rd-exl",role:"dialog","aria-modal":"true","aria-label":"Exercises"}',
    'return ce("div",{className:"rd-exl"+(props.onPick?" rd-exl-pick":""),role:"dialog","aria-modal":"true","aria-label":props.onPick?"Pick an exercise":"Exercises"}');
  p.one('ce("div",{className:"rd-exl-h"},ce("h2",null,"Exercises")',
    'ce("div",{className:"rd-exl-h"},ce("h2",null,props.onPick?"Pick an exercise":"Exercises")');
  p.one('className:"rd-exl-row",onClick:function(){setSel(x)}',
    'className:"rd-exl-row",onClick:function(){props.onPick?props.onPick(x):setSel(x)}');

  // ---- progress view for the training log
  const PROG = String.raw`function ntTimed(x){return x.s>0||x.m==="Cardio"||x.m==="Mobility"}
function NtTrainProg(props){var ce=React.createElement,S=props.sessions||[],day=function(d){var t=new Date(d+"T12:00:00");t.setDate(t.getDate()-(t.getDay()+6)%7);return pt(t)},now=day(pt(new Date())),weeks=[];for(var i=7;i>=0;i--){var w=new Date(now+"T12:00:00");w.setDate(w.getDate()-7*i);weeks.push({k:pt(w),d:w,m:0,n:0})}
S.forEach(function(s){var k=s.date&&day(s.date);weeks.forEach(function(w){if(w.k===k){w.m+=Math.round((s.secs||0)/60);w.n++}})});
var max=Math.max(30,Math.max.apply(null,weeks.map(function(w){return w.m}))),from=pt(new Date(Date.now()-6*864e5)),mus={};
S.filter(function(s){return s.date>=from}).forEach(function(s){(s.sets||[]).forEach(function(x){var m=ntMuscle(String(x.n||"").replace(/ \xB7 (left|right)$/,""));mus[m]=(mus[m]||0)+1})});
var mk=Object.keys(mus).sort(function(a,b){return mus[b]-mus[a]}),mm=Math.max.apply(null,mk.map(function(k){return mus[k]}).concat(1));
if(!S.length)return ce("div",{className:"rd-mut",style:{fontSize:14,padding:"10px 0"}},"Finish or log a workout and your progress shows here.");
return ce("div",{className:"rd-prog"},ce("h3",null,"Minutes per week"),ce("div",{className:"rd-prog-bars",role:"img","aria-label":"Minutes trained per week, last 8 weeks: "+weeks.map(function(w){return w.m}).join(", ")},weeks.map(function(w,i){return ce("div",{key:w.k,className:i===weeks.length-1?"now":""},ce("b",null,w.m||""),ce("i",{style:{height:Math.round(w.m/max*100)+"%"}}),ce("small",null,i===weeks.length-1?"This wk":w.d.getDate()+"/"+(w.d.getMonth()+1)))})),
ce("h3",null,"Sets per muscle, last 7 days"),mk.length?ce("div",{className:"rd-prog-mus"},mk.map(function(k){return ce("div",{key:k},ce("span",null,k),ce("i",null,ce("b",{style:{width:Math.round(mus[k]/mm*100)+"%"}})),ce("em",null,mus[k]))})):ce("div",{className:"rd-mut",style:{fontSize:13.5}},"No sets logged in the last 7 days."));}
`;
  p.one('function FiBody(){', PROG + 'function FiBody(){');

  // ---- builder: thumbnails + pick from library
  p.one('const[i,s]=p(()=>JSON.parse(JSON.stringify(xt(t)))),[d,h]=p(!1),',
    'const[i,s]=p(()=>JSON.parse(JSON.stringify(xt(t)))),[d,h]=p(!1),[pk,spk]=p(!1),');
  p.one('React.createElement("span",{style:{fontWeight:700,color:e.mut,width:18}},r+1),',
    'ntExImg(w.n)?React.createElement("img",{src:ntExImg(w.n),alt:"Move "+(r+1),className:"rd-yi-th"}):React.createElement("span",{style:{fontWeight:700,color:e.mut,width:18}},r+1),');
  p.one('React.createElement("button",{onClick:()=>u({ex:[...i.ex,{n:"",r:"10"',
    'React.createElement("button",{type:"button",className:"rd-pick-btn",onClick:()=>spk(!0),style:{...tt(e.leafLight,e.leaf),width:"100%",padding:"12px 0",fontSize:14,marginBottom:8}},"Pick from exercise library"),pk&&React.createElement(NtExLib,{onPick:x=>{const tm=ntTimed(x);u({ex:[...i.ex,{n:x.n,...(tm?{s:x.s||30}:{r:"10"}),sets:i.style==="sets"?3:i.rounds,rest:i.style==="sets"?60:i.rest}]});spk(!1)},onClose:()=>spk(!1)}),React.createElement("button",{onClick:()=>u({ex:[...i.ex,{n:"",r:"10"');

  // ---- quick log: thumbnails + pick from library (timed moves log seconds)
  p.one('[h,u]=p(t?t.mins:45),', '[h,u]=p(t?t.mins:45),[pk,spk]=p(!1),');
  p.one('React.createElement("input",{"aria-label":`Exercise ${f+1}`,',
    'ntExImg(c.n)&&React.createElement("img",{src:ntExImg(c.n),alt:"",className:"rd-yi-th"}),React.createElement("input",{"aria-label":`Exercise ${f+1}`,');
  p.one('React.createElement("button",{onClick:()=>y([...v,{n:"",timed:!1',
    'React.createElement("button",{type:"button",className:"rd-pick-btn",onClick:()=>spk(!0),style:{...tt(e.leafLight,e.leaf),width:"100%",padding:"12px 0",fontSize:14,marginBottom:8}},"Pick from exercise library"),pk&&React.createElement(NtExLib,{stats:n,onPick:x=>{const tm=ntTimed(x),g=n.last[x.k];y([...v.filter(q=>q.n.trim()),{n:x.n,timed:tm,sets:tm?[{secs:x.s||30}]:[1,2,3].map(()=>({reps:g&&g.reps||10,kg:g&&g.kg||""}))}]);spk(!1)},onClose:()=>spk(!1)}),React.createElement("button",{onClick:()=>y([...v,{n:"",timed:!1');

  // ---- training log: Progress tab + PB pictures
  p.one('[["sessions","Sessions"],["pbs","Personal bests"]]', '[["sessions","Sessions"],["prog","Progress"],["pbs","Personal bests"]]');
  p.one('i==="sessions"?y.length===0', 'i==="prog"?React.createElement(NtTrainProg,{sessions:t}):i==="sessions"?y.length===0');
  p.one('React.createElement("div",null,React.createElement("div",{style:{fontSize:14,fontWeight:700}},c.n),',
    'React.createElement("div",{style:{display:"flex",alignItems:"center",gap:10}},ntExImg(c.n)&&React.createElement("img",{src:ntExImg(c.n),alt:"",className:"rd-yi-th"}),React.createElement("div",null,React.createElement("div",{style:{fontSize:14,fontWeight:700}},c.n),');
  p.one('r(c.date))),React.createElement("div",{style:{fontFamily:"\'Plus Jakarta Sans\', system-ui, sans-serif",fontSize:18',
    'r(c.date)))),React.createElement("div",{style:{fontFamily:"\'Plus Jakarta Sans\', system-ui, sans-serif",fontSize:18');

  // ---- today: Short on time / Low energy, rebuilt by the plan engine
  p.one('[exO,exl]=p(!1);', '[exO,exl]=p(!1),[tw,stw]=p(null);');
  p.one('we=V[_],We=le(we),',
    'we=V[_],twOk=we!=="LISS"&&we!=="REST"&&!t.customWorkout,We=(()=>{const b=le(we);if(!tw||!twOk||!b)return b;try{const X={...t.a,meno:t.a.meno||/meno/i.test(String(z.lifeStage||""))},M0=X.mins||30;let m=tw==="short"?Math.max(12,Math.min(20,Math.round(M0/2))):Math.max(15,Math.round(M0*.7));for(;m>=8;m-=4){const XX=tw==="short"?{...X,mins:m}:{...X,mins:m,level:1},q=_n(we,XX,C.block,C.week,C.bw,Y,t.swaps);if(q&&(!(b.mins>0)||(tw==="short"?q.mins<b.mins:q.mins<=b.mins)))return{...q,tweak:tw,twX:XX}}return b}catch{return b}})(),');
  // a swap (and its Undo) rebuilds from the tweaked inputs, so the session keeps Short on time / Low energy
  p.one('const K=R.planKey+":"+G.slot,X={...t.a,', 'const K=R.planKey+":"+G.slot,X=R.twX||{...t.a,');
  p.one('v(_n(R.planKey,X,C.block,C.week,C.bw,Y,W));}', 'v((w2=>w2&&R.tweak?{...w2,tweak:R.tweak,twX:R.twX}:w2)(_n(R.planKey,X,C.block,C.week,C.bw,Y,W)));}');
  p.one('):ce(React.Fragment,null,ce("h2",null,"Rest & recover")',
    ',twOk?ce("div",{className:"rd-train-tw",role:"group","aria-label":"Adjust today"},[["short","Short on time"],["low","Low energy"]].map(([k,lb])=>ce("button",{key:k,type:"button","aria-pressed":tw===k,className:tw===k?"on":"",onClick:()=>stw(tw===k?null:k)},lb))):null):ce(React.Fragment,null,ce("h2",null,"Rest & recover")');

  p.css(String.raw`#root .rd-exl-pick{z-index:95}
#root .rd-yi-th{width:36px;height:36px;border-radius:10px;object-fit:cover;background:#fff;flex:none;box-shadow:0 0 0 1px #E6EAE3}
#root .rd-train-tw{display:flex;gap:8px;margin-top:12px}
#root .rd-train-tw button{flex:1;border:0;border-radius:999px;padding:9px 8px;background:rgba(255,255,255,.1);color:#fff;font-family:inherit;font-weight:700;font-size:13px;line-height:1.2;cursor:pointer;min-height:40px}
#root .rd-train-tw button.on{background:#fff;color:#0E351D}
#root .rd-prog h3{font-size:15px;font-weight:800;color:#0E351D;margin:6px 0 10px}
#root .rd-prog-bars{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;align-items:end;height:150px;background:#fff;border-radius:16px;padding:12px 10px 8px;margin-bottom:18px}
#root .rd-prog-bars div{display:grid;grid-template-rows:auto 1fr auto;height:100%;text-align:center;gap:4px}
#root .rd-prog-bars i{align-self:end;display:block;min-height:3px;border-radius:6px;background:#CFE8B4}
#root .rd-prog-bars .now i{background:#5DBC01}
#root .rd-prog-bars b{font-size:11px;color:#0E351D;font-variant-numeric:tabular-nums}
#root .rd-prog-bars small{font-size:10.5px;color:#66706A;white-space:nowrap}
#root .rd-prog-mus{background:#fff;border-radius:16px;padding:12px 14px;display:grid;gap:10px}
#root .rd-prog-mus div{display:grid;grid-template-columns:78px 1fr 26px;align-items:center;gap:8px;font-size:13px}
#root .rd-prog-mus span{font-weight:700;color:#0E351D}
#root .rd-prog-mus i{height:10px;border-radius:99px;background:#EEF1EB;overflow:hidden;display:block}
#root .rd-prog-mus i b{display:block;height:100%;background:#5DBC01;border-radius:99px}
#root .rd-prog-mus em{font-style:normal;font-weight:800;text-align:right;font-variant-numeric:tabular-nums;color:#0E351D}`);
};
