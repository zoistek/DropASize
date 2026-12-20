// 116: "Change" one AI meal (Takeaway/Shop picks, Whole day, My day, Week ideas) -> AI suggests another, same slot, diet + calories left.
module.exports = (p) => {
  p.one('async function ntBuildAi(', String.raw`function NtAiSwap({item,slot,diet,place,others,onNew}){
  const h=React.createElement,[busy,setBusy]=React.useState(!1),[err,setErr]=React.useState(!1);
  async function go(ev){ev.stopPropagation();ev.preventDefault();if(busy)return;setBusy(!0);setErr(!1);
    try{const k=Number(String(item.kcal).replace(/[^\d.]/g,""))||0,left=ntKcalLeft(),cap=left!=null?Math.max(0,Math.min(k+100,left)):k+100;if(left!=null&&cap<50)throw 0;
      const r=await Re("[DropASize:shop]\nYou are a nutrition coach in "+Ye+". Suggest ONE different "+(slot||"meal")+(place?" from "+place:"")+" to replace \""+item.name+"\". Do not suggest any of: "+(others||[]).join("; ")+". Aim for about "+k+" kcal"+(cap?" and never more than "+cap+" kcal":"")+"."+Ee(diet)+"\nRespond ONLY with valid JSON, no markdown, one object with the same keys and value types as: "+JSON.stringify(item));
      let n=r&&(r.name?r:Array.isArray(r)?r[0]:Object.values(r).find(v=>v&&v.name));
      if(!n||!n.name||(others||[]).includes(n.name)||!(+String(n.kcal).replace(/[^\d.]/g,"")>0)||+String(n.kcal).replace(/[^\d.]/g,"")>(left!=null?cap:cap+30)||!ntDietOk({n:n.name,ing:[].concat(n.buy||[])},String(diet||"")+" "+ntAllergyNow()))throw 0;
      onNew({...item,...n,kcal:Math.round(+String(n.kcal).replace(/[^\d.]/g,"")),slot:item.slot,meal:item.meal,id:item.id});
    }catch(e){setErr(!0)}setBusy(!1)}
  return h("button",{type:"button",className:"rd-ai-swap",onClick:go,disabled:busy,"aria-label":"Change "+item.name},busy?"Finding…":err?"Try again":"⇄ Change")}
async function ntBuildAi(`);
  // whole day (G): swap one meal, fix totals, keep it saved for today
  p.one('React.createElement("div",{style:{fontSize:12.5,color:e.mut}},D.why))),G.fit&&',
    String.raw`React.createElement("div",{style:{fontSize:12.5,color:e.mut}},D.why),React.createElement(NtAiSwap,{item:D,slot:D.slot,diet:r,place:o,others:G.meals.map(m=>m.name),onNew:x=>E(cur=>{if(!cur||!cur.meals||cur.meals[Q]!==D)return cur;const ms=cur.meals.map((m,i)=>i===Q?x:m),tk=ms.reduce((a,m)=>a+(Number(m.kcal)||0),0),g={...cur,meals:ms,total_kcal:tk,total_p:ms.reduce((a,m)=>a+(Number(m.p)||0),0),fit:"New total after your change: "+tk+" kcal."};te("ready-day",JSON.stringify({date:ntDay(),store:o,plan:g}));return g})}))),G.fit&&`);
  // my day (Z)
  p.one('"\\u2022 ",me))))),Z.fit',
    String.raw`"• ",me))),React.createElement(NtAiSwap,{item:D,slot:D.meal,diet:r,place:o,others:Z.plan.map(m=>m.name),onNew:x=>V(cur=>{if(!cur||!cur.plan||cur.plan[Q]!==D)return cur;const pl=cur.plan.map((m,i)=>i===Q?x:m);return{...cur,plan:pl,fit:"New total after your change: "+pl.reduce((a,m)=>a+(Number(m.kcal)||0),0)+" kcal."}})}))),Z.fit`);
  // picks / takeaway (u): row is a <button>, so wrap it and put Change beside it
  p.one('(u.picks||[]).map((D,Q)=>React.createElement("button",{key:Q,type:"button",className:"rd-row rd-fs-tap",',
    '(u.picks||[]).map((D,Q)=>React.createElement("div",{key:Q,className:"rd-ai-w"},React.createElement("button",{type:"button",className:"rd-row rd-fs-tap",');
  p.one('," protein"))))),\n(u.avoid',
    String.raw`," protein"))),React.createElement(NtAiSwap,{item:D,slot:t==="takeaway"?"takeaway dish":"pick",diet:r,place:t==="takeaway"?d:o,others:(u.picks||[]).map(m=>m.name),onNew:x=>v(cur=>cur&&cur.picks&&cur.picks[Q]===D?{...cur,picks:cur.picks.map((m,i)=>i===Q?x:m)}:cur)})))),
(u.avoid`);
  // week dinner ideas (S): same wrapper
  p.one('S.map(D=>{const Q=$.includes(D.id);return React.createElement("button",{key:D.id,',
    'S.map(D=>{const Q=$.includes(D.id);return React.createElement("div",{key:D.id,className:"rd-ai-w rd-ai-wk"},React.createElement("button",{');
  p.one('D.desc))}),React.createElement(de,{onClick:Ce',
    'D.desc)),React.createElement(NtAiSwap,{item:D,slot:"dinner",diet:r,place:o,others:S.map(m=>m.name),onNew:x=>B(cur=>Array.isArray(cur)?cur.map(m=>m===D?x:m):cur)}))}),React.createElement(de,{onClick:Ce');
  p.one('realistic UK home cooking', 'realistic ${Ye} home cooking');
  p.css(`.rd-ai-swap{display:inline-flex;align-items:center;gap:4px;margin-top:8px;padding:6px 12px;min-height:32px;border-radius:999px;border:1.5px solid #D8E3D2;background:#fff;color:#0E351D;font:600 12.5px 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer}
.rd-ai-swap:disabled{opacity:.6}
.rd-ai-w{position:relative;border-bottom:1px solid #EDF1EA;padding-bottom:8px}.rd-ai-w:last-child{border-bottom:0}
.rd-ai-w>.rd-ai-swap{margin:0 0 0 44px}
.rd-ai-wk{border:0;margin-bottom:8px}.rd-ai-wk>button:first-child{margin-bottom:4px!important}.rd-ai-wk>.rd-ai-swap{margin:0 0 4px 14px}`);
};
