// 30-recipes: Food > Recipes sub-tab (component na, rails _e, card Nn, wedding guide za) to the approved recipes mockup.
// Underline sub-tabs, search, family switch row, one 208px daily pick, round craving tiles, 2-3 rails of box-less cards,
// fridge input, then "More to explore" as expandable list rows (_e variant:"row").
module.exports = (p) => {
  const C = 'React.createElement';
  const HEART = `${C}("svg",{viewBox:"0 0 24 24",width:17,height:17,"aria-hidden":"true",fill:"none",stroke:"currentColor",strokeWidth:1.8,strokeLinejoin:"round"},${C}("path",{d:"M12 20s-7-4.4-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.6 12 20 12 20z"}))`;
  const CLOCK = `${C}("svg",{viewBox:"0 0 24 24",width:13,height:13,"aria-hidden":"true",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round"},${C}("circle",{cx:12,cy:12,r:8}),${C}("path",{d:"M12 8v4l2.5 2"}))`;
  const CHEV = (open) => `${C}("svg",{viewBox:"0 0 24 24",width:18,height:18,"aria-hidden":"true",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round",className:"rd-rec-chev"+(${open}?" open":"")},${C}("path",{d:"m9 6 6 6-6 6"}))`;
  const FAM = `${C}("svg",{viewBox:"0 0 24 24",width:19,height:19,"aria-hidden":"true",fill:"none",stroke:"currentColor",strokeWidth:1.8,strokeLinecap:"round"},${C}("circle",{cx:9,cy:8,r:3}),${C}("path",{d:"M3.5 19a5.5 5.5 0 0 1 11 0"}),${C}("circle",{cx:17,cy:9,r:2.3}),${C}("path",{d:"M15.5 14.2A4.5 4.5 0 0 1 21 18.5"}))`;
  const SPARK = `${C}("svg",{viewBox:"0 0 24 24",width:18,height:18,"aria-hidden":"true",fill:"none",stroke:"currentColor",strokeWidth:1.8,strokeLinecap:"round"},${C}("path",{d:"M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"}))`;
  const ARROW = `${C}("svg",{viewBox:"0 0 24 24",width:18,height:18,"aria-hidden":"true",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"},${C}("path",{d:"M5 12h14M13 6l6 6-6 6"}))`;
  // photo slot: stock image if the recipe has one, else rd-photo with the emoji
  const PH = (r, cls) => `${C}("div",{className:"rd-photo ${cls}","data-photo":${r}.img?null:(${r}.e||""),style:${r}.img?{backgroundImage:\`url("\${${r}.img}")\`}:null},!${r}.img&&${C}("span",{"aria-hidden":"true",className:"rd-rec-emo"},${r}.e||"\\u{1F37D}\\uFE0F")`;

  // ---- Nn: box-less recipe card (photo with time + heart, title, kcal · protein)
  p.span('function Nn({r:t,fav:n,onOpen:o,onFav:a,wide:i,badge:s}){', '}function _e(',
    `function Nn({r:t,fav:n,onOpen:o,onFav:a,wide:i,badge:s}){return ${C}("button",{type:"button",onClick:()=>o(t),className:"rd-rec-card"+(i?" wide":"")},${PH('t', 'rd-rec-ph')},${C}("span",{onClick:h=>{h.stopPropagation(),a(t)},onKeyDown:h=>{(h.key==="Enter"||h.key===" ")&&(h.preventDefault(),h.stopPropagation(),a(t))},tabIndex:0,role:"button","aria-label":n?"Remove from saved recipes":"Save recipe","aria-pressed":!!n,className:"rd-rec-fav"+(n?" on":"")},${HEART}),${C}("span",{className:"rd-rec-time"},s||${CLOCK},s?null:ntMins(t))),${C}("div",{className:"rd-rec-t"},t.n),${C}("div",{className:"rd-rec-meta"},${C}("b",null,ntKcal(t))," \\xB7 ",ntProt(t)))}function _e(`);

  // ---- _e: section with variant "rail" (default; See all opens a grid) or "row" (list row that expands to its rail)
  p.span('function _e({title:t,sub:n,items:o,favs:a,onOpen:i,onFav:s,badgeFor:d}){', '}function ta(',
    `function _e({title:t,sub:n,items:o,favs:a,onOpen:i,onFav:s,badgeFor:d,variant:vr}){const[op,setOp]=p(!1);if(!o||o.length===0)return null;const cd=(h,w)=>${C}(Nn,{key:h.id,r:h,wide:w,fav:a.includes(h.id),onOpen:i,onFav:s,badge:d?d(h):null}),rail=${C}("div",{className:"rd-rec-rail"},o.map(h=>cd(h,!1)));if(vr==="row"){const f=o.find(h=>h.img)||o[0];return ${C}("div",{className:"rd-rec-x"},${C}("button",{type:"button",className:"rd-row",onClick:()=>setOp(!op),"aria-expanded":op},${C}("span",{className:"rd-tile rd-photo","aria-hidden":"true",style:f.img?{backgroundImage:\`url("\${f.img}")\`}:null},!f.img&&(f.e||"\\u{1F37D}\\uFE0F")),${C}("span",{className:"rd-rec-xt"},${C}("span",{className:"rd-title"},t),n&&${C}("span",{className:"rd-rec-sub"},n)),${CHEV('op')}),op&&rail)}return ${C}("section",{className:"rd-rec-sec"},${C}("div",{className:"rd-sh"},${C}("h2",null,t),o.length>2&&${C}("button",{type:"button",className:"rd-link",onClick:()=>setOp(!op)},op?"Show less":"See all")),op?${C}("div",{className:"rd-rec-grid"},o.map(h=>cd(h,!0))):rail)}function ta(`);

  // ---- za: wedding guide becomes the last "More to explore" row
  {
    const s = p.html.indexOf('function za(){'), a0 = p.html.indexOf('[["\\u{1F37D}\\uFE0F","Plate plan"', s), a1 = p.html.indexOf('.map(([o,a,i])=>', a0);
    if (s < 0 || a0 < 0 || a1 < 0) throw new Error('30-recipes: za anchors');
    const arr = p.html.slice(a0, a1);
    p.span('function za(){', '}const to=[',
      `function za(){const[t,n]=p(!1);return ${C}("div",{className:"rd-rec-x"},${C}("button",{type:"button",className:"rd-row",onClick:()=>n(!t),"aria-expanded":t},${C}("span",{className:"rd-tile rd-photo","aria-hidden":"true"},"\\u{1FA94}"),${C}("span",{className:"rd-rec-xt"},${C}("span",{className:"rd-title"},"Wedding, party & festival guide"),${C}("span",{className:"rd-rec-sub"},"Enjoy the day without undoing your week")),${CHEV('t')}),t&&${C}("div",{className:"rd-rec-tips"},${arr}.map(([o,a,i])=>${C}("div",{key:a},${C}("b",null,o," ",a,".")," ",${C}("span",{className:"rd-mut"},i)))))}const to=[`);
  }

  // ---- sub-tabs: underline tabs
  p.span('Oe=React.createElement("div",{style:{display:"flex",background:"#EEF1EB",borderRadius:999,padding:4,marginBottom:14}}', '}},U)));',
    `Oe=${C}("div",{className:"rd-tabs rd-rec-tabs",role:"tablist"},[["library","Discover"],["saved","Saved"+(v.length?" ("+v.length+")":"")],["ai","AI recipes"],["makeover","Makeover"]].map(([k,U])=>${C}("button",{key:k,type:"button",role:"tab","aria-selected":n===k,className:n===k?"on":"",onClick:()=>{o(k),m(null),k==="ai"&&ntAiList().then(setAiL)}},U)));`);

  // ---- Saved + AI tabs: calmer cards
  p.one('"Newest first. Tap the heart on a card to remove it."', '"Newest first."');
  p.one('React.createElement("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:12}}', `${C}("div",{className:"rd-rec-grid"}`);
  p.one('React.createElement("div",{style:{background:e.card,borderRadius:20,padding:"22px 18px",textAlign:"center"}},React.createElement("div",{style:{fontSize:15,fontWeight:700}},"No AI recipes yet"', `${C}("div",{className:"rd-card rd-rec-empty"},${C}("div",{style:{fontSize:15,fontWeight:700}},"No AI recipes yet"`);
  p.one('React.createElement("div",{style:{background:e.card,borderRadius:20,padding:"22px 18px",textAlign:"center"}},React.createElement("div",{style:{fontSize:15,fontWeight:700}},"No saved recipes yet"', `${C}("div",{className:"rd-card rd-rec-empty"},${C}("div",{style:{fontSize:15,fontWeight:700}},"No saved recipes yet"`);
  p.one('React.createElement("div",{key:k.id,style:{background:e.card,borderRadius:18,padding:"12px 14px",marginBottom:8,boxShadow:"0 0 0 1px rgba(15,36,24,.06)"}}', `${C}("div",{key:k.id,className:"rd-card rd-rec-ai"}`);
  // search results grid
  p.one('React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:18}},ce.map(', `${C}("div",{className:"rd-rec-grid rd-rec-res"},ce.map(`);

  // ---- fridge card (shared by Discover and search results)
  const FRIDGE = `${C}("div",{className:"rd-card rd-rec-fridge"},${C}("div",{className:"rd-rec-fh"},${SPARK},${C}("b",null,"What's in your fridge?")),${C}("div",{className:"rd-rec-fin"},${C}("input",{id:"fridge-input",value:B,onChange:k=>$(k.target.value),onKeyDown:k=>{k.key==="Enter"&&B.trim()&&!J&&Ce()},placeholder:"e.g. eggs, spinach, feta, leftover rice","aria-label":"What's in your fridge?"}),${C}("button",{type:"button",className:"rd-rec-go",onClick:()=>Ce(),disabled:J||!B.trim(),"aria-label":"Make me a recipe"},${ARROW})),W&&${C}("div",{className:"rd-rec-err"},W),J&&${C}("div",{className:"rd-rec-busy"},${C}(NtAiTicker,{k:"recipe",first:"Creating your recipe\\u2026"})))`;
  p.one('return React.createElement("div",null,Oe,se&&Y.length>0&&', `const fr=${FRIDGE};return ${C}("div",null,Oe,se&&Y.length>0&&`);

  // ---- search pill
  p.one('React.createElement("div",{style:{position:"relative",marginBottom:12}},React.createElement("input",{id:"recipe-search",value:F,onChange:k=>S(k.target.value),placeholder:"Search recipes or ingredients",style:{...re,borderRadius:999,paddingLeft:44,background:e.card}})',
    `${C}("div",{className:"rd-rec-search"},${C}("input",{id:"recipe-search",value:F,onChange:k=>S(k.target.value),placeholder:"Search recipes or ingredients",className:"rd-rec-sin"})`);

  // ---- family switch row
  p.span('React.createElement("button",{onClick:()=>{const k=!a;i(k);', '"Recipes scale to 4. You log your portion.")))',
    `${C}("button",{type:"button",onClick:()=>{const k=!a;i(k);try{localStorage.setItem("nt-family",k?"1":"0")}catch{}},"aria-pressed":a,className:"rd-rec-fam"},${FAM},${C}("b",null,"Cooking for the family"),${C}("span",{className:"rd-mut"},"Serves 4"),${C}("i",{className:"rd-rec-sw"+(a?" on":""),"aria-hidden":"true"}))`);

  // ---- daily pick (moved above the cravings) + round craving tiles
  const PICK = `!ve&&(I?${C}("button",{type:"button",onClick:()=>Fe(I),className:"rd-rec-pick"},${PH('I', 'rd-rec-pph')},${C}("span",{onClick:k=>{k.stopPropagation(),le(I)},onKeyDown:k=>{(k.key==="Enter"||k.key===" ")&&(k.preventDefault(),k.stopPropagation(),le(I))},tabIndex:0,role:"button","aria-label":v.includes(I.id)?"Remove from saved recipes":"Save recipe","aria-pressed":v.includes(I.id),className:"rd-rec-fav"+(v.includes(I.id)?" on":"")},${HEART}),${C}("span",{className:"rd-rec-time"},${CLOCK},ntMins(I))),${C}("div",{className:"rd-rec-eye"},Q==="Snack"?"Your snack pick":\`Your \${Q.toLowerCase()} pick\`),${C}("h2",{className:"rd-rec-ph2"},I.n),${C}("div",{className:"rd-rec-meta"},${C}("b",null,ntKcal(I))," \\xB7 ",ntProt(I))):${C}("div",{role:"status",className:"rd-card rd-ink rd-rec-none"},${C}("div",{className:"rd-rec-eye"},Q==="Snack"?"Your snack pick":\`Your \${Q.toLowerCase()} pick\`),${C}("div",{className:"rd-rec-ph2"},ntL<=0?"Daily calorie target reached":\`Nothing fits your remaining \${R} kcal\`),${C}("div",{className:"rd-mut rd-sm"},ntL<=0?"You\\u2019ve used today\\u2019s calories. Water, tea or a walk are good options until tomorrow.":"None of our recipes are this light. A piece of fruit or a coffee would fit.")))`;
  const CRAVE = `${C}("section",{className:"rd-rec-sec"},${C}("div",{className:"rd-sh"},${C}("h2",null,"What are you craving?")),${C}("div",{className:"rd-rec-moods"},$t.map(([k,U,L])=>${C}("button",{key:k,type:"button","aria-pressed":x===k,className:"rd-rec-mood"+(x===k?" on":""),onClick:()=>{x===k?(z(""),d("")):(z(k),d("coach"))}},${C}("span",{className:"rd-photo","aria-hidden":"true"},U),L))))`;
  p.span('React.createElement("div",{style:{marginBottom:16}},React.createElement("div",{style:{fontSize:12,fontWeight:700,color:e.mut,marginBottom:8}},"What are you craving?")', 'React.createElement("span",{style:{fontSize:11,fontWeight:700}},L))))),',
    PICK + ',' + CRAVE + ',');
  p.span('!I&&React.createElement("div",{role:"status"', 'filter:"drop-shadow(0 10px 14px rgba(0,0,0,.35))"}},I.e)),', '');

  // ---- rails stay rails; the rest become "More to explore" rows; fridge sits between
  const rows = ['title:"GLP-1 friendly"', 'title:"Menopause support"', 'title:"Craving swaps"', 'title:"Protein-packed"', 'title:"Festivals, made lighter"', 'title:"Desi favourites, made lighter"', 'title:"Ready in 15 minutes"', 'title:"Community top-rated"', 'title:"New from the community"'];
  const g0 = p.html.indexOf('h.target.glp1&&React.createElement(_e,{title:"GLP-1 friendly"');
  const g1 = p.html.indexOf('React.createElement(_e,{title:"Your saved recipes",items:G.filter(k=>v.includes(k.id)),...fe})),', g0);
  if (g0 < 0 || g1 < 0) throw new Error('30-recipes: rails region');
  let mid = p.html.slice(g0, g1);
  for (const r of rows) { if (mid.split('{' + r).length !== 2) throw new Error('30-recipes: row ' + r); mid = mid.replace('{' + r, '{variant:"row",' + r); }
  mid = mid.replace('React.createElement(za,null),', '');
  mid = mid.replace('title:"Ready in 15 minutes",', 'title:"Ready in 15 minutes",sub:"Quick weeknights",');
  if (!mid.endsWith(',')) throw new Error('30-recipes: rails tail');
  const MORE = `fr,${C}("section",{className:"rd-rec-sec"},${C}("div",{className:"rd-sh"},${C}("h2",null,"More to explore"))),${C}("div",{className:"rd-card rd-rec-more"},${mid}${C}(za,null))),ve&&fr`;
  // "Your saved recipes" rail is dropped: the Saved tab is the same list. Old fridge card is replaced by `fr`.
  const end0 = 'React.createElement(_e,{title:"Your saved recipes",items:G.filter(k=>v.includes(k.id)),...fe})),React.createElement("div",{style:{background:"#FFFFFF",borderRadius:22,padding:18,boxShadow:"none"}}';
  const fEnd = '"Make me a recipe \\u2728")))}';
  const e0 = p.html.indexOf(end0, g0), e1 = p.html.indexOf(fEnd, e0);
  if (e0 !== g1 || e1 < 0) throw new Error('30-recipes: fridge region');
  p.html = p.html.slice(0, g0) + MORE + ')}' + p.html.slice(e1 + fEnd.length);

  p.css(`#root .rd-rec-tabs{margin:2px 0 16px}
#root .rd-rec-search{position:relative;margin-bottom:6px}
#root .rd-rec-sin{width:100%;height:48px;border:0;border-radius:999px;background:#fff;padding:0 16px 0 46px;font:500 15px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0F2418;outline:none;box-sizing:border-box;box-shadow:none}
#root .rd-rec-fam{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:4px 2px;background:none;border:0;font-family:inherit;color:#0F2418;cursor:pointer;text-align:left;font-size:14px}
#root .rd-rec-fam b{font-weight:700}#root .rd-rec-fam .rd-mut{font-size:13px;font-weight:500}
#root .rd-rec-sw{margin-left:auto;width:44px;height:26px;border-radius:99px;background:#E3E9DE;position:relative;flex:none;transition:background .2s}
#root .rd-rec-sw:after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:99px;background:#fff;box-shadow:0 1px 3px rgba(15,36,24,.15);transition:transform .2s}
#root .rd-rec-sw.on{background:#5DBC01}#root .rd-rec-sw.on:after{transform:translateX(18px)}
#root .rd-rec-pick{display:block;width:100%;margin:14px 0 0;padding:0;border:0;background:none;text-align:left;cursor:pointer;font-family:inherit;color:inherit}
#root .rd-rec-pph{height:208px;border-radius:24px;position:relative}
#root .rd-rec-pph .rd-rec-emo{font-size:84px}
#root .rd-rec-none{margin:14px 0 0}
#root .rd-rec-eye{font-size:12.5px;font-weight:700;color:#2F7308;margin:14px 0 4px}
#root .rd-rec-none .rd-rec-eye{margin-top:0;color:#5DBC01}
#root .rd-rec-ph2{font-size:23px;font-weight:800;letter-spacing:-.02em;color:#0E351D;line-height:1.15;margin:0}
#root .rd-rec-none .rd-rec-ph2{color:#fff;margin-bottom:6px}
#root .rd-rec-meta{font-size:13px;color:#66706A;margin-top:4px}#root .rd-rec-meta b{color:#0F2418;font-weight:700}
#root .rd-rec-fav{position:absolute;top:10px;right:10px;width:36px;height:36px;border-radius:99px;background:#fff;display:grid;place-items:center;color:#0E351D}
#root .rd-rec-fav.on svg{fill:currentColor}
#root .rd-rec-time{position:absolute;left:10px;bottom:10px;display:flex;align-items:center;gap:4px;padding:4px 9px 4px 7px;border-radius:99px;background:#fff;font-size:12px;font-weight:700;color:#0E351D}
#root .rd-rec-emo{font-size:54px;line-height:1}
#root .rd-rec-sec .rd-sh{margin:28px 0 12px}
#root .rd-rec-moods,#root .rd-rec-rail{display:flex;gap:12px;overflow-x:auto;scrollbar-width:none;margin:0 -18px;padding:0 18px 4px;scroll-padding:0 18px;scroll-snap-type:x mandatory}
#root .rd-rec-moods::-webkit-scrollbar,#root .rd-rec-rail::-webkit-scrollbar{display:none}
#root .rd-rec-mood{flex:none;width:68px;padding:0;border:0;background:none;font:700 12.5px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0F2418;cursor:pointer;text-align:center;scroll-snap-align:start}
#root .rd-rec-mood .rd-photo{width:68px;height:68px;border-radius:99px;margin:0 0 7px;font-size:28px}
#root .rd-rec-mood.on .rd-photo{background:#5DBC01;box-shadow:inset 0 0 0 2px #0E351D}
#root .rd-rec-card{flex:0 0 156px;width:156px;min-width:0;padding:0;border:0;background:none;text-align:left;cursor:pointer;font-family:inherit;color:inherit;scroll-snap-align:start}
#root .rd-rec-card.wide{flex:1 1 auto;width:100%}
#root .rd-rec-ph{height:156px;border-radius:18px;position:relative}
#root .rd-rec-card.wide .rd-rec-ph{height:auto;aspect-ratio:1/1}
#root .rd-rec-card .rd-rec-fav{width:34px;height:34px}
#root .rd-rec-t{font-size:14.5px;font-weight:700;color:#0F2418;line-height:1.3;margin-top:9px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:38px}
#root .rd-rec-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px 12px;margin-bottom:8px}
#root .rd-rec-res{margin-bottom:20px}
#root .rd-rec-fridge{margin-top:28px}
#root .rd-rec-fh{display:flex;align-items:center;gap:8px}#root .rd-rec-fh b{font-size:17px;font-weight:800;color:#0E351D}#root .rd-rec-fh svg{color:#2F7308;flex:none}
#root .rd-rec-sin:focus-visible,#root .rd-rec-fin:has(input:focus-visible){outline:2.5px solid var(--berry);outline-offset:2px}
#root .rd-rec-fin{display:flex;align-items:center;gap:10px;height:48px;margin-top:12px;padding:0 4px 0 16px;border-radius:999px;background:#F3F6F1}
#root .rd-rec-fin input{flex:1;min-width:0;border:0;background:none;outline:none;box-shadow:none;font:500 14.5px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0F2418;height:100%;padding:0;margin:0}
#root .rd-rec-go{width:40px;height:40px;border-radius:99px;background:#5DBC01;display:grid;place-items:center;color:#0E351D;border:0;cursor:pointer;flex:none;padding:0}
#root .rd-rec-go:disabled{opacity:.5;cursor:default}
#root .rd-rec-err{font-size:12.5px;color:#B3261E;font-weight:600;margin-top:8px}
#root .rd-rec-busy{font-size:13px;font-weight:700;color:#2F7308;margin-top:10px}
#root .rd-rec-more{padding:6px 18px}
#root .rd-rec-x+.rd-rec-x{border-top:1px solid #E6EAE3}
#root .rd-rec-x>.rd-row{padding:10px 0;cursor:pointer;min-height:48px}
#root .rd-rec-x .rd-tile{width:48px;height:48px;border-radius:14px;font-size:22px}
#root .rd-rec-xt{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
#root .rd-rec-sub{font-size:12.5px;color:#66706A;line-height:1.35}
#root .rd-rec-chev{color:#66706A;transition:transform .2s;flex:none}#root .rd-rec-chev.open{transform:rotate(90deg)}
#root .rd-rec-x .rd-rec-rail{padding-bottom:14px}
#root .rd-rec-tips{display:grid;gap:10px;padding:0 0 14px;font-size:13.5px;line-height:1.5;color:#0F2418}
#root .rd-rec-empty{text-align:center;padding:24px 18px}
#root .rd-rec-ai{padding:14px 16px;margin-bottom:10px}`);
};
