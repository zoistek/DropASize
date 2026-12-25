// Sign-up answers become the default recipe filter; recipes that break them get warnings.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('web/index.html','utf8'),a=html.indexOf('/*ntRf{*/'),b=html.indexOf('/*}ntPref*/');
assert(a>0&&b>a,'filter + pref blocks present');
const store={'nt:profile':JSON.stringify({diet:'vegetarian (no eggs)',allergies:['Peanuts','Lactose / dairy','mushroom'],cuisines:['Indian','Nowhere']})};
const ctx={window:{},localStorage:{getItem:k=>store[k]||null,setItem(){}},React:{createElement:()=>null},
  ntAllergyNow:()=>JSON.parse(store['nt:profile']).allergies.join(', '),ntKcalLeft:()=>400};
vm.createContext(ctx);vm.runInContext(html.slice(a,b)+';this.F={ntRfPref,ntRfWarn,ntRfApply}',ctx);
const{ntRfPref,ntRfWarn,ntRfApply}=ctx.F,P=ntRfPref();
assert.deepEqual([...P.diet],['Vegetarian']);assert.deepEqual([...P.ex].sort(),['dairy','eggs','peanuts']);
assert.deepEqual([...P.exi],['mushroom']);assert.deepEqual([...P.cu],['Indian']);assert.deepEqual([...P.kc],[0,400,'left']);
const chicken={id:'c',meal:'Dinner',cuisine:'Indian',k:520,p:45,c:40,f:15,flags:['meat','dairy'],ing:['chicken','peanut butter','mushroom']};
const dal={id:'d',meal:'Dinner',cuisine:'Indian',k:350,p:20,c:40,f:8,flags:[],ing:['red lentils','tomato']};
const W=ntRfWarn(chicken);
for(const s of["Not vegetarian: it has chicken.","Contains peanuts (peanut butter), which you told us to avoid.","Listed as containing dairy. You told us to avoid it.","Contains mushroom, which you told us to avoid.","Over your calories: 520 kcal is 120 more than the 400 kcal you have left today."])assert(W.includes(s),'missing warning: '+s+' got '+W.join('|'));
// every allergen and diet names the ingredient; look-alikes don't trigger it
const say=(prof,r)=>{store['nt:profile']=JSON.stringify({allergies:[],...prof});return[...ntRfWarn({id:Math.random()+'',k:100,...r})]},al=(a,ing,x)=>say({allergies:[a]},{flags:[],ing,...x});
assert.deepEqual(al('Shellfish',['200g salmon fillet'],{flags:['fish'],lib:1}),[]);assert.deepEqual(al('Fish',['100g king prawns'],{flags:['fish'],lib:1}),[]);
assert.match(al('Shellfish',['100g king prawns'],{flags:['fish'],lib:1})[0],/shellfish \(king prawns\)/);assert.match(al('Fish',['1 seabass fillet'])[0],/seabass/);
assert.match(al('Nuts',['1 tbsp pesto'])[0],/^May contain nuts \(pesto\)/);assert.match(al('Sesame',['hummus'])[0],/sesame \(hummus\)/);assert.match(al('Soy',['gochujang'])[0],/soy \(gochujang\)/);
assert.match(al('Gluten',['50g rolled oats'],{lib:1})[0],/rolled oats/);assert.deepEqual(al('Lactose / dairy',['200ml coconut milk','10g almond butter']),[]);
assert.match(say({diet:'vegan'},{ing:['120g light paneer, cubed','5g honey']})[0],/Not vegan: it has light paneer and honey\./);
assert.match(say({diet:'vegetarian'},{ing:['200g chicken breast']})[0],/Not vegetarian: it has chicken breast\./,'saved recipes without tags are checked');
assert.deepEqual(say({diet:'vegetarian'},{ing:['50g soya mince']}),[]);
for(const i of ['vegan smoked ham','quorn sausages','chicken-style pieces','pulled jackfruit pork','mince (soya)'])assert.deepEqual(say({diet:'vegetarian'},{ing:[i]}),[],i+' is meat-free');
for(const i of ['chicken with soy sauce','soy glazed chicken','tofu and beef','soy sauce pork'])assert.equal(say({diet:'vegetarian'},{ing:[i]}).length,1,i+' is meat');
assert.match(al('Nuts',['10g peanuts'])[0],/peanuts/,'Nuts covers peanuts');assert.deepEqual(al('Tree nuts',['10g peanuts']),[]);
assert.match(al('Peanuts',['peanut smoothie','100% peanut butter'],{n:'Peanut smoothie'})[0],/peanuts \(peanut butter\)/,'the dish name is not listed as an ingredient');
ctx.ntKcalLeft=()=>0;assert.match(say({},{ing:['rice']})[0],/0 kcal left today and this adds 100 kcal/);ctx.ntKcalLeft=()=>400;
store['nt:profile']=JSON.stringify({diet:'vegetarian (no eggs)',allergies:['Peanuts','Lactose / dairy','mushroom'],cuisines:['Indian']});
assert.deepEqual([...ntRfWarn(dal)],[]);assert.equal(ntRfWarn(dal,450).length,1,'portion kcal override');
assert.deepEqual(ntRfApply([chicken,dal],P).map(r=>r.id),['d']);
console.log('pref-filters ok');
