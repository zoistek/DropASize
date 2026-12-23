// 10 Today tab: calorie arc hero, why pill, level header pill, steps/water rows, next-step ink card, SOS/workout tiles, getting-started row.
module.exports = (p) => {
  const E = 'React.createElement';
  const svg = (w, d, sw, stroke, extra = '') => `${E}("svg",{width:${w},height:${w},viewBox:"0 0 24 24",fill:"none",stroke:${stroke},strokeWidth:${sw},strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"${extra}},${d.map(x => `${E}("path",{d:"${x}"})`).join(',')})`;
  const CHEV = svg(16, ['M9 6l6 6-6 6'], 2.2, '"currentColor"', ',className:"rd-today-chev"');
  const PLUS = svg(18, ['M12 5v14M5 12h14'], 2.6, '"currentColor"');

  // ---- header: short date on Today (fits the level pill), level pill next to coach chat
  p.one('new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})',
    'new Date().toLocaleDateString("en-GB",{weekday:t==="today"?"short":"long",day:"numeric",month:"long"})');
  p.one('React.createElement("div",{className:"ntt-actions"},t!=="chat"&&',
    'React.createElement("div",{className:"ntt-actions"},t==="today"&&!o&&React.createElement(Ii,{go:n,pill:!0}),t!=="chat"&&');

  // ---- level: Ii gets a pill mode (header); the dark card is no longer rendered on Today
  p.one('function Ii({go:t}){', 'function Ii({go:t,pill:pl}){');
  p.one('n?React.createElement("button",{className:"nt-tint",onClick:()=>t&&t("journey"),',
    `n?pl?${E}("button",{type:"button",className:"rd-today-lvl",onClick:()=>t&&t("journey"),"aria-label":"Level "+(n.lv.i+1)+" \\xB7 "+n.lv.name+", "+n.pts+" points"},${svg(16, ['M12 21v-9', 'M12 12C12 7 8 5 4 5c0 4 3 7 8 7z', 'M12 14c0-4 3-6 8-6 0 4-3 6-8 6z'], 2, '"#2F7308"')},${E}("span",null,n.lv.name),${E}("i",null,n.pts.toLocaleString()," pts")):React.createElement("button",{className:"nt-tint",onClick:()=>t&&t("journey"),`);
  p.one('React.createElement(Ii,{go:t}),', '');

  // ---- why: slim pill (heart, quote, chevron or done tick)
  p.span("  return h('button',{type:'button',className:'ntt-why',", ":null);",
    `  return h('button',{type:'button',className:'ntt-why rd-today-why','aria-label':(done?'Your why \\u00b7 done today: ':'Your why: ')+why,onClick:function(){props.go&&props.go('mind')}},
    ${svg(16, ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'], 2.2, '"#2F7308"').replace(/React\.createElement/g, 'h')},
    h('span',{className:'ntt-why-q'},'\\u201c'+why+'\\u201d'),
    done?h('span',{className:'ntt-why-tick','aria-label':'Done today'},h(NtIcon,{name:'check',size:14})):${CHEV.replace(/React\.createElement/g, 'h')});`);

  // ---- hero: open calorie arc driven by eaten (V) / target (xe)
  const ARC = 'M34.7 185 A110 110 0 1 1 225.3 185';
  p.span('React.createElement("div",{className:"ntk-wrap"},', '"Snap a meal"))),',
    `${E}("div",{className:"rd-card rd-today-hero"},` +
      `${E}("div",{className:"rd-today-arc"},${E}("svg",{width:260,height:200,viewBox:"0 0 260 200","aria-hidden":"true"},` +
        `${E}("path",{d:"${ARC}",fill:"none",stroke:"#E3E9DE",strokeWidth:16,strokeLinecap:"round"}),` +
        `V>0&&${E}("path",{d:"${ARC}",fill:"none",stroke:"#5DBC01",strokeWidth:16,strokeLinecap:"round",pathLength:100,strokeDasharray:Oe+" 100"})),` +
        `${E}("div",{className:"rd-today-arc-c"},${E}("div",{className:"rd-num"},O?\`+\${(V-xe).toLocaleString("en-GB")}\`:Ce.toLocaleString("en-GB")),${E}("div",{className:"rd-mut"},O?"kcal over":"kcal left"))),` +
      `${E}("div",{className:"rd-today-feet"},${E}("div",null,${E}("b",null,V.toLocaleString("en-GB")),${E}("span",null,"Eaten")),${E}("div",null,${E}("b",null,xe.toLocaleString("en-GB")),${E}("span",null,"Target"))),` +
      `${E}("div",{className:"rd-today-macros"},[["Protein",_,Ne],["Carbs",we,o&&o.carbs||0],["Fat",We,o&&o.fat||0]].map(([I,X,ve])=>${E}("div",{key:I},${E}("span",null,I),${E}("b",null,X,${E}("small",null," / ",ve,"g")),${E}("div",{className:"rd-bar","aria-hidden":"true"},${E}("i",{style:{width:(ve?Math.min(100,X/ve*100):0)+"%"}}))))),` +
      `${E}("div",{className:"rd-today-acts"},` +
        `${E}("button",{type:"button",className:"rd-btn ntk-log",onClick:()=>{l(""),c(!0)}},${PLUS},"Log food"),` +
        `${E}("button",{type:"button",className:"rd-btn soft ntk-snap",onClick:()=>{l(""),c(!0),setTimeout(()=>{const s=document.getElementById("nt-snap-input");s&&s.click()},120)}},${E}(NtIcon,{name:"camera",size:18}),"Snap a meal")),` +
      `!O&&Ce>150&&${E}("button",{type:"button",className:"rd-today-link",onClick:Y,disabled:u},${svg(18, ['M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z', 'M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z'], 2, '"#2F7308"')},${E}("span",null,"What can I eat with my ",Ce.toLocaleString("en-GB")," kcal?"),${CHEV})),`);
  p.one('!O&&Ce>150&&React.createElement(de,{secondary:!0,onClick:Y,disabled:u},"\\u{1F37D} What can I eat with my ",Ce," kcal?"),', '');

  // ---- order: next step before steps/water; SOS + workout become tiles
  p.one('React.createElement(NtStepsWater,null),React.createElement(oa,{eaten:V,target:xe,protein:_,proteinTarget:Ne,go:t}),React.createElement("div",{className:"ntt-chips"},React.createElement("button",{type:"button",className:"ntt-pill sos",onClick:()=>t&&t("mind")},React.createElement(Ke,{name:"flame",size:16}),"Craving SOS"),React.createElement("button",{type:"button",className:"ntt-pill",onClick:()=>t&&t("move")},React.createElement(NtIcon,{name:"dumbbell",size:16}),"Today\\u2019s workout")),',
    'React.createElement(oa,{eaten:V,target:xe,protein:_,proteinTarget:Ne,go:t}),React.createElement(NtStepsWater,null),React.createElement("div",{className:"rd-today-tools"},React.createElement("button",{type:"button",onClick:()=>t&&t("mind")},React.createElement(Ke,{name:"flame",size:20}),"Craving SOS"),React.createElement("button",{type:"button",onClick:()=>t&&t("move")},React.createElement(NtIcon,{name:"dumbbell",size:20}),"Today\\u2019s workout")),');

  // ---- next step: dark ink card
  p.one('React.createElement("div",{className:"ntt-next"},', 'React.createElement("div",{className:"ntt-next rd-ink rd-today-next"},');

  // ---- steps + water: rows with a ring that is the progress and the + button; health sync line inside the card
  p.span("  return h('div',null,h('div',{className:'ntt-tiles'},", "    h(NtHC,null));\n}",
    `  var ring=function(v,t,lbl,fn){var q=Math.min(100,t?v/t*100:0);return h('button',{type:'button',className:'rd-today-ring'+(q>=100?' done':''),'aria-label':lbl,onClick:fn},
      h('svg',{width:52,height:52,viewBox:'0 0 52 52','aria-hidden':'true'},h('circle',{cx:26,cy:26,r:24,fill:'none',stroke:'#E3E9DE',strokeWidth:3}),q>0?h('circle',{cx:26,cy:26,r:24,fill:'none',stroke:'#5DBC01',strokeWidth:3,strokeLinecap:'round',pathLength:100,strokeDasharray:q+' 100',transform:'rotate(-90 26 26)'}):null),
      h('i',null,${PLUS.replace(/React\.createElement/g, 'h')}))};
  return h('div',{className:'rd-card rd-today-hw'},
    h('div',{className:'rd-today-habit'},h('div',{className:'t'},h('span',{className:'rd-label'},'Steps'),
      h('div',{className:'v'},d.steps.toLocaleString('en-GB'),h('small',null,' / '+d.stepsT.toLocaleString('en-GB'))),
      d.wk&&d.goal&&d.stepsT<d.goal?h('em',null,'Week '+d.wk+' \\u00b7 building to '+d.goal.toLocaleString('en-GB')):null),
      ring(d.steps,d.stepsT,'Add steps',addSteps)),
    h('div',{className:'rd-today-habit'},h('div',{className:'t'},h('span',{className:'rd-label'},'Water'),
      h('div',{className:'v'},litres(d.water)+' L',h('small',null,' / 3 L')),
      h('em',null,d.water+' of 12 glasses')),
      ring(d.water,12,'Add a glass',addGlass)),
    h('div',{className:'rd-today-sync'},h(NtHC,null)));
}`);

  // ---- getting started: one row with count + bar, tap to open the checklist
  p.one('function Di({go:t}){const[n,o]=p(null),[a,i]=p(!1);', 'function Di({go:t}){const[n,o]=p(null),[a,i]=p(!1),[gs,setGs]=p(!1);');
  p.one('React.createElement("div",{style:{background:e.card,borderRadius:20,padding:16,marginBottom:14,boxShadow:"0 0 0 1px rgba(15,36,24,.06)"}},React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline"}},React.createElement("div",{style:{fontFamily:"\'Plus Jakarta Sans\', system-ui, sans-serif",fontSize:18,fontWeight:700}},"Start here"),React.createElement("span",{style:{fontSize:12.5,fontWeight:700,color:e.berry}},d,"/",s.length," done")),React.createElement("div",{style:{height:6,borderRadius:99,background:e.line,margin:"8px 0 6px",overflow:"hidden"}},React.createElement("i",{style:{display:"block",height:"100%",width:d/s.length*100+"%",background:e.berry}})),s.map(',
    `${E}("div",{className:"rd-card rd-today-start"},${E}("button",{type:"button",className:"rd-today-starth","aria-expanded":gs,onClick:()=>setGs(!gs)},${E}("span",{className:"t"},${E}("span",{className:"rd-title"},"Getting started"),${E}("span",{className:"rd-sm rd-mut"},d," of ",s.length," done"),${E}("span",{className:"rd-bar"},${E}("i",{style:{width:d/s.length*100+"%"}}))),${CHEV.replace('className:"rd-today-chev"', 'className:"rd-today-chev"+(gs?" up":"")')}),gs&&s.map(`);

  p.css(`#root .ntt-hello{font-size:30px;font-weight:800;letter-spacing:-.02em;color:#0E351D;line-height:1.15;margin:8px 0 16px}
#root .ntt-actions .rd-today-lvl{display:flex;align-items:center;gap:6px;height:40px;padding:0 14px 0 12px;border-radius:999px;background:#fff;border:0;font:800 13px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D;cursor:pointer;max-width:150px;white-space:nowrap}
#root .rd-today-lvl span{overflow:hidden;text-overflow:ellipsis}
#root .rd-today-lvl i{font-style:normal;color:#66706A;font-weight:700;font-variant-numeric:tabular-nums}
#root .rd-today-lvl svg{flex:none}
#root .ntt-why.rd-today-why{display:inline-flex;align-items:center;gap:8px;width:auto;max-width:100%;border-radius:999px;padding:11px 14px 11px 12px;margin:0 0 6px;background:#EEF8E3;color:#0E351D;min-height:44px}
#root .rd-today-why svg{flex:none}
#root .rd-today-why .ntt-why-q{font-size:14.5px;font-weight:700;line-height:1.3;padding:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
#root .rd-today-why .rd-today-chev{color:#66706A}
#root .rd-today-why .ntt-why-tick{position:static;width:22px;height:22px;flex:none}
#root .rd-today-chev{flex:none;color:#66706A;transition:transform .2s}
#root .rd-today-chev.up{transform:rotate(90deg)}
#root .rd-today-hero{padding:22px 20px 6px}
#root .rd-today-arc{position:relative;width:260px;max-width:100%;margin:0 auto}
#root .rd-today-arc svg{display:block;width:100%;height:auto}
#root .rd-today-arc-c{position:absolute;left:0;right:0;top:37%;text-align:center}
#root .rd-today-arc-c .rd-num{font-size:48px;font-variant-numeric:tabular-nums}
#root .rd-today-arc-c .rd-mut{font-size:13.5px;font-weight:600;margin-top:6px}
#root .rd-today-feet{display:flex;justify-content:space-between;padding:0 14px;margin-top:2px;text-align:center;font-variant-numeric:tabular-nums}
#root .rd-today-feet div{width:92px}
#root .rd-today-feet b{display:block;font-size:20px;font-weight:800;color:#0E351D;line-height:1.1}
#root .rd-today-feet span{font-size:12.5px;color:#66706A;font-weight:600}
#root .rd-today-macros{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:22px;padding-top:18px;border-top:1px solid #E6EAE3;font-variant-numeric:tabular-nums}
#root .rd-today-macros span{display:block;font-size:12.5px;font-weight:700;color:#66706A}
#root .rd-today-macros b{display:block;font-size:15px;font-weight:800;color:#0E351D;margin:2px 0 8px}
#root .rd-today-macros b small{font-size:13px;font-weight:600;color:#66706A}
#root .rd-today-acts{display:flex;gap:10px;margin-top:20px}
#root .rd-today-acts .rd-btn{flex:1;padding:0 12px;white-space:nowrap;border:0;box-shadow:none}
#root .rd-today-link{display:flex;align-items:center;gap:10px;width:100%;margin-top:16px;padding:14px 0 12px;border:0;border-top:1px solid #E6EAE3;background:none;font:700 14.5px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D;cursor:pointer;text-align:left;min-height:44px}
#root .rd-today-link span{flex:1}
#root .ntt-next.rd-today-next{display:block;border-radius:20px;padding:20px;margin:0 0 12px}
#root .rd-today-next small{font-size:12.5px;font-weight:700;letter-spacing:0;text-transform:none;color:#5DBC01}
#root .rd-today-next b{display:block;font-size:19px;font-weight:800;margin:4px 0 2px;color:#fff}
#root .rd-today-next span{font-size:14px;color:rgba(255,255,255,.72)}
#root .rd-today-next button{display:inline-flex;align-items:center;max-width:none;height:40px;min-height:40px;margin-top:14px;padding:0 18px;background:#fff;color:#0E351D;font-size:14px}
#root .rd-today-hw{padding:4px 18px 14px}
#root .rd-today-habit{display:flex;align-items:center;min-height:78px;gap:14px;padding:6px 0}
#root .rd-today-habit+.rd-today-habit{border-top:1px solid #E6EAE3}
#root .rd-today-habit .t{flex:1;min-width:0}
#root .rd-today-habit .v{font-size:24px;font-weight:800;color:#0E351D;letter-spacing:-.01em;line-height:1.2;font-variant-numeric:tabular-nums}
#root .rd-today-habit .v small{font-size:14px;font-weight:600;color:#66706A;letter-spacing:0}
#root .rd-today-habit em{display:block;font-style:normal;font-size:12.5px;color:#66706A}
#root .rd-today-ring{position:relative;width:52px;height:52px;flex:none;border:0;background:none;padding:0;cursor:pointer;color:#0E351D}
#root .rd-today-ring svg{display:block}
#root .rd-today-ring i{position:absolute;inset:0;display:grid;place-items:center}
#root .rd-today-ring.done i{color:#2F7308}
#root .rd-today-sync{border-top:1px solid #E6EAE3}
#root .rd-today-sync:empty{display:none}
#root .rd-today-sync>div{margin-top:0!important;padding-top:12px;font-size:13px!important}
#root .rd-today-sync button{min-height:36px;border-radius:999px}
#root .rd-today-tools{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 12px}
#root .rd-today-tools button{display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:16px;border:0;border-radius:20px;background:#fff;color:#0E351D;font:800 14.5px 'Plus Jakarta Sans',system-ui,sans-serif;text-align:left;cursor:pointer;min-height:84px}
#root .rd-today-start{padding:16px 18px}
#root .rd-today-starth{display:flex;align-items:center;gap:14px;width:100%;border:0;background:none;padding:0;text-align:left;cursor:pointer;font-family:inherit;color:#0E351D;min-height:44px}
#root .rd-today-starth .t{flex:1;display:block}
#root .rd-today-starth .t>span{display:block}
#root .rd-today-starth .rd-bar{margin-top:10px}
#root .rd-today-start>button+*{margin-top:10px}`);
};
