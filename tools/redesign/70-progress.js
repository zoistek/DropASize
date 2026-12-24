// Progress tab: underline sub-tabs + Journey (Oi) redesign: weight card, 5-part level bar, week dot grid, badge coins.
module.exports = (p) => {
  // 1. Sub-tab bar -> "Progress" title + rd-tabs (plain text, "Photos" instead of "Before & after")
  p.span('["journey","checkin","photos","group","wins","body","habits","book","clients","board"].includes(t)&&React.createElement("div",{style:{display:"flex",gap:6,marginBottom:16,',
    'React.createElement(Ke,{name:En[L],size:15,stroke:2}),ae)))',
    '["journey","checkin","photos","group","wins","body","habits","book","clients","board"].includes(t)&&React.createElement(React.Fragment,null,t==="journey"&&React.createElement("h1",{className:"rd-h1 rd-progress-h1"},"Progress"),React.createElement("div",{className:"rd-tabs",role:"tablist"},[["journey","Journey"],["board","Leaderboard"],["checkin","Check-in"],["photos","Photos"],["group","Squad"],["habits","Habits"]].map(([L,ae])=>React.createElement("button",{key:L,role:"tab","aria-selected":t===L,className:t===L?"on":"",onClick:()=>n(L)},ae))))');

  // 2. Share moves into the "This week" header (Fo stays untouched; it is also used elsewhere)
  // drop the 2nd journey child entirely: two siblings with the same NtSafe key make React keep stale Journey content on other tabs
  p.one(',t==="journey"&&React.createElement(NtSafe,{key:"t===\\"journey\\"#2"},React.createElement(Fo,null))', '');

  // 3. Load real weights for the card: profile.weight / profile.goal / checkins[].weight
  p.one('o({facts:C,pts:Z,', 'o({wt:await(async()=>{const pr=await ie("profile",{}),ck=await ie("checkins",[]);const pts=(Array.isArray(ck)?ck:[]).filter(x=>x&&Number(x.weight)>0).map(x=>({w:Number(x.weight),d:x.date||""}));return{start:Number(pr&&pr.weight)||(pts[0]?pts[0].w:null),goal:Number(pr&&pr.goal)||null,pts}})(),facts:C,pts:Z,');

  // 4. Helper components, defined right before Oi
  p.one('function Oi({go:t}){', `function NtRdShare(){const[t,n]=p(!1);return React.createElement(React.Fragment,null,React.createElement("button",{className:"rd-link",onClick:()=>n(!0)},"Share"),t&&React.createElement(aa,{onClose:()=>n(!1)}))}
function NtRdWeight({wt,go}){const h=React.createElement,ps=wt.pts||[],s=wt.start,g=wt.goal,now=ps.length?ps[ps.length-1].w:null,f=x=>(Math.round(x*10)/10).toFixed(1),lost=s&&now!=null?s-now:null;
let chart=null;if(ps.length){const vals=ps.map(x=>x.w).concat(g?[g]:[]);let lo=Math.floor(Math.min(...vals))-1,hi=Math.ceil(Math.max(...vals))+1;const st=Math.max(1,Math.ceil((hi-lo)/4));hi=lo+4*st;
const Y=v=>12+(hi-v)/(hi-lo)*112,X=i=>ps.length<2?135:8+i*254/(ps.length-1),n=ps.length,xi=n<=4?ps.map((_,i)=>i):[0,Math.round((n-1)/3),Math.round(2*(n-1)/3),n-1];
chart=h("svg",{className:"rd-progress-chart",viewBox:"0 0 320 150",role:"img","aria-label":"Weight line"},[0,1,2,3,4].map(k=>{const v=lo+k*st;return h("g",{key:k},h("line",{x1:0,x2:270,y1:Y(v),y2:Y(v),stroke:"#E6EAE3"}),h("text",{x:316,y:Y(v)+4,textAnchor:"end",fontSize:12,fill:"#66706A"},v))}),
g?h("g",null,h("line",{x1:0,x2:270,y1:Y(g),y2:Y(g),stroke:"#0E351D",strokeWidth:2,strokeDasharray:"5 5"}),h("text",{x:0,y:Y(g)-7,fontSize:12,fontWeight:700,fill:"#0E351D"},"Goal")):null,
n>1?h("polyline",{points:ps.map((x,i)=>X(i)+","+Y(x.w)).join(" "),fill:"none",stroke:"#5DBC01",strokeWidth:3,strokeLinejoin:"round",strokeLinecap:"round"}):null,
ps.map((x,i)=>i===n-1?h("circle",{key:i,cx:X(i),cy:Y(x.w),r:7,fill:"#fff",stroke:"#0E351D",strokeWidth:3}):h("circle",{key:i,cx:X(i),cy:Y(x.w),r:4.5,fill:"#5DBC01"})),
xi.map((i,k)=>h("text",{key:"x"+k,x:X(i),y:146,fontSize:12,fill:"#66706A",textAnchor:n<2?"middle":i===0?"start":i===n-1?"end":"middle"},ps[i].d)))}
return h("div",{className:"rd-card rd-progress-w"},h("div",{className:"rd-progress-wtop"},h("div",null,h("div",{className:"rd-label"},lost==null?"Start weight":lost>=0?"Lost so far":"Up so far"),
h("div",{className:"rd-progress-big"},h("span",{className:"rd-num"},lost==null?(s?f(s):"\\u2013"):f(Math.abs(lost))),h("span",{className:"rd-progress-u"},"kg")),
now!=null&&g&&now>g?h("div",{className:"rd-progress-togo"},f(now-g)," kg to goal"):null),h("button",{className:"rd-btn sm",onClick:()=>go("checkin")},"+ Weigh-in")),
chart||h("div",{className:"rd-mut rd-sm rd-progress-empty"},"Weigh in to start your line."),
h("div",{className:"rd-progress-stats"},[["Start",s],["Now",now],["Goal",g]].map(([l,v])=>h("div",{key:l},h("span",{className:"rd-mut"},l),h("b",null,v?f(v):"\\u2013")))))}
function Oi({go:t}){`);

  // 5. Journey home render: weight card, level, week dots, challenge (unchanged), badge coins
  p.span('const Y=(n.week[1].of,"");return React.createElement("div",null,React.createElement("h1",{style:{...q,fontSize:26,marginBottom:12}},"My Journey"),',
    'React.createElement("span",{style:{fontSize:11.5,fontWeight:600,lineHeight:1.25}},Z))))),',
    'const Y=(n.week[1].of,"");return React.createElement("div",{className:"rd-progress"},React.createElement(NtRdWeight,{wt:n.wt||{pts:[]},go:t}),' +
    'React.createElement("div",{className:"rd-card"},React.createElement("div",{className:"rd-progress-lv"},React.createElement("div",null,React.createElement("b",{className:"rd-progress-lvname"},T.name),React.createElement("div",{className:"rd-mut rd-sm"},"Level ",T.i+1," of 5",T.next?React.createElement(React.Fragment,null," \\u00b7 ",T.toNext.toLocaleString()," pts to ",React.createElement("b",{className:"rd-progress-ink"},T.next)):null)),React.createElement("div",{className:"rd-progress-pts"},React.createElement("b",null,n.pts.toLocaleString())," pts")),' +
    'React.createElement("div",{className:"rd-progress-seg"},vt.map(([C],Z)=>React.createElement("div",{key:C,className:Z<=T.i?"on":""},React.createElement("div",{className:"rd-bar"},React.createElement("i",{style:{width:(Z<T.i?100:Z===T.i?Math.max(6,Math.round(T.pct*100)):0)+"%"}})),React.createElement("span",null,C))))),' +
    'React.createElement("div",{className:"rd-sh"},React.createElement("span",null,React.createElement("b",null,"This week")," ",React.createElement("span",{className:"rd-progress-plus"},"+",se," pts")),React.createElement(NtRdShare,null)),' +
    'React.createElement("div",{className:"rd-card rd-progress-week"},n.week.map(C=>React.createElement("div",{key:C.n,className:"rd-progress-wrow"},React.createElement("span",{className:"rd-title"},{"Strength workouts":"Strength","LISS sessions":"LISS","Steps target":"Steps","3 litres water":"Water 3L","Meals logged":"Meals","Mindset tasks":"Mindset"}[C.n]||C.n),React.createElement("span",{className:"rd-progress-dots","aria-hidden":"true"},Array.from({length:C.of},(_,k)=>React.createElement("i",{key:k,className:k<C.c?"on":""}))),React.createElement("b",{className:"rd-progress-cnt"},C.c,React.createElement("span",{className:"rd-mut"},"/",C.of))))),' +
    'P&&!N.broken&&React.createElement(Mi,{ch:P,c:N}),' +
    'React.createElement("div",{className:"rd-sh"},React.createElement("b",null,"Badges"),React.createElement("span",{className:"rd-mut rd-sm"},n.badges.filter(C=>C[2]).length," of ",n.badges.length)),' +
    'React.createElement("div",{className:"rd-progress-coins"},n.badges.map(([C,Z,V])=>React.createElement("div",{key:Z,className:V?"on":""},React.createElement("span",null,C),React.createElement("small",null,Z)))),');

  p.css(`#root .rd-progress-h1{margin:4px 0 6px}
#root .rd-progress-w{padding:18px 18px 0;overflow:hidden}
#root .rd-progress-wtop{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
#root .rd-progress-big{display:flex;align-items:baseline;gap:3px;margin:6px 0 4px}
#root .rd-progress-u{font-size:18px;font-weight:700;color:#0E351D}
#root .rd-progress-togo{font-size:13.5px;font-weight:700;color:#2F7308}
#root .rd-progress-chart{display:block;width:100%;height:auto;margin:14px 0 6px;overflow:visible}
#root .rd-progress-empty{margin:12px 0 14px}
#root .rd-progress-stats{display:grid;grid-template-columns:repeat(3,1fr);margin:0 -18px;border-top:1px solid #E6EAE3}
#root .rd-progress-stats>div{display:flex;flex-direction:column;align-items:center;gap:2px;padding:12px 0}
#root .rd-progress-stats>div+div{border-left:1px solid #E6EAE3}
#root .rd-progress-stats span{font-size:13px;font-weight:600}#root .rd-progress-stats b{font-size:17px;font-weight:800;color:#0E351D}
#root .rd-progress-lv{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
#root .rd-progress-lvname{font-size:24px;font-weight:800;color:#0E351D;letter-spacing:-.01em}
#root .rd-progress-ink{color:#0E351D}
#root .rd-progress-pts{font-size:13px;color:#66706A;white-space:nowrap}#root .rd-progress-pts b{font-size:24px;font-weight:800;color:#0E351D}
#root .rd-progress-seg{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:14px}
#root .rd-progress-seg span{display:block;margin-top:8px;font-size:12px;font-weight:600;color:#66706A}
#root .rd-progress-seg .on span{color:#0E351D;font-weight:700}
#root .rd-progress-plus{font-size:13.5px;font-weight:700;color:#2F7308}
#root .rd-progress-week{padding:4px 18px}
#root .rd-progress-wrow{display:flex;align-items:center;gap:10px;min-height:48px}
#root .rd-progress-wrow+.rd-progress-wrow{border-top:1px solid #E6EAE3}
#root .rd-progress-wrow .rd-title{width:76px;flex:none}
#root .rd-progress-dots{flex:1;display:flex;gap:5px;flex-wrap:wrap}
#root .rd-progress-dots i{width:15px;height:15px;border-radius:99px;background:#E3E9DE}#root .rd-progress-dots i.on{background:#5DBC01}
#root .rd-progress-cnt{font-size:14px;font-weight:800;color:#0E351D;white-space:nowrap}
#root .rd-progress-coins{display:flex;gap:14px;overflow-x:auto;scrollbar-width:none;padding:2px 2px 8px;margin-bottom:12px}#root .rd-progress-coins::-webkit-scrollbar{display:none}
#root .rd-progress-coins>div{flex:none;width:78px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
#root .rd-progress-coins>div>span{width:64px;height:64px;border-radius:99px;display:grid;place-items:center;background:#fff;box-shadow:inset 0 0 0 4px #E3E9DE;font-size:16px;font-weight:800;color:#66706A}
#root .rd-progress-coins>div.on>span{box-shadow:inset 0 0 0 4px #5DBC01;color:#0E351D}
#root .rd-progress-coins small{font-size:12px;font-weight:600;color:#0F2418;line-height:1.25}`);
};
