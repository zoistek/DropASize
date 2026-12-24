// spec 005: savings, ranking, split-shop and pack-count maths (ntPriceCalc), plus the tab/list wiring.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('web/index.html','utf8'),a=html.indexOf('/*ntPrice{*/'),b=html.indexOf('/*}ntPrice*/');
assert(a>0&&b>a,'price block present');const ctx={window:{}};vm.createContext(ctx);vm.runInContext(html.slice(a,b),ctx);const{ntPriceCalc,ntPcCount,ntPcPacks}=ctx;
assert.equal(ntPcCount('3 eggs'),3);assert.equal(ntPcCount('500g chicken'),1);assert.equal(ntPcCount('2 kg rice'),1);assert.equal(ntPcCount('2 x 400g tins'),2);assert.equal(ntPcCount('24 apples'),24,'a dozen-plus count is kept');
assert.equal(ntPcPacks('6 eggs','6 pack'),1,'a counted pack is not multiplied');assert.equal(ntPcPacks('2 x 400g tins chickpeas','400g tin'),2);assert.equal(ntPcPacks('3 apples','each'),3);
const res={premium:true,stores:['A','B','C'],items:[{q:'milk',unit:'each',prices:{A:1,B:2,C:3}},{q:'eggs',unit:'6 pack',prices:{A:3,B:2,C:4}},{q:'caviar',prices:null}]};
let r=ntPriceCalc(res,[],'C',1);
assert.deepEqual(r.rows.map(x=>x.store),['A','B','C']);assert.equal(r.rows[0].total,4);assert.equal(r.best,'A');assert.equal(r.weekly,3,'C 7 - A 4');
assert.deepEqual(Array.from(r.miss),['caviar']);assert.equal(r.ok,2);
assert(r.split&&r.split.a==='A'&&r.split.b==='B'&&r.split.total===3&&Math.abs(r.split.save-1)<1e-9,'A milk + B eggs');
r=ntPriceCalc(res,['B'],'C',2);assert.deepEqual(r.rows.map(x=>x.store).sort(),['B','C'],'usual always compared');assert.equal(r.rows[0].total,8);assert.equal(r.weekly,6);
r=ntPriceCalc(res,[],'A',1);assert.equal(r.weekly,0,'usual is cheapest');
r=ntPriceCalc(res,[],'',1);assert.equal(r.usual,null,'no usual shop: no stand-in');assert.equal(r.weekly,0,'no usual shop: no savings figure');
r=ntPriceCalc({stores:['A','B'],items:[{q:'x',prices:{A:1}}]},[],'A',1);assert.equal(r.ok,0,'item priced in only some shops is not counted');
assert(!html.includes('["compare","Compare"]'),'Compare sub-tab removed (spec 010)');for(const s of ['t==="compare"&&React.createElement(NtSafe','"Compare prices"),pcL&&React.createElement(NtPriceCompare','window.ntPriceRpc=function(c,items)','"Estimated prices. "'])assert(html.includes(s),s);
console.log('Price compare: ranking, weekly savings vs usual shop, split shop, pack counts and wiring are correct.');
