// Exercises changed online (exercise_library) win over the packed pictures; without them the packed ones show; borrowed pictures are gone.
const fs=require('fs'),path=require('path'),assert=require('assert'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'../../web/index.html'),'utf8');
const NT_ART=JSON.parse(/var NT_ART=(\{.*?\});\n/.exec(html)[1]),store={};
const ctx={NT_ART,window:{NT_SITE:'https://site/'},NtTraining:{imageUrl:u=>u},localStorage:{getItem:k=>store[k]||null},ntRead:()=>null};vm.createContext(ctx);
vm.runInContext(html.slice(html.indexOf('/*ntExLib{*/'),html.indexOf('/*}ntExLib*/')),ctx);
const i=html.indexOf('function ntArt(');vm.runInContext(html.slice(i,html.indexOf('||null;}',i)+8),ctx);
const art=n=>Array.from(ctx.ntArt(n)||[]).join();
store.ntexlib='broken';assert.equal(art('Goblet squat'),'goblet-squat-before,goblet-squat-after','bad saved data does not crash');
ctx.window.ntExLib=[{name:'Walking lunges',before_url:'https://x/b.webp',after_url:'https://x/a.webp'},{name:'Brand new move',before_url:'https://x/n.webp'},{name:'Goblet squat',cue:'only words'}];
assert.equal(art('Walking lunges (each side)'),'https://x/b.webp,https://x/a.webp');assert.equal(art('Walking lunges · left'),'https://x/b.webp,https://x/a.webp');
assert.equal(art('Brand new move'),'https://x/n.webp,https://x/n.webp');assert.equal(art('Goblet squat'),'goblet-squat-before,goblet-squat-after','wording-only change keeps the picture');
const img={tagName:'IMG',s:'https://x/a.webp',style:{},getAttribute(){return this.s},setAttribute(k,v){this.s=v}};ctx.ntExErr(img);
assert.equal(img.s,'https://site/exercises/walking-lunge-bodyweight-after.webp','offline falls back to the packed picture');
const gone={...img,s:'https://x/n.webp',style:{}};ctx.ntExErr(gone);assert.equal(gone.style.visibility,'hidden');
assert(html.includes('exercise_library?active=eq.true'));
for(const f of new Set(Object.values(NT_ART).flat()))assert(fs.existsSync(path.join(__dirname,'../../web/pages/exercises',f+'.webp')),f);
assert(!/cable/.test(NT_ART['band-row']+NT_ART['band-glute-kickback']));
console.log('exercise-online ok');
// redrawn exercises (patch 150): own picture, not another movement's, and the instruction belongs to the exercise
for(const k of ['walking-lunge','bulgarian-split-squat','dumbbell-step-up','hip-thrust'])assert(NT_ART[k][0].endsWith('-new-before')&&NT_ART[k][1].endsWith('-new-after'),k);
assert.notEqual(NT_ART['bulgarian-split-squat'][0],NT_ART['split-squat'][0]);
assert(html.includes('Push your hips back, keep your back flat and the weight close.'));
