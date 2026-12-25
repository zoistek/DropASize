// 95 exercises whose picture showed bad form, broken anatomy or another exercise get a newly drawn start/finish pair,
// and 33 exercises stop showing another movement's instruction (deadlifts said "lead with the elbows", calf raises "knees over toes").
const SAME = `walking-lunge bulgarian-split-squat dumbbell-step-up barbell-hip-thrust smith-machine-hip-thrust single-leg-hip-thrust single-leg-hip-thrust-dumbbell banded-glute-bridge dumbbell-glute-bridge glute-bridge-march banded-clamshell standing-glute-kickback glute-kickback-machine hip-abduction-machine band-good-morning hip-hinges good-morning band-squat sumo-deadlift zercher-squat skater-squat curtsy-lunge lateral-lunge dumbbell-calf-raise kettlebell-goblet-squat kettlebell-deadlift kettlebell-front-rack-lunge cable-romanian-deadlift cable-pull-through seated-leg-curl squat-jack
pendlay-row rack-pull inverted-row prone-y-t-w-raise pull-up reverse-snow-angel kettlebell-row assisted-pull-up reverse-grip-lat-pulldown band-hammer-curl hammer-curl cross-body-hammer-curl towel-bicep-curl wrist-curl tate-press machine-tricep-extension
band-chest-press hand-release-push-up spiderman-push-up cable-crossover cable-fly incline-dumbbell-press pike-push-up prone-w-raise cable-front-raise arnold-press y-raise lateral-raise-machine reverse-pec-deck
cross-body-mountain-climber plank-jack reverse-crunch side-plank-on-knees side-plank-reach-through cable-woodchop-high-to-low pallof-press half-kneeling-pallof-press weighted-dead-bug medicine-ball-sit-up-throw
jumping-jacks speed-skaters sprawl skipping-side-to-side stationary-bike rowing-machine lying-spinal-twist frog-stretch hamstring-stretch pigeon-stretch thoracic-rotation wall-angels wrist-flexor-stretch`.split(/\s+/);
const NAMED = { // drawing -> exercises that show it
  'hip-thrust-dumbbell': ['hip-thrust'], clamshell: ['clamshells'], 'nordic-curl': ['nordic-hamstring-curl', 'nordic-curl-machine'],
  'split-squat': ['split-squat-bodyweight'], 'split-squat-dumbbell': ['split-squat'],
  'kneeling-single-arm-lat-pulldown': ['kneeling-single-arm-pulldown'], 'wide-grip-seated-cable-row': ['wide-grip-cable-row'],
  'overhead-cable-triceps-extension': ['overhead-cable-extension'], 'behind-the-neck-press': ['behind-the-neck-press-light'],
  'standing-knee-to-opposite-elbow': ['knee-to-opposite-elbow'], 'lying-spinal-twist': ['supine-spinal-twist', 'spine-twist-lying-down'],
  'stationary-bike': ['bike-easy-spin', 'bike-hill-climb', 'bike-intervals', 'bike-or-cross-trainer'],
  'rowing-machine': ['rower', 'rowing-machine-intervals', 'rowing-machine-steady'],
  'treadmill-walk': ['treadmill-brisk-walk', 'treadmill-walking'], 'treadmill-run': ['treadmill-jog', 'treadmill-run-intervals', 'treadmill-sprint-intervals'],
};
const CUES = {
  'Push your hips back, keep your back flat and the weight close.': ['Good morning', 'Romanian deadlift (barbell)', 'Dumbbell deadlift', 'Rack pull', 'Stiff-leg deadlift', 'Cable Romanian deadlift', 'Kettlebell deadlift', 'Sumo deadlift', 'Band good morning', 'Dumbbell kickstand RDL', 'Dumbbell sumo deadlift', 'Single-leg Romanian deadlift', 'Single-leg kettlebell deadlift'],
  'Snap your hips forward; let the bell float, don’t lift with your arms.': ['Kettlebell swing'],
  'Push your hips back, then squeeze your glutes to stand tall.': ['Cable pull-through'],
  'Keep your hips still and lower slowly.': ['Band leg curl', 'Lying leg curl'],
  'Stay straight from knees to head; lower as slowly as you can.': ['Nordic hamstring curl', 'Nordic curl (machine)', 'Glute-ham raise'],
  'Rise as high as you can, pause, then lower your heels slowly.': ['Barbell calf raise', 'Dumbbell calf raise', 'Standing calf raise machine', 'Leg press calf raise', 'Seated calf raise', 'Single-leg calf raise'],
  'Sit tall; squeeze your knees together slowly and control the way back.': ['Hip adduction machine'],
  'Straighten your knee fully, pause, then lower slowly.': ['Single-leg extension'],
  'Move from the hips and stop when your body is in a straight line.': ['Back extension (45°)', 'Reverse hyperextension'],
  'Keep your arms nearly straight and pull from your back.': ['Straight-arm pulldown', 'Dumbbell pullover (back)'],
  'Squeeze your glutes and keep a straight line from shoulders to knees.': ['Glute bridge hold'],
};
module.exports = (p) => {
  const esc = (s) => JSON.stringify(s).slice(1, -1).replace(/<\//g, '<\\/'); // lands inside the NT_T4_HTML string
  const m = /var NT_ART=(\{.*?\});\n/.exec(p.html); if (!m) throw new Error('NT_ART missing');
  const art = JSON.parse(m[1]);
  const set = (slug, pic) => { if (!art[slug]) throw new Error('no such exercise: ' + slug); art[slug] = [pic + '-new-before', pic + '-new-after']; };
  SAME.forEach((k) => set(k, k));
  for (const pic in NAMED) NAMED[pic].forEach((slug) => set(slug, pic));
  p.span('var NT_ART={', '};\n', 'var NT_ART=' + JSON.stringify(art) + ';\n');
  p.one(esc('  // online changes: new exercises join the library'), esc(`  var cues = ${JSON.stringify(CUES)};
  Object.keys(cues).forEach(function (c) { exercises.forEach(function (e) { if (cues[c].indexOf(e.name) >= 0) e.cue = c }) });
`) + esc('  // online changes: new exercises join the library'));
};
module.exports.CUES = CUES;
