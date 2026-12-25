// No unrealistic numbers: every number box stops at a sensible most (a digit that would go past it isn't taken).
// Age, height, weight, body measurements, water and servings already had their own limits.
module.exports = (p) => {
  p.one('function ntPhotoDate(raw,today){', String.raw`/* what was typed, as digits (one decimal point if dec), never above max */
function ntCap(v,max,dec){var s=String(v==null?'':v).replace(/,/g,'.').replace(dec?/[^0-9.]/g:/[^0-9].*$/g,'').replace(/^([^.]*\.\d{0,2}).*$/,'$1');while(s&&Number(s)>max)s=s.slice(0,-1);return s}
/* per serving or per food */
var NT_CAP={kcal:5000,k:5000,p:500,c:800,f:500,fib:200,sug:500,salt:100},NT_CAP_GOAL={calories:6000,protein:400,carbs:900,fat:400,fiber:100},NT_CAP_AT={reps:500,kg:500,weight:500,rounds:30,sets:20,seconds:3600};
function ntPhotoDate(raw,today){`);

  // workouts
  p.one('const h=Number(t)||0,u={width:34,height:34,', 'const h=Number(t)||0,mx=NT_CAP_AT[i]||900,u={width:34,height:34,');
  p.one('onChange:v=>{const y=v.target.value.replace(/[^0-9.]/g,"");n(y===""?"":Number(y))}', 'onChange:v=>{const y=ntCap(v.target.value,mx,!0);n(y===""?"":Number(y))}');
  p.one('onClick:()=>n(Math.round((h+(o||1))*100)/100)', 'onClick:()=>n(Math.min(mx,Math.round((h+(o||1))*100)/100))');
  p.one('setMins(e.target.value.replace(/\\D/g,"").slice(0,3))', 'setMins(ntCap(e.target.value,600))');
  p.one('setKc(e.target.value.replace(/\\D/g,"").slice(0,4))', 'setKc(ntCap(e.target.value,5000))');
  p.one('onChange:c=>u(c.target.value.replace(/\\D/g,"").slice(0,3))', 'onChange:c=>u(ntCap(c.target.value,600))');
  p.one('{secs:x.target.value.replace(/\\D/g,"")}', '{secs:ntCap(x.target.value,3600)}');
  p.one('{reps:x.target.value.replace(/\\D/g,"")}', '{reps:ntCap(x.target.value,500)}');
  p.one('{kg:x.target.value.replace(/[^0-9.]/g,"")}', '{kg:ntCap(x.target.value,500,!0)}');
  // the Train screen is its own page inside a string: limit when the box is left, and show the number it kept
  p.one("r[key] = Math.max(0, Number(val) || 0); delete r['no_' + key] } };", "r[key] = Math.min(key === 'reps' && active[ex].metric === 'time' ? 3600 : 500, Math.max(0, Number(val) || 0)); delete r['no_' + key]; if (r[key] !== Number(val) && window.event && window.event.target) window.event.target.value = r[key] } };");
  p.one("builder[i][k]=k==='tempo'?v:Math.max(0,Number(v)||0);", "builder[i][k]=k==='tempo'?String(v).slice(0,12):Math.min(k==='rest'?900:k==='reps'&&builder[i].metric==='time'?3600:500,Math.max(0,Number(v)||0));");
  p.one("builder[i][k]=Math.min(12,Math.max(1,builder[i][k]))}", "builder[i][k]=Math.min(12,Math.max(1,builder[i][k]));if(k!=='tempo'&&window.event&&window.event.target)window.event.target.value=builder[i][k]}");

  // steps
  p.one("if(!v||!isFinite(n)||n<0)return;", "if(!v||!isFinite(n)||n<0)return;if(n>6e4){window.ntToast&&window.ntToast('That’s too many steps for one day. Please check the number.');return}");
  p.one('value:d,onChange:j=>h(j.target.value),placeholder:"Add steps"', 'value:d,onChange:j=>h(ntCap(j.target.value,6e4)),placeholder:"Add steps"');
  p.one('stepsGoal:Math.max(1e3,+r.target.value||8e3)', 'stepsGoal:Math.max(1e3,Math.min(5e4,+r.target.value||8e3))');

  // food, goals, fasting, cycle, age
  p.one('o[x[0]]=e.target.value;setMac(o)', 'o[x[0]]=ntCap(e.target.value,NT_CAP[x[0]],!0);setMac(o)');
  p.one('[q]:x.target.value.replace(/[^0-9]/g,"")', '[q]:ntCap(x.target.value,NT_CAP[q])');
  p.one('[fk]:ev.target.value.replace(/[^0-9.]/g,"")', '[fk]:ntCap(ev.target.value,NT_CAP[fk],!0)');
  p.one('kcal:Math.max(0,Math.round(Number(k)||0)),p:Math.max(0,Math.round((Number(pr)||0)*10)/10)', 'kcal:Math.min(5000,Math.max(0,Math.round(Number(k)||0))),p:Math.min(500,Math.max(0,Math.round((Number(pr)||0)*10)/10))');
  p.one('setG({...g,[k]:e.target.value})', 'setG({...g,[k]:ntCap(e.target.value,NT_CAP_GOAL[k])})');
  p.one("setAgo(e.target.value.replace(/[^0-9.]/g,''))", "setAgo(ntCap(e.target.value,72,!0))");
  p.one('cycleLen:y.target.value', 'cycleLen:ntCap(y.target.value,40)');
  p.one('const n=Number(t.cycleLen)||28,', 'const n=Math.max(21,Math.min(40,Number(t.cycleLen)||28)),');
  p.one('value:W.age,onChange:me("age")', 'value:W.age,onChange:ae=>M({...W,age:ntCap(ae.target.value,100)})');
  // a check-in far from the last one is nearly always the wrong unit or a slip: ask first
  p.one('if(wb){W(wb);return;}J(true)', 'if(wb){W(wb);return;}const lw=Number(((b||[])[(b||[]).length-1]||{}).weight);if(lw&&Math.abs(Number(t)-lw)/lw>.15&&!await ntAsk("You entered "+ntW(t,wu)+", but your last weigh-in was "+ntW(lw,wu)+". Is that right?"))return;J(true)');
};
