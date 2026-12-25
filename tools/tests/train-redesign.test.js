// Train redesign part 1 (patch 103): muscle/kit tags, exercise library covers every existing exercise, filters, nothing removed.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('web/index.html','utf8'),a=html.indexOf('id="nt-app"'),app=html.slice(a,html.indexOf('</script>',a));
assert(a>0,'app script');
// balanced literal starting at the first [ or { after `marker` (skips strings)
function lit(marker){let i=app.indexOf(marker);assert(i>0,marker);i+=marker.length-1;const open=app[i],close=open==='['?']':'}';let d=0,q=null;
 for(let j=i;j<app.length;j++){const c=app[j];if(q){if(c==='\\')j++;else if(c===q)q=null;continue}if(c==='"'||c==="'"||c==='`')q=c;else if(c===open)d++;else if(c===close&&!--d)return app.slice(i,j+1)}throw Error('unbalanced '+marker)}
const fn=name=>{const i=app.indexOf('function '+name+'(');assert(i>0,name);let d=0;for(let j=app.indexOf('{',i);;j++){if(app[j]==='{')d++;else if(app[j]==='}'&&!--d)return app.slice(i,j+1)}};
const ctx={};vm.createContext(ctx);
vm.runInContext(`var it=${lit('const it=[')},fi=${lit(',fi=[')},Nt=${lit(',Nt={')};var Ze=${app.slice(app.indexOf('const Ze=')+9,app.indexOf(',fi=['))};
${fn('ntMuscle')}${fn('ntEquip')}${fn('ntExList')}`,ctx);
const M=ctx.ntMuscle,E=ctx.ntEquip;
// muscle tags
for(const [n,m] of [['Adductor machine','Legs'],['Band chest press','Chest'],['Abductor machine','Glutes'],['Hip thrust','Glutes'],['Push-up','Chest'],['Seated row','Back'],['Arnold press','Shoulders'],['Bicep curl','Arms'],['Plank','Core'],['Brisk walk','Cardio'],['Cat-cow','Mobility'],['Goblet squat','Legs'],['Chin-up','Back'],['Leg press','Legs']])assert.equal(M(n),m,n);
assert.equal(M('Mystery move','pull'),'Back');assert.equal(M('Mystery move'),'Full body');
// kit tags
assert.equal(E('x','db'),'Dumbbells');assert.equal(E('Kettlebell swing'),'Kettlebell');assert.equal(E('Chair squat'),'Chair');assert.equal(E('Leg press'),'Gym');assert.equal(E('Plank'),'No kit');
// library contains every existing exercise, once, all tagged
const list=ctx.ntExList({customWorkout:{ex:[{n:'Coach special lift'},{isRest:true,n:'Rest'}]}}),keys=new Set(list.map(x=>x.k));
assert.equal(keys.size,list.length,'no duplicates');
const want=[];Object.values(ctx.Nt).forEach(a=>a.forEach(x=>want.push(x.n)));ctx.it.forEach(w=>[].concat(w.warm||[],w.ex||[],w.cool||[]).forEach(x=>x&&!x.isRest&&want.push(x.n)));want.push(...ctx.fi,'Coach special lift');
for(const n of want)assert(keys.has(ctx.Ze(n)),'missing '+n);
assert(!keys.has(ctx.Ze('Rest')));
assert(list.length>=150,'library size '+list.length);
const MUS=['Legs','Glutes','Chest','Back','Shoulders','Arms','Core','Cardio','Mobility','Full body'];
for(const x of list){assert(MUS.includes(x.m),x.n+' '+x.m);assert(x.q,x.n)}
for(const m of MUS.slice(0,9))assert(list.some(x=>x.m===m),'no '+m);
// workout filters: Menopause + Chair present, old ones kept
for(const s of ['["meno","Menopause"]','["chair","Chair"]','"15 min or less"','y==="beginner"'])assert(app.includes(s),s);
// nothing removed from Train: builder, player, quick log, log/PBs, class log, reminders, formula
for(const s of ['function yi(','function bo(','function vo(','function ko(','function hi(hp)','Log a class or other workout','Your formula','ce(NtExLib','lean:!0'])assert(app.includes(s),s);
console.log('train-redesign ok',list.length,'exercises');

// ---- part 2 (patch 104): progress maths, picker, tweak
const R={};vm.createContext(R);vm.runInContext(`var React={createElement:function(t,p){var c=[].slice.call(arguments,2);return{t:t,p:p||{},c:c}}};var pt=function(d){return d.toISOString().slice(0,10)};var __T=Date.parse("2026-12-11T10:00:00Z");Date.now=function(){return __T};var RD=Date;Date=function(a){return arguments.length?new RD(a):new RD(__T)};Date.now=function(){return __T};${fn('ntMuscle')}${fn('NtTrainProg')}`,R);
const sess=[{date:'2026-12-09',secs:1800,sets:[{n:'Hip thrust'},{n:'Hip thrust'},{n:'Push-up'}]},{date:'2026-12-07',secs:600,sets:[{n:'Side plank \xB7 left'}]},{date:'2026-11-30',secs:1200,sets:[{n:'Goblet squat'}]},{date:'2026-10-01',secs:900,sets:[]}];
const view=R.NtTrainProg({sessions:sess}),txt=[];(function w(n){if(n==null||n===false)return;if(Array.isArray(n))return n.forEach(w);if(typeof n!=='object')return txt.push(String(n));(n.c||[]).forEach(w)})(view);
const bars=view.c[1].c[0];assert.equal(bars.length,8,'8 weeks');assert.equal(bars[7].c[0].c[0],40,'this week minutes');assert.equal(bars[6].c[0].c[0],20,'last week minutes');
const mus=view.c[3].c[0].map(d=>[d.c[0].c[0],d.c[2].c[0]]);assert.deepEqual(mus,[['Glutes',2],['Chest',1],['Core',1]],'sets per muscle, side suffix stripped, 7 days only');
assert(String(R.NtTrainProg({sessions:[]}).c[0]).includes('progress shows here'),'empty state');
for(const s of ['props.onPick?props.onPick(x):setSel(x)','"Pick from exercise library"','["prog","Progress"]','["short","Short on time"],["low","Low energy"]','twOk=we!=="LISS"&&we!=="REST"&&!t.customWorkout'])assert(app.includes(s),s);
assert.equal(app.split('"Pick from exercise library"').length-1,2,'picker in builder and quick log');
console.log('train-redesign part 2 ok');
