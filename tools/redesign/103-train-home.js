// 007 Train redesign, part 1: Train home (photo hero, goal ring, quick actions, explore tiles, lean formula),
// a browsable Exercise library (muscle + equipment filters, detail sheet) and library filter presets.
// Nothing is removed: every exercise from it / fi / Nt / the coach plan stays reachable.
module.exports = (p) => {
  // ---- shared helpers + the Exercise library, placed in FiBody's scope
  const MUSCLE = String.raw`function ntMuscle(n,pat){var s=String(n||"").toLowerCase(),R=[["Mobility",/stretch|arm circle|arm swing|leg swing|cat.cow|child.s pose|foam roll|breath|shoulder roll|neck/],["Legs",/leg curl|leg extension|leg press|calf|hamstring curl|step.?up/],["Glutes",/glute|hip thrust|bridge|clam|abduct|donkey|hydrant|frog|pull-through|deadlift|good morning|kettlebell swing|\bswing\b/],["Cardio",/\bwalk\b|brisk|^march|seated march|treadmill|\bbike\b|cycl|rowing|cross-trainer|elliptical|zumba|danc|skipping|jumping jack|step touch|stair|swim|hiit|burpee|high knees|mountain climber|boxing|aerobic|spin|\bjog|\brun\b|interval/],["Arms",/tricep|bicep|curl|hammer|skull|\bdips?\b|kickback/],["Chest",/push.up|press.up|bench press|chest|\bfly\b|flye|floor press|pec|wall press/],["Shoulders",/shoulder|overhead|military|lateral raise|front raise|arnold|face pull|upright row|pull.apart|y raise|\bpress\b(?!.*(bench|leg|floor|chest|wall|push))/],["Back",/\brows?\b|pulldown|pull-down|pull.up|\bchin|lat |superman|back extension|reverse fly|pullover|bird dog/],["Legs",/squat|lunge|step.up|wall sit|sit.to.stand|adductor|skater|split|sumo/],["Core",/plank|crunch|dead bug|core|\babs?\b|hollow|sit.up|twist|leg raise|knee raise|toe tap|bicycle|hundred|pallof|v.up|side bend|woodchop|carry|farmer|suitcase|bear crawl|roll.down/],["Mobility",/yoga|mobility|\bcat\b|pose|circle|roll|rotation|opener|thread|reach|sway|tai chi|pilates|unwind/]];for(var i=0;i<R.length;i++)if(R[i][1].test(s))return R[i][0];return{squat:"Legs",lunge:"Legs",hinge:"Glutes",glute:"Glutes",push:"Chest",pull:"Back",press:"Shoulders",core:"Core",carry:"Core"}[pat]||"Full body";}
function ntEquip(n,eq){if(eq)return{none:"No kit",db:"Dumbbells",kb:"Kettlebell",band:"Band",bench:"Bench",gym:"Gym"}[eq]||"No kit";var s=String(n||"").toLowerCase();return/kettlebell/.test(s)?"Kettlebell":/\bband/.test(s)?"Band":/dumbbell|goblet|renegade|weights/.test(s)?"Dumbbells":/machine|cable|leg press|pulldown|smith|barbell|treadmill|\bbike\b|cycling|rowing|cross-trainer|bench press|leg curl|leg extension|pec|lat |assisted/.test(s)?"Gym":/chair|desk|seated/.test(s)?"Chair":"No kit";}
function ntExList(plan){var seen={},out=[],add=function(n,pat,eq,cue,s){var k=Ze(n);if(!k||seen[k]){if(seen[k]&&cue&&!seen[k].cue)seen[k].cue=cue;return}var o={n:String(n).replace(/ · (left|right)$/,""),k:k,pat:pat,eq:eq,cue:cue||"",s:s>0?s:0};o.m=ntMuscle(o.n,pat);o.q=ntEquip(o.n,eq);seen[k]=o;out.push(o)};Object.keys(Nt).forEach(function(pt){Nt[pt].forEach(function(x){add(x.n,pt,x.eq,null,x.s)})});it.forEach(function(w){[].concat(w.warm||[],w.ex||[],w.cool||[]).forEach(function(x){x&&!x.isRest&&add(x.n,null,null,x.cue)})});fi.forEach(function(n){add(n)});var cw=plan&&plan.customWorkout;cw&&(cw.ex||[]).forEach(function(x){x&&!x.isRest&&add(x.n,null,null,x.cue)});return out.sort(function(a,b){return a.n<b.n?-1:1});}
function ntExImg(n){var a=ntArt(n);if(!a)return null;var f=a[1]||a[0];return NtTraining.imageUrl(/^https:\/\//.test(f)?f:window.NT_SITE+"exercises/"+f+".webp");}
var NT_MUSCLES=["Legs","Glutes","Chest","Back","Shoulders","Arms","Core","Cardio","Mobility"],NT_KIT=["No kit","Dumbbells","Kettlebell","Band","Bench","Gym","Chair"];
function NtExLib(props){var ce=React.createElement,st=React.useState,a=st(""),q=a[0],setQ=a[1],b=st("All"),mu=b[0],setMu=b[1],c=st("Any"),kit=c[0],setKit=c[1],d=st(null),sel=d[0],setSel=d[1],all=React.useMemo(function(){return ntExList(props.plan)},[]),Y=props.stats||{last:{},best:{}},sq=q.trim().toLowerCase(),list=all.filter(function(x){return(mu==="All"||x.m===mu)&&(kit==="Any"||x.q===kit)&&(!sq||x.n.toLowerCase().includes(sq))}),chips=function(arr,val,set,lab){return ce("div",{className:"rd-exl-chips",role:"radiogroup","aria-label":lab},arr.map(function(v){return ce("button",{key:v,type:"button",role:"radio","aria-checked":val===v,className:val===v?"on":"",onClick:function(){set(v)}},v)}))},thumb=function(n){var u=ntExImg(n);return u?ce("img",{src:u,alt:"",loading:"lazy",decoding:"async"}):ce(NtIcon,{name:"dumbbell",size:22})};
return ce("div",{className:"rd-exl",role:"dialog","aria-modal":"true","aria-label":"Exercises"},ce("div",{className:"rd-exl-in"},ce("button",{type:"button",className:"rd-link rd-exl-back",onClick:props.onClose},"← Back"),ce("div",{className:"rd-exl-h"},ce("h2",null,"Exercises"),ce("span",null,list.length," of ",all.length)),ce("input",{className:"rd-exl-q",type:"search","aria-label":"Search exercises",placeholder:"Search exercises",value:q,onChange:function(e){setQ(e.target.value)}}),chips(["All"].concat(NT_MUSCLES),mu,setMu,"Muscle group"),chips(["Any"].concat(NT_KIT),kit,setKit,"Equipment"),
list.length?ce("div",{className:"rd-card rd-exl-list"},list.map(function(x){var l=Y.last[x.k];return ce("button",{key:x.k,type:"button",className:"rd-exl-row",onClick:function(){setSel(x)}},ce("span",{className:"rd-exl-th"},thumb(x.n)),ce("span",{className:"rd-exl-t"},ce("b",null,x.n),ce("small",null,x.m," \xB7 ",x.q,l?" \xB7 last "+an(l):"")),ce(NtIcon,{name:"chev",size:18,stroke:2}))})):ce("div",{className:"rd-exl-empty"},"No exercises match. ",ce("button",{type:"button",className:"rd-link",onClick:function(){setQ("");setMu("All");setKit("Any")}},"Clear filters")),
sel&&ft(function(){setSel(null)},ce(React.Fragment,null,ce("div",{className:"rd-exl-dh"},ce("h2",null,sel.n),ce("button",{type:"button","aria-label":"Close",className:"rd-exl-x",onClick:function(){setSel(null)}},"\xD7")),ce("div",{className:"rd-exl-tags"},ce("span",null,sel.m),ce("span",null,sel.q)),ce("div",{className:"rd-exl-demo"},ce(mo,{name:sel.n,videos:props.videos||{},height:200})),(sel.cue||(gi.some(function(g){return g[0].test(sel.n)})&&go(sel.n).cue))&&ce("p",{className:"rd-exl-cue"},sel.cue||(gi.some(function(g){return g[0].test(sel.n)})&&go(sel.n).cue)),ce("div",{className:"rd-exl-stats"},[["Last time",Y.last[sel.k]],["Best",Y.best[sel.k]]].map(function(r){return ce("div",{key:r[0]},ce("small",null,r[0]),ce("b",null,r[1]?r[1].kg?r[1].kg+" kg":an(r[1]):"–"))})),ce("button",{type:"button",className:"rd-btn",style:{width:"100%",marginTop:14},onClick:function(){setSel(null)}},"Done")),sel.n,"Back to exercises")));}
var NT_EXPLORE=[["home","At home","goblet-squat"],["gym","Gym","leg-press"],["low","Low impact","glute-bridge"],["meno","Menopause","dumbbell-romanian-deadlift"],["chair","Chair","chair-squat"],["quick","15 min","march-on-the-spot"]];
`;
  p.one('function FiBody(){', MUSCLE + 'function FiBody(){');

  // ---- Today hero: exercise picture, fewer chips, no long tip line
  p.one('ce("div",{className:"rd-card rd-ink rd-train-today"},ce("div",{className:"rd-train-tk"},',
    'ce("div",{className:"rd-card rd-ink rd-train-today"},We&&We.ex&&(()=>{const u=ntExImg((We.ex.find(x=>!x.isRest)||{}).n);return u?ce("span",{className:"rd-train-hp","aria-hidden":"true"},ce("img",{src:u,alt:"",decoding:"async"})):null})(),ce("div",{className:"rd-train-tk"},');
  p.one('We.ex.filter(x=>!x.isRest).slice(0,6).map((x,i)=>ce("span",{key:i},x.n))',
    'We.ex.filter(x=>!x.isRest).slice(0,4).map((x,i)=>ce("span",{key:i},x.n))');
  p.one('ce("div",{className:"rd-train-tip"},ce(NtIcon,{name:"chart",size:18}),ce("span",null,wt[Z][1],C.week===1&&C.block>1?" New block: fresh exercises and a new rep range.":"")),',
    'C.week===1&&C.block>1?ce("div",{className:"rd-train-nb"},"New block: fresh exercises"):null,');

  // ---- Week card: goal ring in the header
  p.one('ce("div",{className:"rd-train-wh"},ce("b",null,"Week ",C.week," of ",C.bw)',
    'ce("div",{className:"rd-train-wh"},ce("span",{className:"rd-train-ring",role:"img","aria-label":dDone+" of "+dTot+" sessions done this week",style:{"--p":Math.round(dDone/Math.max(1,dTot)*100)+"%"}},ce("b",null,dDone,"/",dTot)),ce("b",null,"Week ",C.week," of ",C.bw)');
  p.one('ce("span",{className:"rd-mut"},dDone," of ",dTot," done \\xB7 ",',
    'ce("span",{className:"rd-mut"},');

  // ---- Quick actions + explore tiles before the formula; formula drops Water/Food (they live on Today)
  p.one('ce("div",{className:"rd-sh"},ce("h2",null,"Your formula"),',
    'ce("div",{className:"rd-train-qa"},[["book","Workouts",()=>q("all")],["dumbbell","Exercises",()=>exl(!0)],["pencil","Create",()=>q("create")],["chart","History",()=>P(!0)]].map(([R,G,E])=>ce("button",{key:G,type:"button",onClick:E},ce("span",{className:"rd-train-qi"},ce(NtIcon,{name:R,size:22})),ce("b",null,G)))),' +
    'ce("div",{className:"rd-sh"},ce("h2",null,"Explore")),ce("div",{className:"rd-train-ex"},NT_EXPLORE.map(([R,G,E])=>{const u=ntExImg(E);return ce("button",{key:R,type:"button",onClick:()=>q(R)},ce("span",{className:"rd-train-exi"},u?ce("img",{src:u,alt:"",loading:"lazy",decoding:"async"}):null),ce("b",null,G))})),' +
    'ce("div",{className:"rd-sh"},ce("h2",null,"Your formula"),');
  p.one('ce(Un,{plan:t,target:z,stepsT:Ne,cfg:S,sched:V,age:be}),ce("div",{className:"rd-sh"},ce("h2",null,"Learn in 30 seconds"))',
    'ce(Un,{plan:t,target:z,stepsT:Ne,cfg:S,sched:V,age:be,lean:!0}),ce("div",{className:"rd-sh"},ce("h2",null,"Learn in 30 seconds"))');
  p.one('[["chart","Training log & personal bests",()=>P(!0)],["pencil","Log a class or other workout",()=>w({blank:!0})],["book","Workout library",()=>q(!0)]]',
    '[["pencil","Log a class or other workout",()=>w({blank:!0})]]');
  p.one('function Un({plan:t,target:n,stepsT:o,cfg:a,sched:i,age:s}){', 'function Un({plan:t,target:n,stepsT:o,cfg:a,sched:i,age:s,lean:Lx}){');
  p.one('rest=["water","food"].map(k=>B.find($=>$.id===k))', 'rest=Lx?[]:["water","food"].map(k=>B.find($=>$.id===k))');

  // ---- exercise library state + overlay; workout library opens with a preset filter (or straight into Create)
  p.one('[N,K]=p(!1),[be,se]=p(null);ye(()=>{(async()=>{n(await ie("training-plan",null))',
    '[N,K]=p(!1),[be,se]=p(null),[exO,exl]=p(!1);ye(()=>{(async()=>{n(await ie("training-plan",null))');
  p.one('"\\u2190 Back to my plan"),React.createElement(hi,null))),',
    '"\\u2190 Back to my plan"),React.createElement(hi,{f:A===!0?"all":A}))),exO&&ce(NtExLib,{plan:t,stats:Y,videos:b,onClose:()=>exl(!1)}),');
  p.one('onClick:()=>q(!0)},"Bedtime stretch & more")', 'onClick:()=>q("all")},"Bedtime stretch & more")');

  // ---- workout library: plain filter labels, Menopause + Chair filters, preset from props
  p.one('function hi(){const[t,n]=p([])', 'function hi(hp){const[t,n]=p([])');
  p.one('[y,l]=p("all"),[m,w]=p(null)', '[y,l]=p(hp&&hp.f&&hp.f!=="create"?hp.f:"all"),[m,w]=p(null)');
  p.one('const V=en(i),_=pt(new Date),he=', 'ye(()=>{hp&&hp.f==="create"&&g({...Ie,id:null})},[]);const V=en(i),_=pt(new Date),he=');
  p.span('const ge=[["all","All"]', 'y==="beginner"&&k.level!=="Intermediate"',
    `const ge=[["all","All"],["home","Home"],["gym","Gym"],["quick","15 min or less"],["low","Low impact"],["meno","Menopause"],["chair","Chair"],["beginner","Beginner"]],ke=k=>y==="all"||y==="home"&&k.place==="home"||y==="gym"&&k.place==="gym"||y==="quick"&&k.mins<=15||y==="low"&&k.low||y==="meno"&&(k.meno||["w-db","w-gymlower","w-kb"].includes(k.id))||y==="chair"&&/chair/i.test(k.equip+" "+k.n)||y==="beginner"&&k.level!=="Intermediate"`);

  p.css(`#root .rd-train-today{position:relative;overflow:hidden}
#root .rd-train-hp{position:absolute;top:16px;right:16px;width:84px;height:84px;border-radius:20px;background:#fff;overflow:hidden;display:block}
#root .rd-train-hp img{width:100%;height:100%;object-fit:cover;display:block}
#root .rd-train-hp~.rd-train-tk,#root .rd-train-hp~h2,#root .rd-train-hp~.rd-train-meta{padding-right:96px}
#root .rd-train-nb{font-size:13px;color:#5DBC01;font-weight:700;margin-top:10px}
#root .rd-train-today .rd-train-acts{margin-top:18px}
#root .rd-train-wh>b,#root .rd-train-tag,#root .rd-train-all{white-space:nowrap}
#root .rd-exl-row>:last-child{transform:rotate(-90deg)}
#root .rd-train-ring{flex:none;margin-right:2px;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#5DBC01 var(--p),#E3E9DE 0)}
#root .rd-train-ring:before{content:"";grid-area:1/1;width:31px;height:31px;border-radius:50%;background:#fff}
#root .rd-train-ring b{grid-area:1/1;font-size:12px;font-weight:800;color:#0E351D;z-index:1;font-variant-numeric:tabular-nums}
#root .rd-train-qa{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:2px 0 8px}
#root .rd-train-qa button{border:0;background:#fff;border-radius:18px;padding:12px 4px;display:grid;justify-items:center;gap:6px;cursor:pointer;font-family:inherit;min-height:84px}
#root .rd-train-qi{width:40px;height:40px;border-radius:14px;background:#EEF8E3;color:#2F7308;display:grid;place-items:center}
#root .rd-train-qa b{font-size:12.5px;font-weight:700;color:#0E351D}
#root .rd-train-ex{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:0 16px 2px}
#root .rd-train-ex::-webkit-scrollbar{display:none}
#root .rd-train-ex button{flex:none;width:118px;border:0;background:#fff;border-radius:18px;padding:0 0 12px;overflow:hidden;cursor:pointer;font-family:inherit;text-align:left}
#root .rd-train-exi{display:block;height:96px;background:#fff}
#root .rd-train-exi img{width:100%;height:100%;object-fit:cover;display:block}
#root .rd-train-ex b{display:block;padding:8px 12px 0;font-size:14px;font-weight:700;color:#0E351D}
#root .rd-exl{position:fixed;inset:0;z-index:88;background:#F3F6F1;overflow-y:auto;padding:calc(14px + env(safe-area-inset-top,0px)) 16px 100px}
#root .rd-exl-in{max-width:480px;margin:0 auto}
#root .rd-exl-back{min-height:40px;padding:4px 0}
#root .rd-exl-h{display:flex;justify-content:space-between;align-items:baseline;margin:4px 0 12px}
#root .rd-exl-h h2{font-size:26px;font-weight:800;color:#0E351D;margin:0}
#root .rd-exl-h span{font-size:13px;color:#66706A;font-weight:600}
#root .rd-exl-q{width:100%;box-sizing:border-box;min-height:46px;border-radius:14px;border:1px solid #E6EAE3;background:#fff;padding:0 14px;font-size:15px;font-family:inherit;margin-bottom:10px}
#root .rd-exl-chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -16px 8px;padding:0 16px}
#root .rd-exl-chips::-webkit-scrollbar{display:none}
#root .rd-exl-chips button{flex:none;min-height:38px;padding:0 14px;border-radius:999px;border:1px solid #E6EAE3;background:#fff;font-size:13px;font-weight:700;color:#0E351D;font-family:inherit;cursor:pointer}
#root .rd-exl-chips button.on{background:#0E351D;border-color:#0E351D;color:#fff}
#root .rd-exl-list{padding:4px 14px;margin-top:6px}
#root .rd-exl-row{width:100%;display:flex;align-items:center;gap:12px;border:0;background:none;padding:10px 0;font-family:inherit;cursor:pointer;text-align:left;color:#0E351D}
#root .rd-exl-row+.rd-exl-row{border-top:1px solid #E6EAE3}
#root .rd-exl-th{flex:none;width:56px;height:56px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px #E6EAE3;overflow:hidden;display:grid;place-items:center;color:#2F7308}
#root .rd-exl-th img{width:100%;height:100%;object-fit:cover}
#root .rd-exl-t{flex:1;min-width:0;display:grid;gap:2px}
#root .rd-exl-t b{font-size:15px;font-weight:700}
#root .rd-exl-t small{font-size:13px;color:#66706A}
#root .rd-exl-empty{padding:24px 0;text-align:center;color:#66706A;font-size:14px}
#root .rd-exl-dh{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
#root .rd-exl-dh h2{font-size:22px;font-weight:800;color:#0E351D;margin:0;line-height:1.2}
#root .rd-exl-x{flex:none;width:40px;height:40px;border-radius:99px;border:0;background:#fff;font-size:18px;cursor:pointer}
#root .rd-exl-tags{display:flex;gap:6px;margin:8px 0 12px}
#root .rd-exl-tags span{padding:4px 10px;border-radius:999px;background:#EEF8E3;color:#2F7308;font-size:12px;font-weight:700}
#root .rd-exl-demo{background:#fff;border-radius:18px;overflow:hidden}
#root .rd-exl-cue{font-size:14px;line-height:1.5;color:#0E351D;margin:12px 0 0}
#root .rd-exl-stats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
#root .rd-exl-stats div{background:#fff;border-radius:14px;padding:10px 12px;display:grid;gap:2px}
#root .rd-exl-stats small{font-size:12px;color:#66706A;font-weight:600}
#root .rd-exl-stats b{font-size:17px;font-weight:800;color:#0E351D}`);
};
