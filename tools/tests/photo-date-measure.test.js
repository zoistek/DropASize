const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('web/index.html','utf8'),source=html.match(/<script type="text\/plain" id="nt-app">([\s\S]*?)<\/script>/)[1];
const from=source.indexOf('var NT_BODY_LIMITS'),to=source.indexOf('function NtHistory(props){');
assert(from>0&&to>from,'helpers found');
const ctx={Date,Number,Math,isFinite,isNaN};vm.createContext(ctx);vm.runInContext(source.slice(from,to),ctx);
const plain=o=>JSON.parse(JSON.stringify(o)),{ntMeasureCheck:rawCheck,ntPhotoDate:pdate}=ctx,check=(m,u)=>plain(rawCheck(m,u));
// photo date: blank = today, otherwise a real date that is not in the future
assert.equal(pdate('', '2026-11-19').date,'2026-11-19');
assert.equal(pdate('2026-10-01','2026-11-19').date,'2026-10-01');
assert.equal(pdate('2026-11-19','2026-11-19').date,'2026-11-19');
assert(/future/.test(pdate('2026-11-20','2026-11-19').error));
assert(pdate('19/11/2026','2026-11-19').error&&pdate('2026-13-45','2026-11-19').error);
assert(/realistic/.test(pdate('1980-01-01','2026-11-19').error));
// measurements in cm
assert.deepEqual(check({waist:'82',hips:'98.5',chest:'',arm:'30',thigh:'55'},'cm').cm,{waist:82,hips:98.5,arm:30,thigh:55},'blank boxes are skipped');
// measurements in inches are stored in cm
assert.deepEqual(check({waist:'32',arm:'12'},'in').cm,{waist:81.3,arm:30.5});
// nobody becomes King Kong: out-of-range sizes are refused with a clear message in the unit used
for(const [k,v,unit] of [['waist','500','cm'],['waist','5','cm'],['hips','300','cm'],['chest','250','cm'],['arm','150','cm'],['thigh','2','cm'],['waist','100','in'],['arm','60','in']]){
  const r=check({[k]:v},unit);assert(r.error&&!r.cm,k+' '+v+' '+unit+' must be refused');assert(new RegExp(unit==='in'?' in \\(':' cm \\(').test(r.error),'message uses '+unit);
}
assert.equal(check({waist:'40'},'cm').cm.waist,40);assert.equal(check({waist:'200'},'cm').cm.waist,200);assert(check({waist:'39.9'},'cm').error&&check({waist:'200.1'},'cm').error,'limits are exact');
assert(check({waist:'abc'},'cm').error&&check({waist:'0'},'cm').error&&check({waist:'-5'},'cm').error);
// the screen uses the helpers and keeps the sets in date order
for(const s of ['Date of these photos','ntPhotoDate(pd,De(0))','ntMeasureCheck(i.m,un)','toggleUnit','"inches"','a1.date<b1.date']) assert(html.includes(s),s+' wired in');
assert(!html.includes('Measurements (cm, optional)'));
console.log('Photo date and measurements passed: blank date = today, no future dates, cm/inches stored as cm, impossible sizes refused, sets kept in date order');
