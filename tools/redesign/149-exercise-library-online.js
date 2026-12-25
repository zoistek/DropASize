// 1) Exercises can be changed online (Supabase exercise_library, loaded by gate.js loadExLib): new pictures, wording, new or hidden
//    exercises, matched by name, no app build. 2) Names that borrowed another exercise's picture now show their own movement.
// 3) Equipment and muscle labels that did not match the exercise.
const FIX = { // name -> picture of the exercise it should show (all already in the app)
  'band-row': ['band-seated-row-before', 'band-seated-row-after'],
  'band-glute-kickback': ['banded-kickback-before', 'banded-kickback-after'],
  'cable-crunch': ['kneeling-cable-crunch-before', 'kneeling-cable-crunch-after'],
  'squat-jumps-or-fast-squats': ['jump-squat-before', 'jump-squat-after'],
  'plank-shoulder-taps': ['plank-shoulder-tap-before', 'plank-shoulder-tap-after'],
  'walking-lunges': ['walking-lunge-bodyweight-before', 'walking-lunge-bodyweight-after'],
  'reverse-lunge': ['forward-lunge-before', 'forward-lunge-after'],
  'walking-lunge': ['reverse-lunge-before', 'reverse-lunge-after'], // both hold dumbbells; same bottom position
  'reverse-lunge-dumbbell': ['reverse-lunge-before', 'reverse-lunge-after'],
  'seated-cable-row': ['single-arm-cable-row-before', 'single-arm-cable-row-after'],
  'band-chest-opener': ['band-pull-aparts-before', 'band-pull-aparts-after'],
  'squat-to-overhead-reach': ['squat-to-overhead-reach-before', 'overhead-triceps-stretch-before'],
  'standing-calf-stretch': ['calf-stretch-before'],
};
const LIB = `/*ntExLib{*/
function ntExKey(n){return String(n||"").replace(/ · (left|right)$/,"").replace(/\\s*\\((left|right|each side)\\)\\s*$/i,"").trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function ntExRows(){var L=window.ntExLib;if(!Array.isArray(L)){try{L=JSON.parse(localStorage.getItem("ntexlib")||"[]")}catch(e){L=[]}if(!Array.isArray(L))L=[];window.ntExLib=L}return L}
function ntExRow(n){var k=ntExKey(n);return k&&ntExRows().find(function(r){return ntExKey(r.name)===k})||null}
/* offline or picture gone: fall back to the picture packed inside the app */
function ntExErr(img){var u=img&&img.tagName==="IMG"&&img.getAttribute("src");if(!u||u.indexOf("https://")!==0)return;var r=ntExRows().find(function(x){return x.before_url===u||x.after_url===u});if(!r)return;var a=NT_ART[ntExKey(r.name)],f=a&&(r.before_url===u?a[0]:a[1]||a[0]);if(f)img.setAttribute("src",NtTraining.imageUrl(window.NT_SITE+"exercises/"+f+".webp"));else img.style.visibility="hidden"}
if(typeof document!=="undefined")document.addEventListener("error",function(e){ntExErr(e.target)},true);
/*}ntExLib*/
`;
module.exports = (p) => {
  const esc = (s) => JSON.stringify(s).slice(1, -1).replace(/<\//g, '<\\/'); // lands inside the NT_T4_HTML string
  const m = /var NT_ART=(\{.*?\});\n/.exec(p.html); if (!m) throw new Error('NT_ART missing');
  const art = JSON.parse(m[1]);
  for (const k in FIX) { if (!art[k]) throw new Error('no such exercise: ' + k); art[k] = FIX[k]; }
  p.span('var NT_ART={', '};\n', 'var NT_ART=' + JSON.stringify(art) + ';\n');

  p.one('function ntArt(name){', LIB + 'function ntArt(name){');
  p.one('return[custom.images.before,custom.images.after];return NT_ART[', 'return[custom.images.before,custom.images.after];var xr=ntExRow(name);if(xr&&xr.before_url)return[xr.before_url,xr.after_url||xr.before_url];return NT_ART[');

  // labels
  p.one('muscle:M[ntMuscle(i.n,i.pat)]||ntMuscle(i.n,i.pat),equipment:Q[q]||q}', 'muscle:XM[ntExKey(i.n)]||M[ntMuscle(i.n,i.pat)]||ntMuscle(i.n,i.pat),equipment:XE[ntExKey(i.n)]||Q[q]||q}');
  p.one('function ntT4Items(w){var x=xt(w),out=[],', 'function ntT4Items(w){var x=xt(w),out=[],XE={"bicep-curl":"Dumbbell","chest-press":"Dumbbell","overhead-press":"Dumbbell","single-arm-row":"Dumbbell","triceps-rope-pushdown":"Cable","rower":"Machine","halo":"Kettlebell"},XM={"triceps-rope-pushdown":"Triceps","knees-to-chest-hug":"Mobility","lying-spinal-twist":"Mobility","spine-twist-lying-down":"Mobility","swimming-lying-face-down":"Back"},');

  // Train screen
  p.one(esc('      if (nid === 5061) nid = 5063;\n      e = { id: nid++,'), esc('      e = { id: id,'));
  p.one('window.ntTrainHost={\n', 'window.ntTrainHost={\n exLib:function(){return ntExRows()},exKey:ntExKey,exErr:ntExErr,\n');
  p.one(esc('  var byName = {}; exercises.forEach(function (e) { byName[low(e.name)] = e });'), esc(`  // online changes: new exercises join the library, hidden ones are swapped inside workouts
  var XR = {}, xk = H.exKey || low;
  try { (H.exLib ? H.exLib() : []).forEach(function (r) { XR[xk(r.name)] = r }) } catch (e) { }
  if (H.exErr) document.addEventListener('error', function (e) { H.exErr(e.target) }, true);
  var xf = function (e, lib) {
    var r = XR[xk(e.name)]; if (!r || r.hidden) return e;
    ['muscle', 'equipment', 'cue', 'tempo', 'metric'].concat(lib ? ['sets', 'reps', 'rest'] : []).forEach(function (k) { if (r[k] != null) e[k] = r[k] });
    return e;
  };
  var base = {}; exercises.forEach(function (e) { base[low(e.name)] = 1 }); // names packed in the app: their numbers never move
  Object.keys(XR).forEach(function (k) {
    var r = XR[k]; if (r.hidden || !r.before_url || exercises.some(function (e) { return xk(e.name) === k })) return;
    exercises.push({ id: r.id, name: r.name, muscle: r.muscle || 'Full body', equipment: r.equipment || 'Bodyweight', icon: r.metric === 'time' ? '◷' : '◈', kg: 0, reps: r.reps || 10, sets: r.sets || 3, rest: r.rest == null ? 60 : r.rest, tempo: r.tempo || '2–1–2', cue: r.cue || '', metric: r.metric || 'strength', img: [r.before_url, r.after_url || r.before_url] });
  });
  exercises.forEach(function (e) { xf(e, true) });
  var byName = {}; exercises.forEach(function (e) { byName[low(e.name)] = e });`));
  p.one(esc('    var e = byName[low(x.name)] || byName[low(x.n)];'), esc(`    var id = 20000 + exercises.length;
    if (!base[low(x.name)] && !base[low(x.n)]) { base[low(x.name)] = 1; if (nid === 5061) nid = 5063; id = nid++ }
    var xh = XR[xk(x.name)];
    if (xh && xh.hidden && xh.replace_with) x = Object.assign({}, x, { name: xh.replace_with, n: xh.replace_with, cue: '', img: null });
    var e = byName[low(x.name)] || byName[low(x.n)];`));
  p.one(esc('  routines.forEach(function (r) { if (!r.items) return; r.items = r.items.map(function (x) {'), esc(`  exercises.forEach(function (e) {
    var r = XR[xk(e.name)], h = HID.indexOf(e.id); if (!r) return;
    if (r.hidden) { if (h < 0) HID.push(e.id); if (r.replace_with) SW[e.name] = [r.replace_with] } else if (h >= 0 && r.before_url && r.after_url) HID.splice(h, 1);
  });
  // workouts people saved keep a copy of each exercise: give them today's picture
  savedRoutines.forEach(function (r) { (r.items || []).forEach(function (x) { var e = byName[low(x.name)]; if (e && e.img) x.img = e.img }) });
  routines.forEach(function (r) {
    if (r.items) r.items.forEach(function (x) { xf(x) });
    else if (r.ids) r.ids = r.ids.map(function (id) { var e = exercises.find(function (y) { return y.id === id }), w = e && XR[xk(e.name)], n = w && w.hidden && w.replace_with && byName[low(w.replace_with)]; return n ? n.id : id });
  });
`) + esc('  routines.forEach(function (r) { if (!r.items) return; r.items = r.items.map(function (x) {'));
};
