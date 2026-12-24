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
for(const s of["This food isn't vegetarian","This food contains peanuts","This food contains dairy","This food contains mushroom","This food is 520 kcal. That's more than the 400 kcal you have left today."])assert(W.includes(s),'missing warning: '+s);
assert.deepEqual([...ntRfWarn(dal)],[]);assert.equal(ntRfWarn(dal,450).length,1,'portion kcal override');
assert.deepEqual(ntRfApply([chicken,dal],P).map(r=>r.id),['d']);
console.log('pref-filters ok');
