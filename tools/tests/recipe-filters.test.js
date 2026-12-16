// spec 006: recipe filter logic (ntRfN / ntRfOk / ntRfFacet) and the Recipes + Coach meals wiring.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('web/index.html','utf8'),a=html.indexOf('/*ntRf{*/'),b=html.indexOf('/*}ntRf*/');
assert(a>0&&b>a,'filter block present');
const ctx={window:{},localStorage:{getItem:()=>null,setItem(){}},React:{createElement:()=>null}};vm.createContext(ctx);
vm.runInContext(html.slice(a,b)+';this.F={ntRfN,ntRfOk,ntRfApply,ntRfFacet,ntRfChips,ntRfCnt,NT_RF0}',ctx);
const{ntRfN,ntRfOk,ntRfApply,ntRfFacet,ntRfChips,ntRfCnt,NT_RF0}=ctx.F,f=o=>Object.assign({},NT_RF0,o);
// built-in Recipes-tab shape
const paneer={id:'p',meal:'Breakfast',cuisine:'Indian',mins:15,k:380,p:33,c:12,f:22,flags:['dairy','og'],ing:['150g paneer','1 onion']};
const chicken={id:'c',meal:'Dinner',cuisine:'Italian',mins:35,k:520,p:45,c:40,f:15,flags:['meat','gluten'],ing:['chicken','pasta']};
// library shape with tags (naan wrongly tagged gluten-free by the AI: the allergen list wins)
const naan={id:'R1',lib:1,dg:'Non-veg',meal:'Breakfast',cuisine:'Indian',region:'Punjabi',mins:20,k:420,p:30,c:45,f:12,sg:4,fib:7,flags:['fish','gluten'],alg:['gluten','fish'],ing:['plain naan','prawns'],mt:['Breakfast'],dt:['Pescatarian','Halal','Gluten-free']};
const shake={id:'R2',lib:1,dg:'Vegan',meal:'Breakfast',cuisine:'Indian',region:'',mins:5,k:250,p:20,c:30,f:5,sg:14,fib:3,flags:[],alg:[],ing:['soya milk','papaya'],mt:['Breakfast','Smoothies & shakes'],dt:['Vegan','Gluten-free']};
const all=[paneer,chicken,naan,shake],ids=o=>ntRfApply(all,f(o)).map(x=>x.id).sort().join();
assert.equal(ids({}),'R1,R2,c,p','no filters = everything');
assert.equal(ids({diet:['Vegetarian']}),'R2,p');assert.equal(ids({diet:['Vegan']}),'R2');assert.equal(ids({diet:['Pescatarian']}),'R1,R2,p');
assert.equal(ids({diet:['Gluten-free']}),'R2,p','AI gluten-free tag on naan is overruled by its gluten allergen');
assert.equal(ids({diet:['No onion & garlic']}),'R1,R2,c');
assert.equal(ids({diet:['Vegetarian','Gluten-free']}),'R2,p','diet is AND');
assert.equal(ids({meal:['Dinner','Smoothies & shakes']}),'R2,c','meal type is OR');
assert.equal(ids({meal:['Quick meals']}),'R1,R2,p','quick = 20 min or less');
assert.equal(ids({cu:['Punjabi']}),'R1');assert.equal(ids({cu:['Indian']}),'R1,R2,p');assert.equal(ids({cu:['Italian','Punjabi']}),'R1,c');
assert.equal(ids({kc:[50,400]}),'R2,p');assert.equal(ids({kc:[500,2000]}),'c','2000 = no upper limit');
assert.equal(ids({time:15}),'R2,p');
assert.equal(ids({nut:['High-protein']}),'R2,c,p','naan 28.6% protein kcal is not');
assert.equal(ntRfN(paneer).nut['High-protein'],true,'33g*4/380 = 35%');assert.equal(ntRfN(shake).nut['High-protein'],true,'20*4/250 = 32%');
assert.equal(ntRfN(paneer).nut['Low-sugar'],false,'no sugar value = not low-sugar');assert.equal(ntRfN(naan).nut['Low-sugar'],true);
assert.equal(ntRfN(naan).nut['High-fibre'],true);assert.equal(ntRfN(paneer).nut['Low-carb'],true);
assert.equal(ids({ex:['dairy']}),'R1,R2,c');assert.equal(ids({ex:['soy']}),'R1,c,p','soya milk counts as soy');
assert.equal(ids({exi:['onion']}),'R1,R2,c');
// facet counts: OR groups count as if only that option were picked
assert.equal(ntRfFacet(all,f({meal:['Dinner']}),'meal','Breakfast'),3);
assert.equal(ntRfFacet(all,f({diet:['Vegetarian']}),'diet','Vegan'),1);
assert.equal(ntRfFacet(all,f({}),'cu','Kashmiri'),0,'empty option = 0 (greyed)');
// coach shape: library recipes carry rf, built-ins use base/d/m/cu
const coachLib={id:'R1',cu:'Indian',m:'Breakfast',base:{k:1},rf:naan},coachBuilt={id:'IN01',cu:'Indian',m:'Snack',d:'Non-veg',base:{k:300,p:30,c:10,f:12},ing:[['Whole eggs',150],['Onions',40]]};
assert.equal(ntRfOk(ntRfN(coachLib),f({cu:['Punjabi']})),true);assert.equal(ntRfOk(ntRfN(coachBuilt),f({meal:['Snacks']})),true);
assert.equal(ntRfOk(ntRfN(coachBuilt),f({diet:['Vegetarian']})),false);
// chips remove one filter each
const ff=f({diet:['Vegan'],kc:[50,300],time:30,ex:['eggs']}),ch=ntRfChips(ff);assert.equal(ntRfCnt(ff),4);
assert.deepEqual(ch.map(x=>x.l),['Under 300 kcal','Vegan','Under 30 min','No eggs']);assert.equal(ntRfCnt(ch[1].f),3);
for(const s of['React.createElement(NtRfBtn,{n:ntRfCnt(rf)','ce=ntRfApply(rfB,rf)','fits=ntRfApply(fitsB.filter(','React.createElement(NtRfEmpty,{list:rfB'])assert(html.includes(s),s);
assert(fs.readFileSync('web/gate.js','utf8').includes('photo,region,meal_types,diets,sugar'),'gate selects the tag columns');
// built-in Coach recipes have no flags: meat vs fish, dairy, eggs, gluten come from ingredients (plant milks / gram flour don't count)
const it01={id:'IT01',cu:'Italian',m:'Breakfast',d:'Non-veg',ing:[['Whole eggs',150],['Smoked salmon',50],['Parmesan',5]],base:{k:397,p:45,c:4,f:22}};
const chk={id:'CH',cu:'Indian',m:'Dinner',d:'Non-veg',ing:[['Chicken breast',150],['Basmati rice',60]],base:{k:500,p:45,c:50,f:10}};
const in02={id:'IN02',cu:'Indian',m:'Breakfast',d:'Vegetarian',ing:[['Chickpea flour (besan)',40],['Light paneer',60],['0% Greek yoghurt',100]],base:{k:361,p:34,c:29,f:12}};
const in03={id:'IN03',cu:'Indian',m:'Breakfast',d:'Vegan',ing:[['Firm tofu',150],['Wholemeal bread',40],['Oat milk',100]],base:{k:350,p:25,c:30,f:12}};
const cm=[it01,chk,in02,in03],cids=o=>ntRfApply(cm,f(o)).map(x=>x.id).sort().join();
assert.equal(cids({diet:['Pescatarian']}),'IN02,IN03,IT01','fish-only built-in is pescatarian, chicken is not');
assert.equal(cids({diet:['Dairy-free']}),'CH,IN03','paneer / yoghurt / parmesan are dairy; oat milk is not');
assert.equal(cids({diet:['Vegan']}),'IN03');
assert.equal(cids({diet:['Gluten-free']}),'CH,IN02,IT01','wholemeal bread is gluten; besan is not');
assert.equal(cids({ex:['eggs']}),'CH,IN02,IN03');
console.log('Recipe filters: diets, nutrition rules, cuisines/regions, calories, time, leave-outs, counts and wiring are correct.');
