// 20-food: Food sub-tab bar (text tabs) + Coach's meals (summary, hero meal, rows, recipe sheet, All recipes / Food list pages).
module.exports = (p) => {
  // (1) Food sub-tab bar -> underline text tabs. "plan" counts as Meals, "recipe" as Recipes.
  p.span('["plan","coach","recipes","recipe","out","eatsmart","fast","lists"].includes(t)&&React.createElement("div",{style:{display:"flex",gap:6,marginBottom:16',
    'React.createElement(Ke,{name:En[L],size:15,stroke:2}),ae)))',
    '["plan","coach","recipes","recipe","out","eatsmart","fast","lists"].includes(t)&&React.createElement("div",{className:"rd-tabs rd-food-tabs",role:"tablist"},[["coach","Meals"],["recipes","Recipes"],["out","Eating out"],["fast","Fasting"],["eatsmart","Shop"],["lists","Lists"]].map(([L,ae])=>{const on=t===L||t==="plan"&&L==="coach"||t==="recipe"&&L==="recipes";return React.createElement("button",{key:L,role:"tab","aria-selected":on,className:on?"on":"",onClick:()=>n(L)},ae)}))');

  // Coach's meals: remember the kcal actually logged per slot (not just a flag), so "eaten" never follows later target changes.
  p.one('const ne={...h,[w]:!0};u(ne),await W({logged:ne});','const ne={...h,[w]:Math.round(B.k)||!0};u(ne),await W({logged:ne});');
  // Recipe sheet focus: move focus in on open, trap Tab (Esc closes), give focus back to the trigger on close.
  p.one('function CoachMeals(){', 'var cmTrig="";function ntCookRef(el){el?el.contains(document.activeElement)||(el.querySelector("button")||el).focus({preventScroll:!0}):cmSheetRef(null)}function cmSheetRef(el){if(el){if(!el.contains(document.activeElement)){var f=el.querySelector("button:not([disabled])");f&&f.focus({preventScroll:!0})}}else setTimeout(function(){if(document.querySelector(".rd-cm-sheet,[data-cook]"))return;var t=[].find.call(document.querySelectorAll("[data-trig]"),function(x){return x.getAttribute("data-trig")===cmTrig});t&&t.focus({preventScroll:!0})},0)}\nfunction cmTrapKey(ev,close){if(ev.key==="Escape"){ev.stopPropagation();close();return}if(ev.key!=="Tab")return;var b=ev.currentTarget.querySelectorAll("button:not([disabled]),input,[tabindex]:not([tabindex=\\"-1\\"])");if(!b.length)return;var a=b[0],z=b[b.length-1],c=document.activeElement;if(ev.shiftKey&&(c===a||!ev.currentTarget.contains(c))){ev.preventDefault();z.focus()}else if(!ev.shiftKey&&(c===z||!ev.currentTarget.contains(c))){ev.preventDefault();a.focus()}}\nfunction CoachMeals(){');

  // Cook mode: starting it closes the recipe sheet (no focus trap underneath), focus moves into cook mode and back to the trigger on close.
  p.one('React.createElement("div",{style:{position:"fixed",inset:0,zIndex:96,background:"#0E351D",color:"#fff"', 'React.createElement("div",{"data-cook":1,role:"dialog","aria-modal":!0,"aria-label":"Cook mode",ref:typeof ntCookRef=="function"?ntCookRef:void 0,style:{position:"fixed",inset:0,zIndex:96,background:"#0E351D",color:"#fff"');

  // (2-4) Coach's meals render: everything after the data/handlers is replaced; state + handlers (W,G,L,V,se,pe,z,Z,U) are reused.
  p.span('const q={background:e.card,borderRadius:20,padding:16,marginBottom:12,boxShadow:"0 0 0 1px rgba(15,36,24,.06)"},he=w=>',
    'so check the label.")));}',
    `const ce=React.createElement,ic=(d,sz)=>ce("svg",{width:sz||20,height:sz||20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",style:{flex:"none"}},ce("path",{d})),
IC={chk:"m5 12.5 4.5 4.5L19 7",swap:"M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7",down:"m6 9 6 6 6-6",right:"m9 6 6 6-6 6",left:"m15 6-6 6 6 6",x:"M6 6l12 12M18 6 6 18",info:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",book:"M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11",list:"M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",search:"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5"},
emo=m=>(cmSplit.find(T=>T[0]===m)||[])[2]||"\\u{1F37D}",
xe=!/^(vegetarian|vegan|jain|swaminarayan)/i.test(j)?cmProtPortion(o.startWeight||o.weight):null,
we=({r:w,share:N,slot:B,v})=>{const ne=pe(w,N),key=B||w.id,ye=s===key,open=()=>{cmTrig=key+":"+v;p(key)},done=!!(B&&h[B]),ate=()=>U(B,w,ne),
kick=ce("div",{className:"rd-cm-kick"},B||w.m,v==="hero"?ce("span",null," \\xB7 Up next"):done?ce("span",null," \\xB7 Eaten"):null),
meta=ce("div",{className:"rd-cm-meta"},ce("b",null,Math.round(ne.k))," kcal \\xB7 ",ce("b",null,Math.round(ne.p),"g")," protein"),
notes=[V&&!G.includes(w)&&ce("div",{key:"j",className:"rd-cm-note"},"\\u{1F331} Make it without onion and garlic",/^jain/i.test(j)?", ginger, potato or carrot":"","."),ne.f>1.6&&ce("div",{key:"b",className:"rd-cm-note rd-mut"},"Big portion for your calories. Split it into two, or keep some for later.")],
ateBtn=cls=>done?ce("button",{className:cls,disabled:!0},"\\u2713 Logged"):ce("button",{className:cls,onClick:ate},ic(IC.chk,18),"Ate this"),
sheet=ye&&ce(React.Fragment,null,ce("div",{className:"rd-scrim",onClick:()=>p("")}),ce("div",{className:"rd-sheet rd-cm-sheet",role:"dialog","aria-modal":!0,"aria-label":w.n,ref:typeof cmSheetRef=="function"?cmSheetRef:void 0,onKeyDown:ev=>cmTrapKey(ev,()=>p(""))},
 ce("div",{className:"rd-photo rd-cm-sp","data-photo":w.id},ce("span",{"aria-hidden":!0},emo(B||w.m)),ce("button",{className:"rd-add rd-cm-x","aria-label":"Close",onClick:()=>p("")},ic(IC.x))),
 kick,ce("h2",{className:"rd-cm-st2"},w.n),meta,notes,
 ce("div",{className:"rd-cm-subh"},ce("b",null,"Your portion"),ce("span",{className:"rd-mut rd-sm"},"raw weights")),
 w.ing.map(([T,Q])=>{const be=Q*ne.f,P=T==="Spices & fresh herbs",X=T==="Whole eggs"?\` (\\u2248 \${Math.max(1,Math.round(be/50))} egg\${Math.round(be/50)>1?"s":""})\`:"";return ce("div",{key:T,className:"rd-cm-ing"},ce("span",null,T,X),ce("b",null,P?"to taste":cmRound(be)+" g"));}),
 ce("div",{className:"rd-cm-subh"},ce("b",null,"Method")),ce("p",{className:"rd-cm-how"},w.how),
 ce("button",{className:"rd-btn soft",onClick:()=>{p("");setCook({r:{n:w.n,steps:ntCoachSteps(w)},slot:B||w.m,recipe:w,macros:ne})}},"Start cook mode"),
 B&&ce("div",{className:"rd-cm-foot"},ce("button",{className:"rd-btn soft rd-cm-fs",onClick:()=>Z(B)},ic(IC.swap,18),"Swap"),ateBtn("rd-btn"))));
if(v==="hero")return ce("div",{className:"rd-card rd-cm-hero"},ce("div",{className:"rd-photo rd-cm-hp","data-photo":w.id,"aria-hidden":!0,onClick:open},emo(B||w.m)),ce("div",{className:"rd-cm-hb"},kick,ce("div",{className:"rd-cm-ht"},w.n),meta,notes,ce("div",{className:"rd-cm-acts"},ateBtn("rd-btn"),ce("button",{className:"rd-btn soft","data-trig":key+":hero",onClick:()=>{cmTrig=key+":hero";p(ye?"":key)}},"See recipe"),B&&ce("button",{className:"rd-btn soft rd-cm-sw","aria-label":"Swap",onClick:()=>Z(B)},ic(IC.swap)))),sheet);
if(v==="grid")return ce("div",{className:"rd-cm-gw"},ce("button",{className:"rd-cm-gc","data-trig":key+":grid",onClick:open},ce("div",{className:"rd-photo rd-cm-gp","data-photo":w.id,"aria-hidden":!0},emo(w.m)),ce("div",{className:"rd-cm-gb"},kick,ce("div",{className:"rd-cm-mt"},w.n),ce("div",{className:"rd-cm-meta"},Math.round(ne.k)," kcal \\xB7 ",Math.round(ne.p),"g"))),sheet);
return ce("div",{className:"rd-card rd-cm-row"},ce("button",{className:"rd-cm-rb","data-trig":key+":row",onClick:open},ce("div",{className:"rd-photo rd-cm-rp","data-photo":w.id,"aria-hidden":!0},emo(B||w.m)),ce("div",{className:"rd-cm-rt"},kick,ce("div",{className:"rd-cm-mt"},w.n),meta)),B&&ce("button",{className:"rd-add rd-cm-tick"+(done?" done":""),disabled:done,"aria-label":done?"Logged":"Ate this",onClick:ate},ic(IC.chk,18)),sheet);};
let ze={k:0,p:0},eat=0;const meals=cmSplit.map(([w,N])=>{const B=se(w);if(!B)return{w};const ne=pe(B,N);ze.k+=ne.k;ze.p+=ne.p;if(h[w])eat+=typeof h[w]=="number"?h[w]:ne.k;return{w,N,B};}),nx=meals.find(x=>x.B&&!h[x.w]),
Le=ce("div",{className:"rd-cm-sum"},ce("div",{className:"rd-cm-stop"},ce("div",null,ce("div",{className:"rd-cm-big"},Math.round(ze.k).toLocaleString(),ce("small",null," kcal")),ce("div",{className:"rd-cm-cap"},"Coach's plan for today")),ce("div",{style:{textAlign:"right"}},ce("div",{className:"rd-cm-mid"},Math.round(ze.p)," g"),ce("div",{className:"rd-cm-cap"},"protein",a.protein?\` \\xB7 goal \${a.protein} g\`:""))),
 ce("div",{className:"rd-cm-seg"},cmSplit.map(([w,N])=>ce("i",{key:w,className:h[w]?"on":"",style:{flex:N}}))),ce("div",{className:"rd-cm-cap"},Math.round(eat).toLocaleString()," of ",$.toLocaleString()," kcal eaten"),o.cookPref==="rarely"&&ce("div",{className:"rd-cm-cap"},"Short on time? See Eating out")),
dl=/^(none|no restrictions)$/i.test(j)?"Any":j,
We=ce("div",{className:"rd-cm-filt"},ce("div",{className:"rd-chips"},ce("button",{className:"rd-chip"+(g?" on":""),"aria-expanded":m,onClick:()=>l(!m)},"Diet: ",dl,ic(IC.down,16)),ce("span",{className:"rd-cm-vr"}),[...cmCuis,...[...new Set(cmD().recipes.map(x=>x.cu))].filter(c=>c&&!cmFlag[c]).map(c=>[c])].map(([w])=>ce("button",{key:w,className:"rd-chip"+(d.includes(w)?" on":""),onClick:()=>z(w)},w))),
 m&&ce("div",{className:"rd-cm-diets"},["","no restrictions","vegetarian","vegan","pescatarian","halal","dairy-free","gluten-free","Jain (no onion/garlic/root veg)","Swaminarayan (no onion/garlic/eggs)"].map(w=>ce("button",{key:w||"p",className:"rd-chip"+(g===w?" on":""),onClick:()=>{k(w),S({}),l(!1);}},w||"My profile")))),
back=T=>ce("div",{className:"rd-cm-back"},ce("button",{className:"rd-add","aria-label":"Back",onClick:()=>{n("day");window.scrollTo(0,0);}},ic(IC.left)),ce("h1",{className:"rd-h1"},T)),
fits=G.filter(w=>L(w)&&(I==="All"||w.m===I)),
E=cmD().foods.filter(w=>F?w.n.toLowerCase().includes(F.toLowerCase()):w.cat===x);
return ce("div",{className:"rd-cm"+(t!=="day"?" rd-cm-pushed":"")},cook&&React.createElement(ta,{r:cook.r,servings:1,onClose:()=>setCook(null),onDone:async()=>{const meal=cook;setCook(null);await U(meal.slot,meal.recipe,meal.macros);}}),
t==="day"&&ce(React.Fragment,null,Le,We,meals.map(X=>X.B?ce(we,{key:X.w,r:X.B,share:X.N,slot:X.w,v:X===nx?"hero":"row"}):ce("div",{key:X.w,className:"rd-card rd-mut rd-sm"},"No ",X.w.toLowerCase()," recipe fits this diet yet. Ask your coach in Coach chat.")),
 ce("div",{className:"rd-card rd-cm-links"},ce("button",{className:"rd-cm-link",onClick:()=>{n("all");window.scrollTo(0,0);}},ic(IC.book),ce("span",{className:"rd-cm-lt"},"All recipes"),ce("span",{className:"rd-mut rd-sm"},G.filter(L).length),ic(IC.right,18)),ce("button",{className:"rd-cm-link",onClick:()=>{n("foods");window.scrollTo(0,0);}},ic(IC.list),ce("span",{className:"rd-cm-lt"},"Food list"),ce("span",{className:"rd-mut rd-sm"},cmD().foods.length," foods"),ic(IC.right,18))),
 xe&&ce("div",{className:"rd-cm-tip"},ic(IC.info,18),ce("div",null,"Protein portion: about ",ce("b",null,xe," g raw")," chicken, fish or lean meat per main meal."))),
t==="all"&&ce(React.Fragment,null,back("All recipes"),ce("div",{className:"rd-tabs",role:"tablist"},["All","Breakfast","Lunch","Dinner","Snack"].map(w=>ce("button",{key:w,role:"tab","aria-selected":I===w,className:I===w?"on":"",onClick:()=>J(w)},w))),We,
 ce("div",{className:"rd-cm-grid"},fits.map(w=>ce(we,{key:w.id,r:w,share:cmSplit.find(N=>N[0]===w.m)[1],v:"grid"}))),!fits.length&&ce("div",{className:"rd-card rd-mut rd-sm"},"No recipes match. Try another cuisine.")),
t==="foods"&&ce(React.Fragment,null,back("Food list"),ce("label",{className:"rd-cm-search"},ic(IC.search),ce("input",{value:F,onChange:w=>R(w.target.value),placeholder:"Search "+cmD().foods.length+" foods\\u2026","aria-label":"Search foods"})),
 !F&&ce("div",{className:"rd-chips rd-cm-cats"},["Protein","Starchy carbs","Fats","Vegetables","Fruit"].map(w=>ce("button",{key:w,className:"rd-chip"+(x===w?" on":""),onClick:()=>A(w)},w))),
 x==="Protein"&&!F&&xe&&ce("div",{className:"rd-cm-tip rd-cm-tip0"},ic(IC.info,18),ce("div",null,"Your meat and fish portion: about ",ce("b",null,xe," g raw")," per main meal.")),
 E.length?ce("div",{className:"rd-card rd-cm-foods"},E.map(w=>ce("div",{key:w.n,className:"rd-cm-fr"},ce("div",{style:{minWidth:0}},ce("div",{className:"rd-cm-fn"},w.n),ce("div",{className:"rd-mut rd-sm"},[w.d,w.sv,"P "+w.p,"C "+w.c,"F "+w.f].filter(Boolean).join(" \\xB7 ")),w.sg&&w.sg!==100?ce("div",{className:"rd-mut rd-sm"},"Per 100 g: ",Math.round(w.k/w.sg*100)," kcal \\xB7 P ",Math.round(w.p/w.sg*1e3)/10,"g"):null,w.note&&!/typo/i.test(w.note)&&!/^Serving by starting bodyweight/.test(w.note)&&ce("div",{className:"rd-mut rd-sm"},"\\u{1F4A1} ",w.note)),ce("b",{className:"rd-cm-fk"},Math.round(w.k)," kcal")))):ce("div",{className:"rd-card rd-mut rd-sm"},'Nothing found for "',F,'".'),
 ce("div",{className:"rd-mut rd-sm rd-cm-fnote"},"Carbs are net (fibre not counted). Branded items use pack values; others are typical averages, so check the label.")));}`);

  p.css(`#root .rd-food-tabs{justify-content:space-between;gap:16px;margin:0 0 14px}
#root .rd-food-tabs button.on{border-bottom-color:#0E351D}
#root .rd-food-tabs:has(~ .rd-cm-pushed){display:none}
#root .rd-cm{padding-top:4px}
#root .rd-cm-sum{padding:8px 0 0}
#root .rd-cm-stop{display:flex;justify-content:space-between;align-items:flex-end;gap:12px}
#root .rd-cm-big{font-size:34px;font-weight:800;letter-spacing:-.03em;color:#0E351D;line-height:1}
#root .rd-cm-big small{font-size:14px;font-weight:600;color:#66706A;letter-spacing:0}
#root .rd-cm-mid{font-size:22px;font-weight:800;letter-spacing:-.02em;color:#0E351D;line-height:1}
#root .rd-cm-cap{font-size:13px;color:#66706A;margin-top:6px}
#root .rd-cm-seg{display:flex;gap:4px;margin-top:18px}
#root .rd-cm-seg i{height:8px;border-radius:99px;background:#E3E9DE}#root .rd-cm-seg i.on{background:#5DBC01}
#root .rd-cm-filt{margin:20px 0 14px}
#root .rd-cm-vr{width:1px;background:#D9DFD4;flex:none;margin:8px 2px}
#root .rd-cm-diets{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
#root .rd-cm-kick{font-size:12.5px;font-weight:700;color:#2F7308}#root .rd-cm-kick span{font-weight:600;color:#66706A}
#root .rd-cm-mt{font-size:15px;font-weight:700;color:#0F2418;line-height:1.3;margin:2px 0 4px}
#root .rd-cm-meta{font-size:13px;color:#66706A}#root .rd-cm-meta b{color:#0E351D}
#root .rd-cm-note{font-size:12.5px;margin-top:6px;color:#2F7308;font-weight:700}#root .rd-cm-note.rd-mut{font-weight:500;color:#66706A}
#root .rd-cm-row{display:flex;align-items:center;gap:10px;padding:12px}
#root .rd-cm-rb{flex:1;min-width:0;display:flex;align-items:center;gap:14px;background:none;border:0;padding:0;text-align:left;font-family:inherit;color:inherit;cursor:pointer}
#root .rd-cm-rp{width:80px;height:80px;border-radius:16px;flex:none;font-size:30px}
#root .rd-cm-rt{flex:1;min-width:0}
#root .rd-cm-tick{color:#66706A}#root .rd-cm-tick.done{color:#0E351D}
#root .rd-cm-hero{padding:0;overflow:hidden}
#root .rd-cm-hp{height:200px;font-size:52px;cursor:pointer;border-radius:0}
#root .rd-cm-hb{padding:16px 18px 18px}
#root .rd-cm-ht{font-size:20px;font-weight:800;color:#0E351D;letter-spacing:-.01em;line-height:1.25;margin:4px 0 6px}
#root .rd-cm-hero .rd-cm-meta{font-size:14px}
#root .rd-cm-acts{display:flex;gap:8px;margin-top:18px}
#root .rd-cm-acts .rd-btn{flex:1;width:auto;padding:0 12px;white-space:nowrap}
#root .rd-cm-acts .rd-cm-sw{flex:none;width:48px;padding:0}
#root .rd-btn:disabled{background:#EEF8E3;color:#2F7308;cursor:default}
#root .rd-cm-links{padding:3px 18px;margin-top:24px}
#root .rd-cm-link{display:flex;align-items:center;gap:14px;padding:15px 0;width:100%;background:none;border:0;font-family:inherit;color:#0E351D;cursor:pointer;text-align:left;font-size:15px}
#root .rd-cm-link+.rd-cm-link{border-top:1px solid #E6EAE3}
#root .rd-cm-lt{flex:1;font-weight:700;color:#0F2418}
#root .rd-cm-tip{display:flex;gap:12px;align-items:flex-start;margin:20px 0 8px;font-size:14px;color:#66706A;line-height:1.45}#root .rd-cm-tip b{color:#0E351D}
#root .rd-cm-tip0{margin:0 0 12px}
#root .rd-cm-sheet{padding-bottom:0}
#root .rd-cm-sp{height:200px;border-radius:20px;position:relative;font-size:52px;margin-bottom:14px}
#root .rd-cm-x{position:absolute;top:12px;right:12px;background:#fff}
#root .rd-cm-st2{font-size:22px;font-weight:800;color:#0E351D;letter-spacing:-.01em;line-height:1.25;margin:4px 0 6px}
#root .rd-cm-subh{display:flex;justify-content:space-between;align-items:baseline;margin:26px 0 4px}#root .rd-cm-subh b{font-size:17px;font-weight:800;color:#0E351D}
#root .rd-cm-ing{display:flex;justify-content:space-between;gap:12px;padding:11px 0;font-size:15px;color:#0F2418}
#root .rd-cm-ing+.rd-cm-ing{border-top:1px solid #E6EAE3}
#root .rd-cm-ing b{font-variant-numeric:tabular-nums;white-space:nowrap}
#root .rd-cm-how{font-size:14.5px;line-height:1.5;color:#0F2418;margin:6px 0 16px}
#root .rd-cm-foot{position:sticky;bottom:0;display:flex;gap:8px;margin:20px -20px 0;padding:12px 20px calc(16px + env(safe-area-inset-bottom,0px));background:#fff;border-top:1px solid #E6EAE3}
#root .rd-cm-foot .rd-btn{width:auto;flex:1}#root .rd-cm-foot .rd-cm-fs{flex:none;padding:0 18px}
#root .rd-cm-sheet>.rd-btn.soft{margin-bottom:20px}
#root .rd-cm-back{padding:4px 0 0}#root .rd-cm-back .rd-add{margin:0 0 18px;background:#fff}#root .rd-cm-back .rd-h1{margin-bottom:16px}
#root .rd-cm-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#root .rd-cm-gc{display:block;width:100%;background:#fff;border-radius:20px;overflow:hidden;border:0;padding:0;text-align:left;font-family:inherit;color:inherit;cursor:pointer;height:100%}
#root .rd-cm-gp{height:128px;font-size:36px}
#root .rd-cm-gb{padding:10px 12px 14px}#root .rd-cm-gb .rd-cm-mt{font-size:14px}
#root .rd-cm-search{display:flex;align-items:center;gap:10px;background:#fff;border-radius:14px;height:48px;padding:0 14px;color:#66706A;margin-bottom:14px}
#root .rd-cm-search:has(input:focus-visible){outline:2.5px solid var(--berry);outline-offset:2px}
#root .rd-cm-search input{flex:1;min-width:0;border:0;outline:0;background:none;font-size:16px;font-family:inherit;color:#0F2418;height:100%;padding:0}
#root .rd-cm-cats{margin-bottom:14px}
#root .rd-cm-foods{padding:4px 18px}
#root .rd-cm-fr{display:flex;justify-content:space-between;gap:12px;padding:12px 0}
#root .rd-cm-fr+.rd-cm-fr{border-top:1px solid #E6EAE3}
#root .rd-cm-fn{font-weight:700;color:#0F2418;font-size:15px}
#root .rd-cm-fk{font-weight:800;color:#0E351D;white-space:nowrap;font-variant-numeric:tabular-nums}
#root .rd-cm-fnote{margin:8px 0 4px}`);
};
