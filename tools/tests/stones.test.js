// Stones and pounds: typing, showing, switching unit, and the unit mistakes a check-in must refuse.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(__dirname+'/../../web/index.html','utf8');
const ctx={ct:{},localStorage:{getItem:()=>null}};vm.createContext(ctx);
vm.runInContext(html.slice(html.indexOf('function ntMeasureDraft('),html.indexOf('function NtMeasureSwitch('))+html.slice(html.indexOf('function ntWu('),html.indexOf('/* Regular, saved and AI recipes')),ctx);
const val=(...a)=>ctx.ntMeasureValue(a,'weight','st'),draft=k=>Array.from(ctx.ntMeasureDraft(k,'weight','st')),W=ctx.ntW;
assert(Math.abs(val('12','5')-78.4715)<.001);assert.equal(val('12',''),val('12','0'));assert(Math.abs(val('12','5.5')-78.6983)<.001);
for(const b of [['12','14'],['12.5','0'],['x','1'],['','']])assert.equal(val(...b),'');
assert.deepEqual(draft('78.4715'),['12','5']);assert.deepEqual(draft(''),['','']);
// every pound from 6 st to 40 st survives being saved (2 decimals) and shown again, and never shows 14 lb
for(let lb=84;lb<560;lb++){const kg=Math.round(lb*.45359237*100)/100;assert.deepEqual(draft(kg),[String(Math.floor(lb/14)),String(lb%14)]);assert.equal(W(kg,'st'),Math.floor(lb/14)+' st'+(lb%14?' '+lb%14+' lb':''))}
assert.equal(W(88.899,'st'),'14 st');assert.equal(W(2,'st'),'4.4 lb');assert.equal(W(82,'lbs'),'180.8 lbs');assert.equal(W('82.009532','kg'),'82 kg');
assert.equal(ctx.ntWu(),'kg');ctx.ct.profile='{"weightUnit":"st"}';assert.equal(ctx.ntWu(),'st');assert.equal(W(78.47),'12 st 5 lb');
assert.equal(ctx.ntWBad(78),'');for(const b of ['',12,'x',400])assert(ctx.ntWBad(b));
console.log('stones ok');
