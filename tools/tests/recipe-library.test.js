// node tools/tests/recipe-library.test.js [file=web/index.html]: recipe_library rows (patch 96) map into Recipes-tab + Coach-meal shapes and obey FR-13.
const fs=require('fs'),assert=require('assert');
const html=fs.readFileSync(process.argv[2]||__dirname+'/../../web/index.html','utf8');
const lib=html.match(/\/\*ntRecLib\{\*\/([\s\S]*?)\/\*\}ntRecLib\*\//),diet=html.match(/\/\*ntDiet\{\*\/([\s\S]*?)\/\*\}ntDiet\*\//);assert(lib&&diet,'patch 96 + 92 applied');
assert(html.includes('NT_IMG={},NT_LIB_PH={}')&&html.includes('+id+".jpg":NT_LIB_PH[id]||""}'),'library photos go through ntImg');
const rows=JSON.parse(fs.readFileSync(__dirname+'/../../web/library/recipes-001.json','utf8')).map(d=>({id:d.id,meal:d.meal,cuisine:d.cuisine,diet:d.diet,data:d,photo:'https://cdn.example/'+d.id+'.jpg'}));
const window={__ntAllergy:'',ntRecLib:rows},Et=[{id:'mango-lassi'}],cmData={recipes:[{id:'IN01'}],fd:{'Whole eggs':{k:139}}},NT_LIB_PH={};
const api=new Function('window','Et','cmData','NT_LIB_PH','localStorage','ntPhoto',lib[1]+diet[1]+';return{ntRecLibSync,ntDietOk}')(window,Et,cmData,NT_LIB_PH,{getItem:()=>null},id=>'');
api.ntRecLibSync();api.ntRecLibSync();
assert.equal(Et.length,296,'all rows once, built-ins kept');assert.equal(cmData.recipes.length,296);assert.equal(Object.keys(NT_LIB_PH).length,295);
const r=Et.find(x=>x.id==='R0001'),c=cmData.recipes.find(x=>x.id==='R0001');
assert.equal(r.ing[0],'110g Cooked king prawns');assert(r.flags.includes('fish')&&!r.flags.includes('meat'));assert(r.e&&r.hue&&r.steps.length&&r.k===330);
assert.deepEqual(c.ing[0],['Cooked king prawns',110]);assert(Math.abs(c.base.k-330)<25,'coach macros from per-100g values: '+c.base.k);
assert(cmData.fd['Cooked king prawns'].k===68&&cmData.fd['Whole eggs'].k===139,'new foods added, existing kept');
cmData.fd['Pomegranate seeds']={k:76};assert.equal(cmData.recipes.find(x=>x.id==='R0113').nut['Pomegranate seeds'].k,51,'library recipes keep their own nutrients');
assert(html.includes('const f=t.nut&&t.nut[r]||cmD().fd[r]'),'cmMacros prefers recipe nutrients');
for(const x of cmData.recipes.slice(1))assert(Math.abs(x.base.k-Et.find(y=>y.id===x.id).k)<=Math.max(40,x.base.k*.12),'macros add up '+x.id);
const ok=(x,t)=>api.ntDietOk(x,t);
for(const x of Et.slice(1)){const cm=cmData.recipes.find(y=>y.id===x.id);
  if(x.alg.includes('dairy')){assert(!ok(x,'no restrictions lactose'));assert(!ok(cm,'no restrictions lactose'))}
  assert.equal(cm.d==='Non-veg',x.flags.includes('meat')||x.flags.includes('fish'),'Non-veg <-> meat/fish flag (Kt hides it for vegetarians) '+x.id);
  if(x.alg.includes('peanuts')||x.alg.includes('nuts'))assert(!ok(x,'no restrictions nuts'));
  assert(ok(x,'halal')||/pork|bacon|ham|wine|mirin|sake/i.test(x.ing.join(' ')),'halal only hides pork/alcohol '+x.id);}
assert(!Et.slice(1).some(x=>x.flags.includes('meat')&&cmData.recipes.find(y=>y.id===x.id).d!=='Non-veg'),'meat only in Non-veg');
console.log('Recipe library mapping passed: 295 rows -> Recipes + Coach meals, photos, flags, allergens');
