// Number boxes never take an unrealistic value, and normal values pass untouched.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(__dirname+'/../../web/index.html','utf8'),ctx={};vm.createContext(ctx);
vm.runInContext(html.slice(html.indexOf('function ntCap('),html.indexOf('function ntPhotoDate(')),ctx);const c=ctx.ntCap;
for(const [v,m,d,w] of [['12',500,0,'12'],['500',500,0,'500'],['501',500,0,'50'],['99999',500,0,'99'],['12.5',500,1,'12.5'],['12,5',500,1,'12.5'],['12.',500,1,'12.'],['1.2.3',500,1,'1.2'],['12.5',500,0,'12'],['-5',500,0,''],['-5',500,1,'5'],['abc',500,1,''],['',500,0,''],[null,500,0,''],['1e9',500,1,'19'],['60.456',72,1,'60.45'],['0',72,1,'0']])assert.equal(c(v,m,d),w,JSON.stringify([v,m,d]));
// no number box is left on its old, unlimited handler
for(const old of ['{secs:x.target.value.replace','{reps:x.target.value.replace','{kg:x.target.value.replace','[fk]:ev.target.value.replace','[q]:x.target.value.replace','o[x[0]]=e.target.value;','[k]:e.target.value}),setTc','cycleLen:y.target.value','onChange:me("age")'])assert(!html.includes(old),old);
// Train screen (a page inside a string)
const T=JSON.parse(html.slice(html.indexOf('window.NT_T4_HTML=')+18,html.indexOf(';</script>',html.indexOf('window.NT_T4_HTML='))).replace(/<\\\//g,'</'));
const fn=n=>{const i=T.indexOf('function '+n+'(');return T.slice(i,T.indexOf('\n',i))},t={active:[{rows:[{}]},{metric:'time',rows:[{}]}],builder:[{}, {metric:'time'}]};t.window=t;vm.createContext(t);const live=T.lastIndexOf('setValue = function');assert(live>0);vm.runInContext('var '+T.slice(live,T.indexOf('\n',live))+'\n'+fn('builderChange'),t);
const set=(i,k,v)=>{t.event={target:{value:v}};t.setValue(i,0,k,v);return [t.active[i].rows[0][k],Number(t.event.target.value)]};
assert.deepEqual(set(0,'kg','9999'),[500,500]);assert.deepEqual(set(0,'kg','62.5'),[62.5,62.5]);assert.deepEqual(set(0,'reps','12'),[12,12]);assert.deepEqual(set(0,'reps','5000'),[500,500]);assert.deepEqual(set(1,'reps','1800'),[1800,1800]);assert.deepEqual(set(1,'reps','99999'),[3600,3600]);assert.deepEqual(set(0,'kg','-4'),[0,0]);
t.event={target:{}};t.builderChange(0,'sets','40');assert.equal(t.builder[0].sets,12);t.builderChange(0,'rest','90000');assert.equal(t.builder[0].rest,900);t.builderChange(0,'tempo','3-1-1');assert.equal(t.builder[0].tempo,'3-1-1');
console.log('number-limits ok');
