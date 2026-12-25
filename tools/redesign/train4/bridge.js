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

  // In the phone app, exercise pictures are bundled and served by the parent page's ntAsset; its watcher only
  // sees the parent document, so images in this frame are swapped for the bundled data here.
  if (parent.ntAsset) {
    var fix = function (img) {
      var s = img.getAttribute('src'); if (!s || s.indexOf('nourishthrive.local/') < 0 || img.__nt === s) return; img.__nt = s;
      parent.ntAsset(s).then(function (d) { if (d && img.getAttribute('src') === s) img.setAttribute('src', d) });
    };
    var scan = function (n) { if (!n || n.nodeType !== 1) return; if (n.tagName === 'IMG') fix(n); if (n.querySelectorAll) n.querySelectorAll('img').forEach(fix) };
    new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'attributes') fix(m.target); else m.addedNodes.forEach(scan) }) })
      .observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });
    scan(document.documentElement);
  }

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
  rowExercise = function (e, action, sub) { var h = r0(e, action, sub); if (!e.img && e.name) { try { var im = H.img([e.name])[0]; if (im) e.img = im } catch (x) { } } return e.img ? h.replace('<div class="exicon">' + e.icon + '</div>', '<div class="exicon photo"><img src="' + esc(e.img[0]) + '" alt="" loading="lazy"></div>') : h };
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
  // the app confirms the save; if it can't, say so (no silent auto-retry: it could log twice or into another account)
  function sendLog(p) {
    var bad = function () { showToast("Couldn't save this workout to your diary. Check your connection, then log it with \u201cLog a workout I did\u201d.") };
    Promise.resolve(H.log(p)).then(function (ok) { if (!ok) bad() }, bad);
  }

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

  // ---- Progress hub: day calendar + Log | Muscles | Strength, from the app's saved workouts (every device)
  var iso = function (d) { return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) };
  var addD = function (s, n) { var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d) };
  var todayIso = function () { return iso(new Date()) };
  var pday = todayIso(), ptab = 'log', pmon = pday.slice(0, 7);
  var MUS = { Arms: ['Biceps', 'Triceps'] };
  function toHist(s) {
    var log = [], by = {};
    (s.sets || []).forEach(function (x) {
      var nm = String(x.n || '').replace(/ · (left|right)$/, ''), time = !!(x.secs && !x.reps);
      if (!nm) return;
      var e = asEx({ name: nm, muscle: x.muscle, metric: time ? 'time' : 'strength' }), L = by[e.id];
      if (!L) { L = by[e.id] = { id: e.id, name: e.name, appMuscle: x.muscle, rows: [] }; log.push(L) }
      L.rows.push({ kg: +x.kg || 0, reps: time ? +x.secs : +x.reps || 0, done: true });
    });
    var day = /^\d{4}-\d\d-\d\d$/.test(s.date) ? s.date : iso(new Date(+s.id || Date.now())),
      isTime = function (x) { var e = eBy(x.id); return e && e.metric === 'time' };
    return {
      name: s.name || 'Workout', day: day, timestamp: +s.id || Date.parse(day + 'T12:00:00'), date: new Date(day + 'T12:00:00').toLocaleDateString('en-GB'),
      sets: log.reduce(function (a, x) { return a + x.rows.length }, 0), reps: log.reduce(function (a, x) { return isTime(x) ? a : a + x.rows.reduce(function (b, r) { return b + r.reps }, 0) }, 0),
      volume: log.reduce(function (a, x) { return isTime(x) ? a : a + x.rows.reduce(function (b, r) { return b + r.kg * r.reps }, 0) }, 0),
      duration: Math.max(1, Math.round((+s.secs || 0) / 60)), kcal: +s.kcal || 0, pbs: s.pbs || [], exerciseLog: log, app: true
    };
  }
  // the app's diary is the truth: it replaces the frame's own copy (which only knew workouts done in here)
  function syncHist() {
    if (!H.sessions) return;
    Promise.resolve(H.sessions()).then(function (ss) {
      if (!Array.isArray(ss)) return;
      history = ss.slice().sort(function (a, b) { return (+b.id || 0) - (+a.id || 0) }).map(toHist);
      if (page === 'train' || page === 'progress') render();
    }, function () { });
  }
  try { parent.addEventListener('nt-train-logged', function () { setTimeout(syncHist, 300) }) } catch (e) { }

  var dayList = function (d) { return history.filter(function (h) { return h.day === d }) };
  var musclesOf = function (list) {
    var c = {}; ['Legs', 'Glutes', 'Core', 'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps'].forEach(function (k) { c[k] = 0 });
    var other = {};
    list.forEach(function (h) { h.exerciseLog.forEach(function (x) { var e = eBy(x.id), m = (e && e.muscle) || x.appMuscle || ''; (MUS[m] || [m]).forEach(function (k) { if (c[k] !== undefined) c[k] += x.rows.length; else if (k) other[k] = 1 }) }) });
    return { c: c, other: Object.keys(other) };
  };
  var trainedNames = function (mc) { return Object.keys(mc.c).filter(function (k) { return mc.c[k] }).concat(mc.other) };
  function calendar() {
    var t = todayIso(), d = new Date(pday + 'T12:00:00'), mon = addD(pday, -((d.getDay() + 6) % 7)), has = {};
    history.forEach(function (h) { has[h.day] = 1 });
    var days = [0, 1, 2, 3, 4, 5, 6].map(function (i) {
      var k = addD(mon, i), dd = new Date(k + 'T12:00:00'), fut = k > t;
      return '<button class="pc-day' + (k === pday ? ' sel' : '') + (k === t ? ' now' : '') + '"' + (fut ? ' disabled' : '') + ' onclick="pPick(\'' + k + '\')" aria-label="' + dd.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + (has[k] ? ', workout logged' : '') + '"><span>' + 'MTWTFSS'[i] + '</span><b>' + dd.getDate() + '</b><i class="' + (has[k] ? 'on' : '') + '"></i></button>';
    }).join('');
    return '<div class="pcal"><div class="pc-head"><button class="pc-arrow" aria-label="Previous week" onclick="pMove(-7)">‹</button><button class="pc-month" onclick="pMonth()">' + d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) + ' <span>▾</span></button><button class="pc-arrow" aria-label="Next week" onclick="pMove(7)"' + (addD(mon, 7) > t ? ' disabled' : '') + '>›</button></div><div class="pc-week">' + days + '</div>' +
      (pday !== t ? '<button class="link pc-today" onclick="pPick(\'' + t + '\')">Back to today</button>' : '') + '</div>';
  }
  window.pPick = function (k) { if (k > todayIso()) return; pday = k; pmon = k.slice(0, 7); closeModal(); render() };
  window.pMove = function (n) { var k = addD(pday, n); pPick(k > todayIso() ? todayIso() : k) };
  window.pTab = function (k) { ptab = k; render() };
  window.pOpen = function () { pday = todayIso(); pmon = pday.slice(0, 7); go('progress') };
  window.pMonth = function (step) {
    if (step) { var m = new Date(pmon + '-15T12:00:00'); m.setMonth(m.getMonth() + step); pmon = iso(m).slice(0, 7) }
    var t = todayIso(), first = new Date(pmon + '-01T12:00:00'), lead = (first.getDay() + 6) % 7, n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), has = {}, cells = '';
    history.forEach(function (h) { has[h.day] = 1 });
    for (var i = 0; i < lead; i++) cells += '<span></span>';
    for (var dn = 1; dn <= n; dn++) { var k = pmon + '-' + String(dn).padStart(2, '0'); cells += '<button class="pm-day' + (k === pday ? ' sel' : '') + (k === t ? ' now' : '') + (has[k] ? ' has' : '') + '"' + (k > t ? ' disabled' : '') + ' onclick="pPick(\'' + k + '\')">' + dn + '</button>' }
    modal('<div class="pc-head"><button class="pc-arrow" aria-label="Previous month" onclick="pMonth(-1)">‹</button><b>' + first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) + '</b><button class="pc-arrow" aria-label="Next month" onclick="pMonth(1)"' + (pmon >= t.slice(0, 7) ? ' disabled' : '') + '>›</button></div><div class="pm-grid">' + 'MTWTFSS'.split('').map(function (x) { return '<span class="pm-wd">' + x + '</span>' }).join('') + cells + '</div><p class="small muted" style="margin-top:12px">Days with a dot have a workout logged.</p>');
  };
  // swipe the week strip
  var tx = null;
  document.addEventListener('touchstart', function (e) { tx = e.target.closest && e.target.closest('.pc-week') ? e.touches[0].clientX : null }, { passive: true });
  document.addEventListener('touchend', function (e) { if (tx == null) return; var dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 50) pMove(dx < 0 ? 7 : -7) }, { passive: true });

  var sumRows = function (x) {
    var e = eBy(x.id), r = x.rows;
    if (e && e.metric === 'time') { var s = r.reduce(function (a, y) { return a + y.reps }, 0); return r.length + (r.length > 1 ? ' blocks · ' : ' block · ') + (s >= 60 ? Math.round(s / 60) + ' min' : s + 's') }
    var same = r.every(function (y) { return y.kg === r[0].kg && y.reps === r[0].reps });
    if (same) return r.length + ' × ' + r[0].reps + (r[0].kg ? ' @ ' + r[0].kg + ' kg' : '');
    return r.map(function (y) { return y.reps + (y.kg ? '×' + y.kg + 'kg' : '') }).join(', ');
  };
  function logTab(list) {
    if (!list.length) return '<div class="card"><div class="training-empty"><b style="display:block;font-size:15px;color:var(--ink);margin-bottom:4px">' + (pday === todayIso() ? 'Nothing logged yet today' : 'Rest day') + '</b>' + (pday === todayIso() ? 'Finish a workout or add one you did.' : 'No workout was logged on this day.') + '</div>' +
      (pday === todayIso() && H.manual ? '<button class="secondary" onclick="H_.manual()">＋ Log a workout I did</button>' : '') + '</div>';
    var mins = list.reduce(function (a, h) { return a + h.duration }, 0), sets = list.reduce(function (a, h) { return a + h.sets }, 0);
    return '<div class="p-sum"><b>' + list.length + (list.length > 1 ? ' workouts' : ' workout') + '</b> · ' + mins + ' min · ' + sets + ' sets</div>' + list.map(function (h) {
      var pb = {}; h.pbs.forEach(function (x) { pb[String(x.n).toLowerCase()] = x });
      return '<div class="card p-sess"><div class="row between"><h3>' + esc(h.name) + '</h3><span class="muted small">' + new Date(h.timestamp).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + '</span></div><div class="muted small" style="margin:4px 0 6px">' + h.duration + ' min · ' + h.sets + ' sets' + (h.volume ? ' · ' + h.volume.toLocaleString() + ' kg lifted' : '') + (h.kcal ? ' · ' + h.kcal + ' kcal' : '') + '</div>' +
        (h.exerciseLog.length ? h.exerciseLog.map(function (x) { var p = pb[String(x.name).toLowerCase()]; return '<div class="liftrow"><div><b>' + esc(x.name) + '</b><div class="small muted" style="margin-top:3px">' + esc(sumRows(x)) + '</div></div>' + (p ? '<span class="prlabel">New best ' + p.kg + ' kg</span>' : '') + '</div>' }).join('') : '<div class="small muted">No exercise details saved.</div>') + '</div>';
    }).join('');
  }
  function musclesTab(list) {
    var mc = musclesOf(list), names = trainedNames(mc);
    if (!list.length) return '<div class="card"><div class="training-empty">No muscles trained on this day.</div></div>';
    if (!names.length) return '<div class="card"><div class="training-empty">This workout has no muscle details saved.</div></div>';
    if (!mc.c[selectedMuscle]) { var f = Object.keys(mc.c).filter(function (k) { return mc.c[k] })[0]; if (f) selectedMuscle = f }
    return '<div class="p-chips">' + names.map(function (k) { return '<span class="tag">' + esc(k) + '</span>' }).join('') + '</div>' + muscleCard(mc.c).replace('in this period', 'on this day');
  }
  var strength0 = progress;
  progress = function () {
    var list = dayList(pday), t = [['log', 'Log'], ['muscles', 'Muscles'], ['strength', 'Strength']];
    var body = ptab === 'strength' ? strength0().replace(/^<h1>[^<]*<\/h1><p[^>]*>[^<]*<\/p>/, '').replace(/<p class="demo">[\s\S]*?<\/p>/, '') : ptab === 'muscles' ? musclesTab(list) : logTab(list);
    return (ptab === 'strength' ? '' : calendar()) + '<div class="seg p-tabs" role="tablist">' + t.map(function (x) { return '<button role="tab" aria-selected="' + (ptab === x[0]) + '" class="' + (ptab === x[0] ? 'on' : '') + '" onclick="pTab(\'' + x[0] + '\')">' + x[1] + '</button>' }).join('') + '</div>' + body;
  };
  var tr1 = train;
  train = function () {
    var h = tr1().replace(/<div class="optionhead"><div><h1>Train<\/h1><p>[^<]*<\/p><\/div><\/div>/, ''), mc = musclesOf(dayList(todayIso())), names = trainedNames(mc);
    var card = '<button class="smart-card p-card" onclick="pOpen()"><span class="smart-icon">↗</span><div><h3>My progress</h3><div class="muted">' + (names.length ? 'Today: ' + esc(names.slice(0, 3).join(' · ')) : 'Workout log, muscles trained & strength') + '</div></div><span class="goicon">›</span></button>';
    return h.indexOf('<button class="smart-card"') >= 0 ? h.replace('<button class="smart-card"', card + '<button class="smart-card"') : card + h;
  };
  var st2 = document.createElement('style');
  st2.textContent = '.pcal{background:#fff;border:1px solid var(--line);border-radius:18px;padding:10px 10px 12px;margin-bottom:12px}.pc-head{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:8px}' +
    '.pc-arrow{width:36px;height:36px;border-radius:12px;background:#f0f3ed;font-size:20px;line-height:1}.pc-arrow:disabled{opacity:.35}.pc-month{font-weight:750;font-size:14px;padding:8px 10px;border-radius:10px}.pc-month span{font-size:10px;color:var(--muted)}' +
    '.pc-week{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;touch-action:pan-y}.pc-day{display:grid;justify-items:center;gap:3px;padding:7px 0 6px;border-radius:13px;min-height:58px}.pc-day span{font-size:10px;color:var(--muted);font-weight:650}.pc-day b{font-size:15px}' +
    '.pc-day i{width:6px;height:6px;border-radius:50%;background:transparent}.pc-day i.on{background:#2c7855}.pc-day.now b{color:#2c7855}.pc-day.sel{background:var(--dark);color:#fff}.pc-day.sel b{color:#fff}#top>.tag{display:none}.pc-day.sel span{color:#cfe2d4}.pc-day.sel i.on{background:#9fe07a}.pc-day:disabled{opacity:.35}' +
    '.pc-today{display:block;margin:8px auto 0;font-size:12px}.p-tabs{margin-bottom:12px}.p-sum{font-size:12px;color:var(--muted);margin:2px 2px 8px}.p-sum b{color:var(--ink)}.p-sess{margin-bottom:10px}.p-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}' +
    '.pm-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}.pm-wd{font-size:10px;color:var(--muted);font-weight:700;padding:4px 0}.pm-day{height:38px;border-radius:11px;font-weight:650;position:relative}.pm-day.has:after{content:"";position:absolute;left:50%;bottom:4px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:#2c7855}' +
    '.pm-day.now{color:#2c7855;box-shadow:inset 0 0 0 1.5px #2c7855}.pm-day.sel{background:var(--dark);color:#fff}.pm-day.sel:after{background:#9fe07a}.pm-day:disabled{opacity:.3}.p-card{margin-top:12px}';
  document.head.appendChild(st2);
  // ---- app skin: same font, colours, cards and buttons as the other tabs; layout and pictures stay as designed
  var fl = document.createElement('link'); fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap'; document.head.appendChild(fl);
  var P = 'html .phone.hybrid ', st3 = document.createElement('style');
  st3.textContent = P.trim() + '{--green:#2F7308;--dark:#0E351D;--ink:#0F2418;--muted:#5E6E62;--line:#E6ECE1;--mint:#EAF5E0;font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:var(--ink);letter-spacing:-.005em}' +
    P + 'button,' + P + 'input,' + P + 'select{font-family:inherit}' +
    P + '*{letter-spacing:normal}' + P + '.finishbtn{background:#5DBC01;color:#0E351D;border-radius:999px;font-weight:800}' +
    P + 'h1{font-weight:800;letter-spacing:-.02em;color:var(--dark)}' + P + 'h2{font-weight:800;letter-spacing:-.02em}' + P + 'h3{font-weight:700;letter-spacing:-.01em}' +
    P + '.card,' + P + '.smart-card,' + P + '.compactweek,' + P + '.pcal,' + P + '.filter-panel,' + P + '.routinecard{border:0;box-shadow:none;border-radius:24px}' +
    P + '.focus-card,' + P + '.smallaction{border:0;box-shadow:none;border-radius:18px;background:#fff;color:var(--dark)}' +
    P + '.primary{background:#5DBC01;color:#0E351D;border-radius:999px;font-weight:800;font-size:15px;box-shadow:none}' + P + '.primary:hover{background:#54A901}' +
    P + '.secondary{background:#EEF2EA;color:#0E351D;border:0;border-radius:999px;font-weight:800}' +
    P + '.studiohero .secondary{background:#ffffff1f;border:1px solid #ffffffb3;color:#fff}' +
    P + '.chip{border:0;border-radius:999px;font-weight:700;background:#fff;color:var(--ink)}' + P + '.chip.on{background:var(--dark);color:#fff}' +
    P + '.seg{background:#EEF2EA;border-radius:999px;padding:4px}' + P + '.seg button{border-radius:999px;font-weight:700}' + P + '.seg button.on{background:#fff;color:var(--dark);font-weight:800;box-shadow:0 1px 3px #0e351d14}' +
    P + '.search{border:1.5px solid #DDE5D8;border-radius:16px;box-shadow:none}' +
    P + '.exicon,' + P + '.exercise .exicon,' + P + '.smart-icon{background:#EEF2EA;color:var(--dark)}' + P + '.link{color:var(--green)}' + P + '.back{border:0;background:#fff}' +
    P + '.ring{background:conic-gradient(#5DBC01 0 var(--ring),#E6ECE1 var(--ring) 100%)}' + P + '.progressbar>i{background:#5DBC01}' +
    P + '.week .day.done i{background:#5DBC01;color:#0E351D}' + P + '.week .day.today i{background:var(--dark);color:#fff}' +
    P + '.prlabel{background:#EAF5E0;color:var(--green)}' + P + '.muscle-zone.active{background:#5DBC01;border-color:#3E8E00}' +
    P + '.pc-day i.on,' + P + '.pm-day.has:after{background:#5DBC01}' + P + '.pc-day.now b,' + P + '.pm-day.now{color:var(--green)}' + P + '.pm-day.now{box-shadow:inset 0 0 0 1.5px #5DBC01}' +
    P + '.live-head,' + P + '.progresshero{background:var(--dark)}' + P + '.pc-day.sel b,' + P + '.pm-day.sel{color:#fff}' + P + '.nav{display:none}';
  document.head.appendChild(st3);
  try { var pbg = getComputedStyle(parent.document.body).backgroundColor; if (pbg && pbg !== 'rgba(0, 0, 0, 0)') { document.documentElement.style.setProperty('--bg', pbg); [document.documentElement, document.body].forEach(function (n) { n.style.setProperty('background', pbg, 'important') }) } } catch (e) { }
  var rr2 = render;
  render = function () { rr2(); var tp = document.getElementById('top'); if (tp) tp.style.display = page === 'train' ? 'none' : ''; if (page === 'progress') { var b = document.querySelector('#top b'); if (b) b.textContent = 'Progress' } };
  // Photos of the Train lady instead of icons: cards, focus tiles, categories, and one cover per workout
  (function () {
    var P = function (f) { try { return H.photo(f) } catch (e) { return null } }, bg = function (el, f) { var u = P(f); if (!u) return; el.classList.add('ph');
      // phone app: CSS backgrounds can't reach app.nourishthrive.local, so use the bundled copy
      if (parent.ntAsset && u.indexOf('nourishthrive.local/') >= 0) parent.ntAsset(u).then(function (d) { if (d) el.style.backgroundImage = 'url("' + d + '")' });
      else el.style.backgroundImage = 'url("' + u + '")' };
    var R = document.documentElement.style;
    [['gym', 'cat-gym'], ['home', 'cat-home'], ['chair', 'cat-chair'], ['menopause', 'cat-menopause'], ['lowimp', 'cat-low-impact']].forEach(function (x) { var u = P('icons/' + x[1]); if (!u) return; var set = function (v) { R.setProperty('--' + x[0], 'url("' + v + '")') }; if (parent.ntAsset && u.indexOf('nourishthrive.local/') >= 0) parent.ntAsset(u).then(function (d) { if (d) set(d) }); else set(u) });
    var st = document.createElement('style');
    st.textContent = 'button[onclick="speakCue()"]{display:none!important}.cover.low-impact{background-image:var(--lowimp)}.ph{background-size:cover!important;background-position:center 25%!important;color:transparent!important;overflow:hidden}' +
      '.exicon.ph{background-size:cover!important}.lissico.ph{width:48px!important;height:48px!important;border-radius:14px!important;flex:none}.smart-icon.ph{width:52px!important;height:52px!important;border-radius:16px!important;flex:none}.glyph.ph{display:block;width:100%;height:84px;border-radius:14px;margin-bottom:8px}' +
      '.focus-card{display:flex;align-items:center;gap:10px}.focus-card .fimg{width:38px;height:38px;border-radius:12px;flex:none;background-size:cover;background-position:center 25%}';
    document.head.appendChild(st);
    var slug = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') };
    var IC = { 'My progress': 'my-progress', 'Smart Train': 'smart-train' }, GL = { 'Create workout': 'create-workout', 'Exercises': 'exercise-library', 'Exercise library': 'exercise-library' },
      FO = { 'Full body': 'full-body', 'Lower body': 'lower-body', 'Upper body': 'upper-body', 'Glutes': 'glutes', 'Abs': 'full-body', 'Cardio': 'cardio' };
    function pass() {
      document.querySelectorAll('.smart-icon:not(.ph)').forEach(function (el) { var h = el.parentElement.querySelector('h3'), f = h && IC[h.textContent.trim()]; if (f) bg(el, 'icons/' + f) });
      document.querySelectorAll('.glyph:not(.ph)').forEach(function (el) { var h = el.parentElement.querySelector('h3'), f = h && GL[h.textContent.trim()]; if (f) bg(el, 'icons/' + f) });
      document.querySelectorAll('.focus-card').forEach(function (el) { if (el.querySelector('.fimg')) return; var t = (el.textContent || '').trim(), f = /^LISS/.test(t) ? 'liss' : FO[t.replace(/›$/, '').trim()]; if (!f) return; var i = document.createElement('i'); i.className = 'fimg'; if (!P('icons/focus-' + f)) return; bg(i, 'icons/focus-' + f); i.classList.remove('ph'); el.insertBefore(i, el.firstChild) });
      document.querySelectorAll('.routinecard').forEach(function (el) { var c = el.querySelector('.cover'), m = /previewRoutine\((\d+),false\)/.exec(el.getAttribute('onclick') || ''); if (!c || !m || c.classList.contains('ph')) return; var r = routines[+m[1]]; if (r) bg(c, 'covers/' + slug(r.name + ' ' + r.type)) });
    }
    var CAT = { 'Strength training': 'cat-gym', 'Home workouts': 'cat-home', 'Chair workouts': 'cat-chair', 'Menopause strength': 'cat-menopause', 'Low-impact movement': 'cat-low-impact' };
    function rows() {  // every remaining row icon -> exercise drawing, workout cover or category photo
      document.querySelectorAll('.exicon:not(.photo):not(.ph)').forEach(function (el) {
        var row = el.closest('.exercise,.perfrow,.row,.card') || el.parentElement, h = row && row.querySelector('h3'); if (!h) return;
        var n = h.textContent.trim(), im = null; try { im = H.img([n])[0] } catch (e) { }
        if (im) { el.classList.add('photo'); el.innerHTML = '<img src="' + im[0] + '" alt="" loading="lazy">'; return }
        var r = routines.find(function (x) { return x.name === n }); if (r) { bg(el, 'covers/' + slug(r.name + ' ' + r.type)); return }
        if (CAT[n]) { bg(el, 'icons/' + CAT[n]); return }
        // custom / renamed workouts (history): closest library workout by name, else a general photo of her
        var lw = n.toLowerCase(), m = routines.find(function (x) { var k = x.name.toLowerCase().replace(/ workout$/, ''); return k.length > 3 && lw.indexOf(k) >= 0 });
        bg(el, m ? 'covers/' + slug(m.name + ' ' + m.type) : 'icons/cat-gym');
      });
      document.querySelectorAll('.lissico:not(.ph)').forEach(function (el) { var b = el.parentElement.querySelector('b'); if (!b) return; var r = routines.find(function (x) { return x.name === '30-min LISS · ' + b.textContent.trim() }); if (r) bg(el, 'covers/' + slug(r.name + ' ' + r.type)) });
    }
    var rr3 = render; render = function () { var o = rr3.apply(this, arguments); try { pass(); rows() } catch (e) { } return o };
    var qd = false; new MutationObserver(function () { if (qd) return; qd = true; requestAnimationFrame(function () { qd = false; try { pass(); rows() } catch (e) { } }) }).observe(document.body, { childList: true, subtree: true });
  })();
  // Muscles card: our character (front/back) with the trained muscles highlighted on him
  (function () {
    var Z = { front: { Shoulders: [[34, 25, 6, 5], [66, 25, 6, 5]], Chest: [[43, 26, 8, 4.5], [57, 26, 8, 4.5]], Biceps: [[32, 32.5, 3.5, 5], [68, 32.5, 3.5, 5]], Core: [[50, 35, 8, 7.5]], Legs: [[42, 65, 6, 11], [58, 65, 6, 11], [42.5, 79, 4, 6], [57.5, 79, 4, 6]], Glutes: [[38, 50, 4, 5], [62, 50, 4, 5]] },
      back: { Shoulders: [[33, 23.7, 6, 5], [67, 23.7, 6, 5]], Back: [[50, 30, 13, 10]], Triceps: [[30, 31.6, 3.5, 5.5], [70, 31.6, 3.5, 5.5]], Core: [[50, 38, 7, 4]], Glutes: [[43.6, 50.6, 6.5, 5], [57, 50.6, 6.5, 5]], Legs: [[44, 62.5, 5.5, 9], [58, 62.5, 5.5, 9], [42.5, 75, 4, 6], [59, 75, 4, 6]] } };
    var st = document.createElement('style');
    st.textContent = '.cfig{position:relative;width:100%;aspect-ratio:848/1264;background:#fff center/contain no-repeat;border-radius:16px;overflow:hidden}.cfig i{position:absolute;border-radius:50%;background:#2F7308;mix-blend-mode:multiply;transform:translate(-50%,-50%);cursor:pointer;filter:blur(1.5px)}.cfig i.sel{opacity:.9!important;filter:none}';
    document.head.appendChild(st);
    var mc0 = muscleCard;
    muscleCard = function (c) {
      var h = mc0(c), a = h.indexOf('<div class="figure">'), b = h.indexOf('<div class="muscle-toggle">'); if (a < 0 || b < 0) return h;
      var v = muscleView === 'back' ? 'back' : 'front', u = null; try { u = H.photo('muscles/body-' + v) } catch (e) { } if (!u) return h;
      var mx = Math.max.apply(null, [1].concat(Object.keys(c).map(function (k) { return +c[k] || 0 }))), z = Z[v], o = '';
      Object.keys(z).forEach(function (g) { var n = +c[g] || 0; if (!n) return; z[g].forEach(function (e) { o += '<i class="' + (selectedMuscle === g ? 'sel' : '') + '" onclick="setMuscle(\'' + g + '\')" title="' + g + '" style="left:' + e[0] + '%;top:' + e[1] + '%;width:' + e[2] * 2 + '%;height:' + e[3] * 2 + '%;opacity:' + (0.35 + 0.4 * n / mx).toFixed(2) + '"></i>' }) });
      return h.slice(0, a) + '<div class="cfig" role="img" aria-label="Muscles trained" style="background-image:url(&quot;' + u + '&quot;)">' + o + '</div>' + h.slice(b);
    };
  })();
  syncHist();
  render();
})();
