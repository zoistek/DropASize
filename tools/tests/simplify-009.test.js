// Spec 009: day plan shares add to the target with no meal over 40%; Train home has 4 entries + hero; workouts are silent but beep.
const fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('web/index.html','utf8');
const split=eval(html.match(/cmSplit=(\[\["Breakfast".*?\]\]),cmCuis/)[1]);
assert.deepEqual(split.map(x=>x[0]),['Breakfast','Lunch','Dinner','Snack']);
assert.ok(Math.abs(split.reduce((a,x)=>a+x[1],0)-1)<1e-9,'shares add to 100%');
assert.ok(split.every(x=>x[1]<=.4),'no meal over 40%');
for(const t of [1400,2000,2500,3200])assert.ok(Math.abs(split.reduce((a,x)=>a+t*x[1],0)-t)<t*.05);
for(const s of ['h(NtCheapBtn,{small:!0','"rd-shop-root"},!y&&React.createElement(NtCheapBtn','"Today\'s plan"','"Compare all prices"','"Undo"','rd-dp-sw','"Cook with what I have"','"Find the cheapest meal"','"Cheapest meals"','rd-ts-start','rd-ts-hist'])assert.ok(html.includes(s),s);
const nav=html.slice(html.indexOf('function NtTrainNav'),html.indexOf('function NtTrainNav')+3000);
for(const s of ['"Coach training"','"Make your own workout"','"Log a workout manually"','"Workout library"'])assert.ok(nav.includes(s),s);
assert.ok(html.includes('function ntSay(t,dev){return Promise.resolve();'),'no voice');
assert.ok(html.includes('function ntWhistle(){return;'),'no whistle');
assert.ok(/for\(const k of\[3,2,1\]\)\{if\(D\)return;setCd\(k\),jn\(520\)/.test(html),'3-2-1 beeps kept');
for(const s of ['ALLERGIES: the client is allergic','function ntKcalLeft(','fitR=fitF(ff)','!ntFfBad(Object.assign(x,{n:x.dish}),props.ff)','LLr=ntKcalLeft()','Each pick must be at most'])assert.ok(html.includes(s),s);
// 116/117: swipe, AI change, share
for(const s of ['function ntSwipe(fn)','function NtAiSwap(','React.createElement(NtAiSwap,{item:D,slot:D.slot','React.createElement(NtAiSwap,{item:D,slot:D.meal','React.createElement(NtAiSwap,{item:D,slot:"dinner"','realistic ${Ye} home cooking','function NtShareBtn(','h(NtShareBtn,{data:()=>ntShareData(f,ing)})','kind:"list",cls:"rd-share-pill"','"rd-share-top"','window.ntShareSave=async function'])assert.ok(html.includes(s),s);
assert.ok(!html.includes('realistic UK home'),'week prompt follows the country');
console.log('Spec 009 passed: day plan maths, Train entries, silent workouts with beeps.');
// 011: shop breakdown + Nearest, simple Week, Meals search
for (const s of ['function NtNear(', 'className:"pc-row-x"},h(NtNear,{shop:s.store})', 'x.where&&h(NtNear,{shop:x.where})', 'Prices are estimates and may differ in store.',
  'React.createElement(NtWeekPlan,{open:mk.made,ff,diet:ff.diet.join(", "),shop:o,setShop:a,kcal:f})', '"Make my week"', '"Compare cheapest options"', 'placeholder:"Search meals, food or restaurants"', '"Clear search"'])
  require('assert')(require('fs').readFileSync('web/index.html', 'utf8').includes(s), '011 missing ' + s);
