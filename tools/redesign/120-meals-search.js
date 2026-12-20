// Spec 011 US5: a search box above the Meals filter row. Typing narrows the recipes that fit the user (the same pool
// the plan picks from: diet, allergies and filters already applied) by name or ingredient, across all four meals.
// While there is text, the results replace today's plan; clearing it brings the plan back. Rows open like plan rows.
module.exports = (p) => {
  // search rows get their own sheet key (slot+id), so two matches for one slot never open together
  p.one('key=v==="card"?B+":"+w.id:B||w.id','key=v==="card"||w.__srch?B+":"+w.id:B||w.id');
  p.one('[F,R]=cmState(""),', '[F,R]=cmState(""),[cmQ,setCmQ]=cmState(""),');
  p.one('t==="day"&&ce(React.Fragment,null,Le,We,planEl,cookEl,', String.raw`t==="day"&&ce(React.Fragment,null,Le,
   ce("div",{className:"rd-ms",role:"search"},ce("svg",{width:18,height:18,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.2,strokeLinecap:"round","aria-hidden":"true"},ce("circle",{cx:11,cy:11,r:7}),ce("path",{d:"M20 20l-3.5-3.5"})),
    ce("input",{type:"search",value:cmQ,onChange:e=>setCmQ(e.target.value.slice(0,60)),placeholder:"Search meals or ingredients","aria-label":"Search meals or ingredients",enterKeyHint:"search"}),
    cmQ&&ce("button",{type:"button",className:"rd-ms-x","aria-label":"Clear search",onClick:()=>setCmQ("")},ic(IC.x,16))),
   We,
   cmQ.trim()?(()=>{const s=cmQ.trim().toLowerCase(),seen={},hits=[];NT_SLOTS.forEach(q=>cf(q).forEach(r=>{if(seen[r.id])return;(String(r.n).toLowerCase().includes(s)||(r.ing||[]).some(g=>String(Array.isArray(g)?g[0]:g).toLowerCase().includes(s)))&&(seen[r.id]=1,hits.push({r,q}))}));
     return hits.length?ce("section",{className:"rd-ms-res","aria-label":"Search results"},ce("p",{className:"rd-ms-n",role:"status"},hits.length>40?"40+ meals match":hits.length+(hits.length===1?" meal matches":" meals match")),
       hits.slice(0,40).map(x=>ce("div",{key:x.r.id,className:"rd-dp-row"},ce(we,{r:Object.assign({},x.r,{__srch:1}),share:(cmSplit.find(z=>z[0]===x.q)||[0,.25])[1],slot:x.q,v:"row"}))))
      :ce("div",{className:"rd-card rd-ms-none",role:"status"},ce("b",null,"No meals match “",cmQ.trim(),"”"),ce("p",null,"Try another word, or clear your filters."),ce("button",{type:"button",className:"rd-btn soft",onClick:()=>setCmQ("")},"Clear search"))})()
   :ce(React.Fragment,null,planEl,cookEl),`);
  p.css(`#root .rd-ms{display:flex;align-items:center;gap:8px;margin:0 0 10px;padding:0 6px 0 14px;min-height:48px;border-radius:14px;border:1.5px solid var(--line,#dfe6dc);background:#fff;color:var(--mut,#5b6b60)}
#root .rd-ms:focus-within{border-color:#5DBC01}
#root .rd-ms input{flex:1;min-width:0;border:0;outline:0;background:none;font:500 15px 'Plus Jakarta Sans',system-ui,sans-serif;color:#0E351D;padding:12px 0}
#root .rd-ms input::-webkit-search-cancel-button{display:none}
#root .rd-ms-x{display:grid;place-items:center;width:40px;height:40px;border:0;border-radius:999px;background:none;color:var(--mut,#5b6b60)}
#root .rd-ms-n{margin:14px 4px 8px;font-size:13px;font-weight:600;color:var(--mut,#5b6b60)}
#root .rd-ms-none{margin-top:12px;text-align:center}#root .rd-ms-none p{color:var(--mut,#5b6b60);margin:6px 0 12px}`);
};
