// 102-review-fixes: CodeRabbit review of PR #2 (1.0.23).
module.exports = (p) => {
  // First diet check loads the stored allergies before building the restriction text (it used to see them only from the 2nd call on).
  p.one('/*ntDiet{*/function ntDietOk(r,t){', '/*ntDiet{*/function ntAllergyNow(){window.__ntAllergy===void 0&&ntDietOk(null,"x");return window.__ntAllergy||""}function ntDietOk(r,t){');
  p.one('if(!ntDietOk(t,(n||"")+" "+(window.__ntAllergy||"")))', 'if(!ntDietOk(t,(n||"")+" "+ntAllergyNow()))');
  p.one('if(window.ntDietOk&&!window.ntDietOk(t,(n||"")+" "+(window.__ntAllergy||"")))', 'if(window.ntDietOk&&!window.ntDietOk(t,(n||"")+" "+ntAllergyNow()))');
  // Saved AI recipes obey the member's diet and allergies too (Made for you, Saved, detail badge); ingredient-based ntDietOk from 92.
  const AIFIT = '(window.ntDietOk?ntDietOk(k,(O||"")+" "+ntAllergyNow()):!0)';
  p.one('const k=l,U=k.ai||Kt(k,O),', `const k=l,U=k.ai?${AIFIT}:Kt(k,O),`);
  p.one('grp=[];aiL.forEach(k=>{', `grp=[],aiOk=aiL.filter(k=>${AIFIT});aiOk.forEach(k=>{`);
  p.one('return React.createElement("div",null,Oe,aiL.length===0?React.createElement("div",{className:"rd-card rd-rec-empty"},React.createElement("div",{style:{fontSize:15,fontWeight:700}},"Nothing made for you yet"),React.createElement("div",{style:{fontSize:13,color:e.mut,margin:"4px 0 0",lineHeight:1.45}},"Every recipe',
    'return React.createElement("div",null,Oe,aiOk.length===0?React.createElement("div",{className:"rd-card rd-rec-empty"},React.createElement("div",{style:{fontSize:15,fontWeight:700}},aiL.length?"None of your AI recipes fit your diet or allergies":"Nothing made for you yet"),React.createElement("div",{style:{fontSize:13,color:e.mut,margin:"4px 0 0",lineHeight:1.45}},aiL.length?"We hide recipes that clash with your diet or allergies. Make a new one from your fridge or a makeover.":"Every recipe');
  p.one('.map(k=>G.find(U=>U.id===k)||aiL.find(U=>U.id===k)).filter(Boolean);', `.map(k=>G.find(U=>U.id===k)||aiL.find(U=>U.id===k)).filter(k=>k&&(k.ai?${AIFIT}:Kt(k,O)));`);

  // Water prompt saves to the day that was on screen when it opened (same as addSteps), not the day showing when it closes.
  p.one('async function setWater(v,add){var t=ntView(),', 'async function setWater(v,add,t0){var t=t0||ntView(),');
  p.one("async function askWater(){var q=", "async function askWater(){var vd0=vd,q=");
  p.one("if(isFinite(n))setWater(n)}", "if(isFinite(n))setWater(n,!1,vd0)}");

  // A saved 0 g protein / fibre target stays 0 (was replaced by the default on reopen or first save).
  p.one('protein:f.protein||100,', 'protein:f.protein==null?100:f.protein,');
  p.one('fiber:d.fiber||30})', 'fiber:d.fiber==null?30:d.fiber})');
  p.one('fiber:num(g.fiber)||30', 'fiber:num(g.fiber)==null?30:num(g.fiber)');
  p.one('["Fibre",he,o&&o.fiber||30,"fb"]', '["Fibre",he,o&&o.fiber!=null?o.fiber:30,"fb"]');
  p.one('fiberTarget:o&&o.fiber||30,', 'fiberTarget:o&&o.fiber!=null?o.fiber:30,');
  p.all('p.fiberTarget||30', '(p.fiberTarget!=null?p.fiberTarget:30)', 2);

  // Training setup: day icons come from Mt, the schedule the saved plan uses (4- and 6-day plans used to disagree).
  p.one('k=[...a.days].sort((q1,q2)=>q1-q2).indexOf(x),ty=_t[a.daysN][k];', 'k=[...a.days].sort((q1,q2)=>q1-q2).indexOf(x),ty=a.days.length===a.daysN?Mt({daysN:a.daysN,days:a.days})[x]:_t[a.daysN][k];');
};
