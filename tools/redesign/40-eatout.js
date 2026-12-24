// 40 eatout: Eating out sub-tab (NtEatOut) + Shop sub-tab (NtShopLine, mode switch, Takeaway grid + AI pick rows, Do store picker).
// Mockups: shots/redesign/eatingout.html, takeaway.html. AI fetch code (ke/ntBuildAi/Re) untouched.
module.exports = (p) => {
  const R = String.raw;

  // ---- shared icon helper (top level, before NtShopLine) ----
  p.one('/* ---------- Food: your shops and country, with a weekly "shopping somewhere new?" nudge ---------- */',
    R`/* ---------- Food: your shops and country, with a weekly "shopping somewhere new?" nudge ---------- */
window.ntEoI={bag:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',bulb:'<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',chev:'<path d="m9 6 6 6-6 6"/>',minus:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12h7"/>',walk:'<circle cx="13" cy="4.5" r="1.8"/><path d="M10 21l2-6 3 3v3M12 15l-1-5 4 1 2 3M11 10l-3 2v3"/>',spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',leaf:'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19 13 11"/>'};
window.ntEoCu={'Indian':'<path d="M3 12h18a9 8 0 0 1-18 0z"/><path d="M9.5 8.5c0-1.6 1.2-1.6 1.2-3.2M13.5 8.5c0-1.6 1.2-1.6 1.2-3.2"/>','Chinese':'<path d="M4.5 9h15L18 21H6z"/><path d="M4.5 9 7 4h10l2.5 5"/><path d="M10 4 9 9M14 4l1 5"/>','Pizza':'<path d="M12 21 3.5 6.5c5.5-3 11.5-3 17 0z"/><path d="M5.5 9.5c4.3-2 8.7-2 13 0"/><circle cx="10" cy="12" r="1"/><circle cx="14" cy="14.5" r="1"/>','Burgers':'<path d="M4 11a8 6.5 0 0 1 16 0z"/><path d="M3 14.5h18"/><path d="M5 17.5h14a2 2 0 0 1-2 2.5H7a2 2 0 0 1-2-2.5z"/>','Fried chicken':'<path d="M5 9h14l-2 12H7z"/><path d="M5 9c0-2 2-3 3.5-2 .5-2 3-2.5 3.5-.5.8-1.7 3.2-1.3 3.5.5C17 6 19 7 19 9"/><path d="M10 9l.5 12M14 9l-.5 12"/>','Kebab':'<path d="M12 2v20"/><rect x="8" y="5" width="8" height="4" rx="2"/><rect x="8.5" y="10" width="7" height="4" rx="2"/><rect x="8" y="15" width="8" height="4" rx="2"/>','Fish and chips':'<path d="M2.5 12c3.5-5 10-5.5 14-1l4.5-3v8l-4.5-3c-4 4.5-10.5 4-14-1z"/><circle cx="7.5" cy="11" r=".8"/>','Thai':'<path d="M3 13h18a9 7.5 0 0 1-18 0z"/><path d="M13 10.5 20 3.5M10 10.5l6-7"/>','Sushi':'<ellipse cx="12" cy="9" rx="8" ry="3.5"/><path d="M4 9v6c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5V9"/><ellipse cx="12" cy="9" rx="3" ry="1.2"/>','Mexican':'<path d="M5 19.5c7 1 12-4 12.5-10.5a2 2 0 0 0-3.5-1C13 13.5 9 16.5 5 17a1.3 1.3 0 0 0 0 2.5z"/><path d="M15.5 7.5c0-2 1-3 3-3.5"/>','Café or bakery':'<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5v2.5M12 3.5v2.5"/>','__other':'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'};
window.ntEoIco=function(d,s){s=s||20;return React.createElement("span",{className:"rd-eo-ico","aria-hidden":"true",dangerouslySetInnerHTML:{__html:'<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(d||"")+'</svg>'}})};`);

  // ---- NtShopLine: slim shop row ----
  {
    const s = p.html.indexOf('const nudge=days(pr.joined)>=7&&days(asked)>=7,btn=(l,f)=>');
    const e = p.html.indexOf('btn("Change",()=>{localStorage.setItem("nt:shops-asked",today);ch()})));\n}', s);
    if (s < 0 || e < 0) throw new Error('40: NtShopLine anchors');
    const end = e + 'btn("Change",()=>{localStorage.setItem("nt:shops-asked",today);ch()})));\n}'.length;
    p.html = p.html.slice(0, s) + R`const nudge=days(pr.joined)>=7&&days(asked)>=7,btn=(l,f)=>React.createElement("button",{onClick:f,className:"rd-link"},l);
 return React.createElement("div",{className:"rd-eo-shop"},
  nudge&&React.createElement("div",{className:"rd-eo-nudge"},"Shopping somewhere new this week?"),
  React.createElement("div",{className:"rd-eo-shoprow"},ntEoIco(ntEoI.bag,18),React.createElement("span",{className:"rd-eo-shopname"},st.length?st.join(", "):"No shops picked"," \xB7 ",c.name),
   nudge&&btn("Same as usual",()=>{localStorage.setItem("nt:shops-asked",today);re(x=>x+1)}),btn("Change",()=>{localStorage.setItem("nt:shops-asked",today);ch()})));
}` + p.html.slice(end);
  }

  // ---- NtEatOut: hero with bar + meal zone, rd-seg tolerance, dish rows, folded lighter options ----
  {
    const s = p.html.indexOf('function NtEatOut(){');
    const m = /Portions vary by place\."\)\);\r?\n\}/.exec(p.html.slice(s));
    if (s < 0 || !m) throw new Error('40: NtEatOut anchors');
    const old = p.html.slice(s, s + m.index + m[0].length);
    const keep = old.slice(old.indexOf('\n let tg=0'), old.indexOf(' const chip=on=>'));
    const logFn = old.slice(old.indexOf(' const log=async r=>'), old.indexOf(' const row=r=>'));
    const nw = R`function NtEatOut(){const[tol,setTol]=React.useState(10),[all,setAll]=React.useState(!1),[done,setDone]=React.useState({}),[more,setMore]=React.useState(!1),[lite,setLite]=React.useState(!1);` + keep + logFn + R` const f=n=>Number(n).toLocaleString("en-GB"),sc=Math.max(tg,eaten+hi)||1,pc=x=>Math.max(0,Math.min(100,x/sc*100)),z0=Math.min(pc(eaten)+1,98),z1=pc(eaten+hi);
 const row=(r,top)=>React.createElement("div",{key:r[2],className:"rd-row rd-eo-dish"},
  React.createElement("div",{style:{flex:1,minWidth:0}},top&&React.createElement("span",{className:"rd-eo-pill"},"Most protein"),React.createElement("div",{className:"rd-eo-name"},r[2]),React.createElement("div",{className:"rd-mut rd-eo-sub"},r[0]," \xB7 ",r[1]," \xB7 ",r[4],"g protein"),r[9]&&React.createElement("div",{className:"rd-eo-tip"},ntEoIco(ntEoI.bulb,16),React.createElement("span",null,r[9]))),
  React.createElement("div",{className:"rd-eo-kc"},React.createElement("b",null,r[3]),React.createElement("small",null," kcal")),
  React.createElement("button",{onClick:()=>log(r),disabled:!!done[r[2]],"aria-label":"Log "+r[2],className:"rd-add"+(done[r[2]]?" done":"")},done[r[2]]?"✓":"+"));
 if(!tg)return React.createElement("div",{className:"rd-mut"},"Set your daily calories first.");
 const order=best?[best,...fits.filter(r=>r!==best)]:fits,shown=more?order:order.slice(0,5);
 return React.createElement("div",{className:"rd-eo"},
  React.createElement("div",{className:"rd-card rd-eo-hero"},
   React.createElement("div",{className:"rd-eo-left"},React.createElement("span",{className:"rd-num"},f(left)),React.createElement("span",{className:"rd-eo-unit"},"kcal left")),
   React.createElement("div",{className:"rd-eo-track"},left>0&&React.createElement("div",{className:"rd-eo-zl",style:{paddingRight:(100-z1)+"%"}},"Your meal \xB7 ",f(lo),"–",f(hi)),
    left>0&&React.createElement("div",{className:"rd-eo-brk",style:{left:z0+"%",width:Math.max(2,z1-z0)+"%"}}),
    React.createElement("div",{className:"rd-eo-bar"},React.createElement("i",{className:"rd-eo-eat",style:{width:pc(eaten)+"%"}}),left>0&&React.createElement("i",{className:"rd-eo-zone",style:{left:z0+"%",width:Math.max(2,z1-z0)+"%"}}))),
   React.createElement("div",{className:"rd-eo-ends"},React.createElement("span",null,"Eaten ",f(eaten)),React.createElement("span",null,"Goal ",f(tg))),
   React.createElement("div",{className:"rd-eo-ctl"},React.createElement("div",{className:"rd-seg",role:"group","aria-label":"Range"},[5,10,15].map(n=>React.createElement("button",{key:n,className:tol===n?"on":"","aria-pressed":tol===n,onClick:()=>setTol(n)},"\xB1",n,"%"))),
    cu.length>0&&React.createElement("button",{className:"rd-chip rd-eo-all"+(all?" on":""),"aria-pressed":all,onClick:()=>setAll(!all)},"All cuisines"))),
  React.createElement("div",{className:"rd-sh"},React.createElement("h2",null,"Dishes that fit"),React.createElement("span",{className:"rd-mut rd-sm"},fits.length)),
  React.createElement("div",{className:"rd-card rd-eo-list"},fits.length?shown.map(r=>row(r,r===best)):React.createElement("div",{className:"rd-mut rd-eo-empty"},left<150?"You’ve nearly used today’s calories. A drink, a coffee or a light fruit is plenty.":"Nothing in this range. Try a wider range, all cuisines, or a lighter option below."),
   fits.length>5&&React.createElement("button",{className:"rd-link rd-eo-more",onClick:()=>setMore(!more)},more?"Show less":"Show "+(fits.length-5)+" more")),
  lighter.length>0&&React.createElement("div",{className:"rd-card rd-eo-lite"},React.createElement("button",{className:"rd-row rd-eo-litehd",onClick:()=>setLite(!lite),"aria-expanded":lite},React.createElement("div",{style:{flex:1,minWidth:0}},React.createElement("div",{className:"rd-eo-name"},"Lighter options"),React.createElement("div",{className:"rd-mut rd-eo-sub"},lighter.length," dishes under ",f(lo)," kcal")),React.createElement("span",{className:"rd-eo-chev"+(lite?" up":"")},ntEoIco(ntEoI.chev,20))),
   lite&&lighter.map(r=>row(r))),
  React.createElement("div",{className:"rd-mut rd-sm rd-eo-note"},"Calories are estimates for typical dishes. Portions vary by place."));
}`;
    p.html = p.html.slice(0, s) + nw + p.html.slice(s + old.length);
  }

  // ---- Takeaway choice: 3-column cuisine tile grid ----
  p.span("function NtTakeawayChoice(props){", "enterKeyHint:'search'}):null);\n}", R`function NtTakeawayChoice(props){
  var h=React.createElement,code=ntCountryInfo().code;
  var kinds=['Indian','Chinese','Pizza','Burgers','Fried chicken','Kebab'].concat(code==='uk'||code==='ie'?['Fish and chips']:[]).concat(['Thai','Sushi','Mexican','Café or bakery']);
  var v=props.value||'',isKind=kinds.indexOf(v)>=0,o=React.useState(!!v&&!isKind),other=o[0],setOther=o[1];
  return h('div',{className:'rd-eo-take'},
    h('h2',{className:'rd-eo-q',id:'ntc-takeaway'},'Where are you ordering from?'),
    h('div',{className:'rd-eo-grid',role:'radiogroup','aria-labelledby':'ntc-takeaway'},kinds.concat(['__other']).map(function(x){var srch=x==='__other',on=srch?other:(!other&&v===x);
      return h('button',{key:x,type:'button',role:'radio','aria-checked':on?'true':'false',className:'rd-eo-cu'+(on?' on':'')+(srch?' srch':''),onClick:function(){if(srch){setOther(true);props.onChange(isKind?'':v)}else{setOther(false);props.onChange(x)}}},ntEoIco(ntEoCu[x],26),h('span',null,srch?'Search restaurant':x))})),
    other?h('input',{className:'ntc-input',autoFocus:true,value:v,onChange:function(e){props.onChange(e.target.value)},placeholder:'Restaurant name, e.g. Nando’s or Greggs','aria-label':'Restaurant name',enterKeyHint:'search'}):null);
}`);

  // ---- Shop mode switch -> rd-seg ----
  p.one('React.createElement("div",{className:"ntc-seg",style:{display:"flex",gap:2,marginBottom:16,background:"#E9EEE5",borderRadius:14,padding:3}},',
    'React.createElement("div",{className:"rd-seg ntc-seg rd-eo-modes",role:"tablist"},');
  p.one('onClick:()=>{n(D.id),v(null),w("")},style:{flex:1,padding:"9px 0",fontSize:13,fontWeight:700,fontFamily:"\'Plus Jakarta Sans\', system-ui, sans-serif",borderRadius:11,border:"none",background:t===D.id?"#FFFFFF":"transparent",color:t===D.id?e.ink:e.mut,boxShadow:t===D.id?"0 1px 3px rgba(15,36,24,.12)":"none",cursor:"pointer"}},D.label)',
    'onClick:()=>{n(D.id),v(null),w("")},role:"tab","aria-selected":t===D.id,className:t===D.id?"on":""},D.label)');

  // diet line: quiet, with leaf icon
  p.one('React.createElement("div",{style:{fontSize:12,color:e.leaf,fontWeight:600,textAlign:"center",marginBottom:12}},"\\u{1F331} Suggestions will respect: ",r)',
    'React.createElement("div",{className:"rd-eo-diet"},ntEoIco(ntEoI.leaf,14),"Suggestions will respect: ",r)');

  // takeaway CTA
  p.one('React.createElement(de,{onClick:ke,disabled:!d.trim()},"What should I order?")',
    'React.createElement("button",{className:"rd-btn rd-eo-go",onClick:ke,disabled:!d.trim()},ntEoIco(ntEoI.spark,18),"What should I order?")');

  // ---- AI results (Takeaway + single Picks): numbered pick rows ----
  p.span('u&&React.createElement("div",null,React.createElement("div",{style:{fontFamily:"\'Plus Jakarta Sans\', system-ui, sans-serif",fontSize:20,fontWeight:700,marginBottom:12}},u.heading)',
    '"Search again"))',
    R`u&&React.createElement("div",{className:"rd-eo-res"},
React.createElement("div",{className:"rd-eo-eyebrow"},t==="takeaway"?d:o,_?" \xB7 "+_.kcal+" kcal left":""),
React.createElement("h2",{className:"rd-eo-h2"},u.heading),
React.createElement("div",{className:"rd-card rd-eo-picks"},(u.picks||[]).map((D,Q)=>React.createElement("div",{key:Q,className:"rd-row"},React.createElement("span",{className:"rd-eo-n"},Q+1),React.createElement("div",{style:{flex:1,minWidth:0}},React.createElement("div",{className:"rd-eo-name"},D.name),React.createElement("div",{className:"rd-mut rd-eo-sub"},D.why)),React.createElement("div",{className:"rd-eo-kc2"},React.createElement("div",null,React.createElement("b",null,String(D.kcal).replace(/\s*kcal$/i,"")),React.createElement("small",null," kcal")),React.createElement("span",null,String(D.protein).replace(/\s*protein$/i,"")," protein"))))),
(u.avoid||[]).length>0&&React.createElement("div",{className:"rd-card rd-eo-box"},React.createElement("div",{className:"rd-eo-name"},"Watch out for"),u.avoid.map((D,Q)=>React.createElement("div",{key:Q,className:"rd-eo-li"},ntEoIco(ntEoI.minus,18),React.createElement("span",null,D)))),
(u.tip||u.balance)&&React.createElement("div",{className:"rd-card rd-eo-box"},u.tip&&React.createElement("div",{className:"rd-eo-li"},ntEoIco(ntEoI.bulb,18),React.createElement("span",null,u.tip)),u.balance&&React.createElement("div",{className:"rd-eo-li"},ntEoIco(ntEoI.walk,18),React.createElement("span",null,u.balance))),
React.createElement("p",{className:"rd-mut rd-sm rd-eo-note"},"Calories are estimates — check labels or menus for exact values, as products change."),
React.createElement("button",{className:"rd-btn soft",onClick:()=>v(null)},"Search again"))`);

  // ---- Do (country + shops picker): rd labels, order-online chips ----
  p.one('React.createElement("div",{style:{fontSize:12,fontWeight:700,color:e.mut,marginBottom:6}},"Country")',
    'React.createElement("div",{className:"rd-label rd-eo-lbl"},"Country")');
  p.one('React.createElement("div",{style:{fontSize:12,fontWeight:700,color:e.mut,marginBottom:8}},"Order online")',
    'React.createElement("div",{className:"rd-label rd-eo-lbl"},"Order online")');
  p.one('style:{textDecoration:"none",background:e.berry,color:"#fff",borderRadius:999,padding:"8px 13px",fontSize:12.5,fontWeight:700}},s.name," \\u2197")',
    'className:"rd-chip rd-eo-ord"},s.name," \\u2197")');

  p.css(`#root .rd-eo-ico{display:inline-grid;place-items:center;flex:none;line-height:0}
#root .rd-eo-hero{padding:22px 20px 20px}
#root .rd-eo-left{display:flex;align-items:baseline;gap:8px;margin-bottom:14px}#root .rd-eo-unit{font-size:19px;font-weight:700;color:#0E351D}
#root .rd-eo-track{position:relative;padding-top:2px}
#root .rd-eo-zl{text-align:right;font-size:12.5px;font-weight:700;color:#0E351D;margin-bottom:4px;white-space:nowrap}
#root .rd-eo-brk{position:relative;height:6px;border:1.5px solid #0E351D;border-bottom:0;border-radius:4px 4px 0 0;box-sizing:border-box;margin-bottom:4px}
#root .rd-eo-bar{position:relative;height:10px;border-radius:99px;background:#E3E9DE;overflow:hidden}
#root .rd-eo-bar i{position:absolute;top:0;bottom:0;left:0;border-radius:99px}#root .rd-eo-eat{background:#5DBC01}#root .rd-eo-zone{background:#0E351D}
#root .rd-eo-ends{display:flex;justify-content:space-between;font-size:12.5px;color:#66706A;margin:8px 0 16px}
#root .rd-eo-ctl{display:flex;gap:10px;align-items:center}#root .rd-eo-ctl .rd-seg{flex:1}
#root .rd-eo-all{background:#EEF2EA;min-height:44px}#root .rd-eo-all.on{background:#0E351D;color:#fff}
#root .rd-eo-list,#root .rd-eo-lite{padding:6px 18px}
#root .rd-eo-dish{align-items:center}
#root .rd-eo-pill{display:inline-block;background:#EEF8E3;color:#2F7308;font-size:12px;font-weight:800;border-radius:99px;padding:3px 9px;margin:4px 0 4px}
#root .rd-eo-name{font-size:15px;font-weight:800;color:#0E351D;line-height:1.3}
#root .rd-eo-sub{font-size:13px;margin-top:2px;line-height:1.35}
#root .rd-eo-tip{display:flex;gap:6px;align-items:flex-start;font-size:13px;color:#2F7308;margin-top:4px;line-height:1.35}
#root .rd-eo-kc{white-space:nowrap;color:#0E351D}#root .rd-eo-kc b{font-size:16px;font-weight:800}#root .rd-eo-kc small{font-size:12px;color:#66706A}
#root .rd-eo-more{display:block;width:100%;text-align:center;border-top:1px solid #E6EAE3;padding:14px 0 10px}
#root .rd-eo-empty{font-size:13.5px;padding:12px 0;line-height:1.45}
#root .rd-eo-litehd{cursor:pointer;min-height:56px}#root .rd-eo-chev{color:#66706A;transition:transform .2s}#root .rd-eo-chev.up{transform:rotate(90deg)}
#root .rd-eo-note{text-align:center;margin:10px 0 14px}
#root .rd-eo-shop{margin:-6px 0 10px}
#root .rd-eo-nudge{font-size:13px;font-weight:700;color:#0F2418;margin:0 0 2px}
#root .rd-eo-shoprow{display:flex;align-items:center;gap:8px;min-height:40px;color:#0F2418}
#root .rd-eo-shopname{flex:1;min-width:0;font-size:14px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#root .rd-eo-shoprow .rd-link{padding:8px 2px;min-height:40px}
#root .rd-eo-modes{margin-bottom:18px}#root .rd-eo-modes button{font-size:13px;padding:0 2px;min-width:0}
#root .rd-eo-diet{display:flex;align-items:center;justify-content:center;gap:6px;font-size:12.5px;color:#66706A;margin:0 0 14px}
#root .rd-eo-q{font-size:19px;font-weight:800;color:#0E351D;margin:4px 0 12px}
#root .rd-eo-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
#root .rd-eo-cu{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:76px;padding:8px 4px;border-radius:16px;border:0;background:#fff;color:#0E351D;font:700 13px 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer;text-align:center;line-height:1.2;box-shadow:inset 0 0 0 1.5px transparent}
#root .rd-eo-cu.on{background:#EEF8E3;box-shadow:inset 0 0 0 2px #0E351D}
#root .rd-eo-cu.srch{background:transparent;color:#66706A;box-shadow:inset 0 0 0 1.5px #DCE3D6}#root .rd-eo-cu.srch.on{background:#EEF8E3;color:#0E351D;box-shadow:inset 0 0 0 2px #0E351D}
#root .rd-eo-go{margin:4px 0 12px}#root .rd-eo-go:disabled{opacity:.45;cursor:default}
#root .rd-eo-eyebrow{font-size:13px;font-weight:700;color:#2F7308;margin:4px 0 2px}
#root .rd-eo-h2{font-size:24px;font-weight:800;color:#0E351D;letter-spacing:-.01em;margin:0 0 14px;line-height:1.2}
#root .rd-eo-picks{padding:6px 18px}#root .rd-eo-picks .rd-row{align-items:flex-start}
#root .rd-eo-n{width:28px;height:28px;border-radius:99px;background:#EEF2EA;display:grid;place-items:center;font-size:13px;font-weight:800;color:#0E351D;flex:none;margin-top:1px}
#root .rd-eo-kc2{text-align:right;white-space:nowrap;color:#0E351D}#root .rd-eo-kc2 b{font-size:16px;font-weight:800}#root .rd-eo-kc2 small{font-size:12px;color:#66706A}#root .rd-eo-kc2 span{display:block;font-size:12px;color:#66706A;margin-top:2px}
#root .rd-eo-box{display:grid;gap:10px}
#root .rd-eo-li{display:flex;gap:10px;align-items:flex-start;font-size:14px;color:#0F2418;line-height:1.4}#root .rd-eo-li .rd-eo-ico{color:#66706A;margin-top:1px}
#root .rd-eo-lbl{margin:0 0 8px}
#root .rd-eo-ord{text-decoration:none;background:#EEF2EA;min-height:40px}`);
};
