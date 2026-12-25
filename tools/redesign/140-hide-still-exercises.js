// Exercises that only have one picture (no correct finish position) are hidden from the Train library
// and swapped for a similar exercise with proper start + finish pictures wherever a workout used them.
// Bike rides stay: the picture is right, pedalling just has no second position worth showing.
const HIDE = [23, 30, 42, 44, 79, 81, 88, 100, 101, 204, 208, 214, 217, 220, 222, 230, 238, 251, 255, 257, 260, 275, 280, 282, 284, 294, 298, 300, 308, 318, 327, 333, 335, 336, 344, 345, 357, 364, 368, 375, 377, 391, 393, 397, 405, 410, 411, 412, 415, 419, 425, 428, 429, 442, 443, 444, 451, 453, 458, 464, 465, 466, 472, 476, 483, 485, 490, 519, 520, 521, 522, 523, 526, 527, 530, 531, 532, 533, 534, 537, 539, 541, 542, 543, 549, 551, 552, 555, 556, 557, 563, 564, 565, 572, 574, 576, 578, 582, 590, 591, 601, 604, 606, 610, 612, 613, 615, 616, 617, 618, 619, 620, 621, 623, 625]; // design library ids
const SWAP = {
  'Leg press': ['Goblet squat', 'Hack squat'],
  'Dumbbell fly': ['Incline dumbbell fly'],
  'Bench dip': ['Close-grip push-up', 'Overhead dumbbell extension (two-hand)', 'Dumbbell kickback'],
  'Bicycle crunch': ['Dead bug', 'Toe touch crunch'],
  'Russian twist': ['Dumbbell Russian twist (heavy)'],
  'Dumbbell side bend': ['Weighted dead bug'],
  'Foam roll legs': ['Standing quad stretch'],
  'Band shoulder pass-through': ['Band chest opener'],
  'Seated march': ['March on the spot'],
};
module.exports = (p) => {
  const esc = (s) => JSON.stringify(s).slice(1, -1).replace(/<\//g, '<\\/'); // lands inside the NT_T4_HTML string
  const sort = 'exercises.sort(function (a, b) { return a.name.localeCompare(b.name) });';
  p.one(sort, esc(`var HID=${JSON.stringify(HIDE)},SW=${JSON.stringify(SWAP)};
  routines.forEach(function (r) { if (!r.items) return; r.items = r.items.map(function (x) {
    if (HID.indexOf(x.id) < 0) return x;
    var has = r.items.map(function (i) { return i.name }), n = (SW[x.name] || []).filter(function (a) { return has.indexOf(a) < 0 })[0], e = n && byName[low(n)];
    return e ? Object.assign({}, e, { sets: x.sets, reps: x.reps, rest: x.rest }) : x }) });
  // out of the library, still found by id so past workouts keep their names
  window.ntHid = exercises.filter(function (e) { return HID.indexOf(e.id) >= 0 });
  for (var hi = exercises.length; hi--;) if (HID.indexOf(exercises[hi].id) >= 0) exercises.splice(hi, 1);
  `) + sort);
  p.one('eBy=id=>exercises.find(e=>e.id===id)', 'eBy=id=>exercises.find(e=>e.id===id)||(window.ntHid||[]).find(e=>e.id===id)');
  // two Pilates moves below used ids 5061-5062; skip them so saved history keeps pointing at the right exercise
  p.one('if (!e) {' + esc('\n') + '      e = { id: nid++', 'if (!e) {' + esc('\n') + '      if (nid === 5061) nid = 5063;' + esc('\n') + '      e = { id: nid++');

  // the app's own workouts and plan generator
  p.one('ex:[{n:"Leg press",r:"12"}', 'ex:[{n:"Hack squat",r:"12"}');
  p.one('{n:"Shoulder rolls",s:30}', '{n:"Arm circles",s:30}');
  p.one('{n:"Pelvic tilts",s:45}],ex:[{n:"Single-leg stretch",r:"10",each:!0}', '{n:"Cat-cow",s:45}],ex:[{n:"Dead bug",r:"10"}');
  p.one('{n:"Leg press",eq:"gym",lvl:1}', '{n:"Hack squat",eq:"gym",lvl:1}');
  p.one('{n:"Single-leg Romanian deadlift (bodyweight)",eq:"none",lvl:2},', '');
  p.one('{n:"Pike press-up",eq:"none",lvl:3},', '');
  p.one('"Sumo squat","Russian twist",', '"Sumo squat",');
  p.one('"Skull crusher","Chest fly"]', '"Skull crusher"]');
};
