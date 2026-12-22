// Runs inside the client's Train design (iframe). Connects it to the app through parent.ntTrainHost:
// real exercise photos, our workout library, today's Formula session, workout logging, avatar.
// Opened on its own (no host) the design is left exactly as delivered.
(function () {
  var H = null; try { H = parent && parent !== window && parent.ntTrainHost } catch (e) { }
  if (!H) return;
  window.H_ = H;
  var st = document.createElement('style');
  st.textContent = '.aside,#screenmenu,.nav{display:none!important}html,body{background:#f6f7f1!important}.shell{display:block!important;padding:0!important;min-height:0!important}' +
    '.phone,.phone.hybrid{height:100vh!important;height:100dvh!important;width:100%!important;max-width:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important}' +
    '.top .avatar{cursor:pointer;border:0;font:inherit}' +
    '.exicon.photo{padding:0;overflow:hidden;background:#fff}.exicon.photo img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.player.photo{padding:0;overflow:hidden;background:#fff;min-height:0;aspect-ratio:4/3;display:block}.player.photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}' +
    '.player.photo img.b{animation:t4flip 2.4s steps(1) infinite}@keyframes t4flip{0%{opacity:0}50%{opacity:1}}' +
    '.player.photo .cap{position:absolute;left:10px;bottom:9px;background:#ffffffd9;color:#305e46;font-weight:700;font-size:11px;border-radius:99px;padding:4px 9px}' +
    // the hero grows to fit the extra buttons (Workout library, Log a workout I did) instead of hiding them
    '.studiohero{height:auto!important;min-height:220px;gap:10px}.studiohero .secondary{color:#fff;background:#ffffff1f;border-color:#ffffffb3}';
  document.head.appendChild(st);

  var low = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() };
  // exercise photos for the design's own library
  try { var ims = H.img(exercises.map(function (e) { return e.name })); exercises.forEach(function (e, i) { if (ims[i]) e.img = ims[i] }) } catch (e) { }

  // our exercises/workouts as design exercises (matched by name, else added to the library)
  var byName = {}; exercises.forEach(function (e) { byName[low(e.name)] = e });
  var nid = 5000;
  function asEx(x) {
    var e = byName[low(x.name)] || byName[low(x.n)];
    if (!e) {
      e = { id: nid++, name: x.name, muscle: x.muscle || 'Full body', equipment: x.equipment || 'Bodyweight', icon: x.metric === 'time' ? '◷' : '◈', kg: 0, reps: x.reps, sets: x.sets, rest: x.rest, tempo: x.tempo || '2–1–2', cue: x.cue || '', metric: x.metric, img: x.img, n: x.n };
      exercises.push(e); byName[low(x.name)] = e;
    }
    if (!e.img && x.img) e.img = x.img;
    if (!e.n) e.n = x.n;
    return Object.assign({}, e, { sets: x.sets || e.sets, reps: x.reps || e.reps, kg: x.kg > 0 ? x.kg : e.kg, rest: x.rest != null ? x.rest : e.rest, tempo: x.tempo || e.tempo, cue: x.cue || e.cue, metric: x.metric || e.metric || 'strength' });
  }
  try { (H.workouts() || []).forEach(function (w) { w.items = w.items.map(asEx); routines.push(w) }) } catch (e) { }
  exercises.sort(function (a, b) { return a.name.localeCompare(b.name) });

  // photos in exercise rows, details and the live logger
  var photo = function (e, cls) { return e && e.img ? '<div class="' + cls + ' photo"><img src="' + esc(e.img[0]) + '" alt="" loading="lazy">' + (e.img[1] && e.img[1] !== e.img[0] ? '<img class="b" src="' + esc(e.img[1]) + '" alt="" loading="lazy">' : '') : null };
  var r0 = rowExercise;
  rowExercise = function (e, action, sub) { var h = r0(e, action, sub); return e.img ? h.replace('<div class="exicon">' + e.icon + '</div>', '<div class="exicon photo"><img src="' + esc(e.img[0]) + '" alt="" loading="lazy"></div>') : h };
  var withPlayer = function (h, e) {
    if (!e || !e.img) return h;
    return h.replace(/<div class="player"><div><div class="body">[\s\S]*?<\/small><\/div><\/div>/, photo(e, 'player') + '<span class="cap">' + (e.metric === 'time' ? 'Keep a steady pace' : 'Start · finish position') + '</span></div>');
  };
  var d0 = details; details = function () { return withPlayer(d0(), eBy(detail)).replace('Example previous session', 'Suggested starting point').replace('Example activity duration', 'Suggested duration') };
  var l0 = live; live = function () { var h = l0(); return active.length ? withPlayer(h, getActive()) : h };

  // hero: today's Formula session from the app
  var T = function () { try { return H.today() || {} } catch (e) { return {} } };
  var t0 = train;
  train = function () {
    var t = T(), h = t0(), tag = 'YOUR FORMULA', title, meta;
    if (!t.plan) { title = 'Build your plan'; meta = '5 quick questions · about 1 minute' }
    else {
      tag = 'YOUR FORMULA · WEEK ' + t.week + '/' + t.weeks;
      if (!t.w) { title = 'Rest &amp; recover'; meta = 'Muscles grow on rest days. Still hit your steps.' }
      else { title = esc(t.w.name); meta = t.w.time + ' min · ' + t.w.items.length + ' exercises' + (t.where ? ' · ' + esc(t.where) : '') + (t.done ? ' · ✓ done today' : '') }
    }
    h = h.replace(/YOUR FORMULA · WEEK \d+\/\d+/, tag).replace('<p>35 min · 4 exercises · Gym</p>', '<p>' + meta + '</p>');
    if (!active.length) h = h.replace('Full body<br>strength', title);
    return h;
  };
  var c0 = cta;
  cta = function () {
    var h = c0(); if (active.length) return h;
    var t = T(), act = 'startFormula()', lbl = t.done ? 'Do it again' : 'Start workout';
    if (!t.plan) { act = 'H_.setup()'; lbl = 'Set up my plan' } else if (!t.w) { act = "changeFocus('All')"; lbl = 'Choose a workout' }
    return h.replace('start(routines[0])', act).replace('Start workout', lbl) + '<button class="secondary" style="margin-top:10px" onclick="changeFocus(\'All\')">Workout library</button>' + (H.manual ?'<button class="secondary" style="margin-top:10px" onclick="H_.manual()">＋ Log a workout I did</button>' : '');
  };
  // Workout library: with no filter or search, list every workout under its category (focus) heading
  var rh0 = resultHTML;
  resultHTML = function () {
    if (focusFilter !== 'All' || category !== 'All' || levelFilter !== 'All' || searchWorkouts.trim()) return rh0();
    var arr = workoutMatches(), groups = {}, order = [];
    arr.forEach(function (r) { var k = r.ci !== undefined ? 'My workouts' : (r.focus || 'Other'); if (!groups[k]) { groups[k] = []; order.push(k) } groups[k].push(r) });
    order.sort(function (a, b) { return a === 'My workouts' ? -1 : b === 'My workouts' ? 1 : a.localeCompare(b) });
    var card = function (r) { return '<button class="card routinecard" onclick="previewRoutine(' + (r.ci !== undefined ? r.ci : r.ri) + ',' + (r.ci !== undefined) + ')"><div class="cover ' + String(r.type || '').toLowerCase().replace(' ', '-') + '"></div><div class="rcinfo"><div class="split-tags"><span class="tag category">' + esc(r.type || 'Custom') + '</span><span class="tag level">' + esc(!r.level || r.level === 'All' ? 'Custom' : r.level) + '</span></div><h3>' + esc(r.name) + '</h3><div class="small muted">' + esc(r.time) + ' min · ' + (r.items || r.ids).length + ' exercises' + (r.focus === 'LISS' ? ' · steady-state' : '') + '</div></div></button>' };
    return '<div class="filter-result"><h3>' + arr.length + ' workouts</h3></div>' + order.map(function (k) { return '<h2 style="margin:18px 0 9px;font-size:18px">' + esc(k) + ' <span class="small muted">' + groups[k].length + '</span></h2><div class="stack" style="gap:9px">' + groups[k].sort(function (a, b) { return a.name.localeCompare(b.name) }).map(card).join('') + '</div>' }).join('');
  };
  window.startFormula = function () { var t = T(); if (!t.w) return; if (t.w.startsOn) { (parent.ntAlert || alert)('Your coach\u2019s plan starts on ' + t.w.startsOn + '.'); return } var r = Object.assign({}, t.w, { items: t.w.items.map(asEx), formula: true, focus: t.w.liss30 ? 'LISS' : t.w.focus }); start(r) };
  formulaModal = function () { H.legacy('coach') };

  // remember what is running, then log finished workouts into the app
  var cur = {}, s0 = start;
  start = function (r, nav) {
    var a = arguments, go = function () { cur = { formula: !!(r && r.formula), id: r && r.id, liss: !!(r && (r.liss30 || r.focus === 'LISS')) }; effort = {}; return s0.apply(window, a) };
    var busy = page !== 'complete' && active.some(function (e) { return e.rows.some(function (x) { return x.done || x.edited }) });
    // workouts open the live session (type reps/kg, tick sets, Save); photos show in rows and on open
    if (!busy) return go();
    Promise.resolve(parent.ntConfirm ? parent.ntConfirm('Start a new workout? Your unfinished one will be discarded.') : confirm('Start a new workout? Your unfinished one will be discarded.')).then(function (ok) { if (ok) go(); else if (page !== 'live') { page = 'live'; render() } });
  };
  // a cleared field is stored as empty, and a set needs its reps before it can be ticked
  setValue = function (ex, n, key, val) { var r = active[ex] && active[ex].rows[n]; if (!r) return; r.edited = true; if (val === '') { r[key] = 0; r['no_' + key] = 1 } else { r[key] = Math.max(0, Number(val) || 0); delete r['no_' + key] } };
  var g0 = toggleSet;
  toggleSet = function (ex, n) { var r = active[ex] && active[ex].rows[n]; if (r && !r.done && r.no_reps) { showToast(active[ex].metric === 'time' ? 'Add the seconds first' : 'Add your reps first'); return } return g0(ex, n) };
  window.logBlock = function (i) { var n = active[i].rows.findIndex(function (r) { return !r.done }); if (n < 0) { showToast('All activity blocks logged'); return } toggleSet(i, n) };
  var w0 = saveWorkout;
  saveWorkout = function () {
    var met = {}; active.forEach(function (e) { met[e.id] = e.metric });
    w0.apply(this, arguments);
    try {
      if (summary && summary.exerciseLog) {
        summary.volume = summary.exerciseLog.reduce(function (a, x) { return met[x.id] === 'time' ? a : a + x.rows.reduce(function (b, r) { return b + r.kg * r.reps }, 0) }, 0);
        if (history[0] && history[0].timestamp === summary.timestamp) history[0].volume = summary.volume;
        persist(); render();
      }
    } catch (e) { }
    try {
      var s = summary; if (!s || s.demo) return;
      var sets = []; (s.exerciseLog || []).forEach(function (x) {
        var e = eBy(x.id) || {}, n = e.n || x.name, m = met[x.id] || e.metric;
        x.rows.forEach(function (r) { sets.push(m === 'time' ? { n: n, secs: r.reps } : { n: n, kg: r.kg, reps: r.reps }) });
      });
      // length = wall-clock time, or the timed blocks if they add up to more (e.g. a 30-min walk logged early)
      var timed = sets.reduce(function (a, x) { return a + (x.secs || 0) }, 0);
      sendLog({ formula: cur.formula, id: cur.id, name: s.name, sets: sets, secs: Math.max(60, (s.duration || 1) * 60, timed), liss: cur.liss, focus: cur.liss ? 'walk' : void 0 });
    } catch (e) { }
  };
  // a finished workout is kept until the app confirms it was saved; retried on the next open
  var PEND = 'dasT4Pending';
  function sendLog(p) {
    try { localStorage.setItem(PEND, JSON.stringify(p)) } catch (e) { }
    Promise.resolve(H.log(p)).then(function (ok) {
      if (ok) { try { localStorage.removeItem(PEND) } catch (e) { } }
      else showToast("Couldn't save this workout to your diary yet. We'll try again next time you open Train.");
    }, function () { showToast("Couldn't save this workout to your diary yet. We'll try again next time you open Train.") });
  }
  try { var pend = JSON.parse(localStorage.getItem(PEND) || 'null'); if (pend) setTimeout(function () { sendLog(pend) }, 1500) } catch (e) { }

  // avatar opens the app profile; repaint when the app's plan arrives
  // a workout in progress survives leaving the Train tab (the iframe reloads): kept for 12 hours
  var RUN = 'dasT4Run';
  try {
    var sv = JSON.parse(localStorage.getItem(RUN) || 'null');
    if (sv && sv.active && sv.active.length && Date.now() - sv.at < 432e5) { active = sv.active; idx = sv.idx || 0; activeName = sv.activeName; structure = sv.structure || structure; runningSince = sv.runningSince || Date.now(); notes = sv.notes || {}; effort = sv.effort || {}; mode = sv.mode || mode; cur = sv.cur || {}; page = 'live' }
  } catch (e) { }
  var snap = function () {
    try { if (page === 'live' && active.length) localStorage.setItem(RUN, JSON.stringify({ active: active, idx: idx, activeName: activeName, structure: structure, runningSince: runningSince, notes: notes, effort: effort, mode: mode, cur: cur, at: Date.now() })); else if (page === 'complete' || !active.length) localStorage.removeItem(RUN) } catch (e) { }
  };
  var rr = render;
  render = function () {
    rr(); var a = document.querySelector('#top .avatar'); if (a) { try { a.textContent = H.initial() || a.textContent } catch (e) { } a.onclick = function () { H.profile() } }
    snap();
  };
  // inputs that change state without a render: save after their own handler has run
  ['input', 'change'].forEach(function (k) { document.addEventListener(k, function () { setTimeout(snap, 0) }, true) });
  window.addEventListener('pagehide', snap);
  try { parent.addEventListener('nt-train-today', function () { if (page === 'train') render() }) } catch (e) { }
  window.ntT4Back = function () { if (!document.querySelector('#modal.hidden')) { closeModal(); return true } if (page !== 'train') { back(); return true } return false };
  render();
})();
