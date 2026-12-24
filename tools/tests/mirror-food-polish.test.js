// Camera mirror, Today food card, Search restaurant (specs/001-mirror-food-polish).
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('web/index.html','utf8'),app=JSON.parse(fs.readFileSync('app.json','utf8')).expo;
const grab=n=>{const i=html.indexOf('function '+n+'(');assert(i>0,n+' exists');let d=0,j=html.indexOf('{',i);for(;j<html.length;j++){if(html[j]==='{')d++;else if(html[j]==='}'&&--d===0)break}return html.slice(i,j+1)};

// Tiny React stand-in: elements as plain objects, text collected by walking them.
const el=(t,p,...c)=>({t,p:p||{},c:c.flat(9)});
const text=n=>n==null||n===false?'':typeof n!=='object'?String(n):(n.c||[]).map(text).join('');
const find=(n,f,out=[])=>{if(n&&typeof n==='object'){if(f(n))out.push(n);(n.c||[]).forEach(k=>find(k,f,out))}return out};
const ctx={React:{createElement:el,Fragment:'frag'},NtIcon:'icon',Object,Math,Number,String};
vm.runInNewContext([grab('ntFoodSplit'),grab('ntGram'),grab('NtFoodDay')].join('\n')+';this.split=ntFoodSplit;this.Day=NtFoodDay;',ctx);

assert.deepEqual(Array.from(ctx.split("Lamb kofta with tabbouleh & yoghurt (Coach's meals)")),['Lamb kofta with tabbouleh & yoghurt',"Coach's meals"]);
assert.deepEqual(Array.from(ctx.split('Chicken tikka (1 serving)')),['Chicken tikka','1 serving']);
assert.deepEqual(Array.from(ctx.split('Nando’s wrap (eating out)')),['Nando’s wrap','Eating out']);
assert.deepEqual(Array.from(ctx.split('Rice (basmati) with dal')),['Rice (basmati) with dal',''],'bracket mid-name stays');
assert.deepEqual(Array.from(ctx.split('Toast')),['Toast','']);

const items=[{slot:'Breakfast',name:"Paneer chilla (Coach's meals)",kcal:512,p:48,c:40,f:18,fiber:0,sugar:0,salt:0},
  {slot:'Dinner',name:'Apple',kcal:80,p:0.4,c:21,f:0,fiber:4,sugar:16,salt:0},{slot:'Dinner',name:'Tea',kcal:30}];
let removed=null,edited=null;
const tree=ctx.Day({items,kcal:622,open:true,onToggle(){},onEdit(i){edited=i},onRemove(i){removed=i},proteinTarget:150,totals:{p:193,c:120,f:66,fiber:4,sugar:16,salt:7.2}});
const rows=find(tree,n=>n.p.className==='ntfd-row');
assert.equal(rows.length,3);
const sub=r=>text(find(r,n=>n.p.className==='ntfd-sub')[0]);
assert.equal(sub(rows[0]),"Coach's meals · P 48g · C 40g · F 18g",'zero fibre/sugar hidden');
assert.equal(sub(rows[1]),'P 0.4g · C 21g · Fibre 4g · Sugar 16g','zero fat hidden');
assert.equal(find(rows[2],n=>n.p.className==='ntfd-sub').length,0,'no macros, no grey line');
find(rows[1],n=>n.p.className==='ntfd-x')[0].p.onClick();assert.equal(removed,1,'remove keeps the saved index');
find(rows[0],n=>n.p.className==='ntfd-kcal')[0].p.onClick();assert.equal(edited,0,'edit keeps the saved index');
assert(text(tree).includes('3 items · 622 kcal'));
const groups=find(tree,n=>n.p.className==='ntfd-gh').map(text);
assert.deepEqual(groups,['Breakfast','Dinner110 kcal'],'group kcal only when a group has more than one item');
const bars=find(tree,n=>/^ntfd-bar( |$)/.test(n.p.className||''));
assert.equal(bars.length,3);assert.equal(bars[2].p.className,'ntfd-bar warn','salt over max warns');
assert.equal(bars[0].p.className,'ntfd-bar','protein over target does not warn');
assert.equal(find(bars[0],n=>n.t==='i')[0].p.style.width,'100%','bar capped at 100%');
assert.equal(find(ctx.Day({items,kcal:622,open:false,onToggle(){},proteinTarget:150,totals:{}}),n=>n.p.className==='ntfd-row').length,0,'closed card shows no rows');

// Wiring in the page.
assert(html.includes('Z.length>0&&React.createElement(NtFoodDay,{items:Z,kcal:V,open:f,onToggle:()=>g(!f),onEdit:NtEd,onRemove:C,'),'Today uses NtFoodDay');
assert(!html.includes('"Day so far"),React.createElement("div",{style:{display:"flex"'),'old food card removed');
assert.equal(html.split('React.createElement(NtMirrorChoice,').length,2,'mirror choice wired once');
assert(html.includes('o&&React.createElement(NtMirrorChoice,{lines:s,said:y,'),'mirror choice is morning only');
assert(!html.includes('Stand in front of the mirror'),'morning text mentions the phone camera');
assert(html.includes('Lying in bed, eyes closed'),'night ritual unchanged');
assert(html.includes("'Search restaurant'")&&!html.includes("'Somewhere else'"),'takeaway renamed');
const mirror=grab('NtMirror');
assert(/getUserMedia\(\{video:\{facingMode:'user'\},audio:false\}\)/.test(mirror),'front camera, no microphone');
assert(!/MediaRecorder|toDataURL|drawImage|captureStream|postMessage|fetch\(/.test(mirror),'mirror never records or sends');
assert(/visibilitychange/.test(mirror)&&/getTracks\(\)\.forEach\(function\(t\)\{t\.stop\(\)\}\)/.test(mirror),'camera stops on close and in background');

// Native config.
assert(app.android.permissions.includes('android.permission.CAMERA'),'Android camera permission');
assert(!app.android.blockedPermissions.includes('android.permission.CAMERA'),'camera no longer blocked');
assert(app.plugins.includes('./plugins/withCameraOptional'),'camera feature optional on Play');
assert(/mirror/.test(fs.readFileSync('plugins/withIosPrivacy.js','utf8')),'iPhone camera text names the mirror');
{
  const appJs=fs.readFileSync('App.js','utf8'),web=appJs.slice(appJs.indexOf('<WebView'),appJs.indexOf('/>',appJs.indexOf('<WebView')));
  assert(/const IOS_WEB = IOS \? \{[\s\S]*?mediaCapturePermissionGrantType: 'grantIfSameHostElsePrompt'[\s\S]*?\} : \{\};/.test(appJs),'iPhone shows only the system camera prompt');
  assert(/dataDetectorTypes: \['none'\]/.test(appJs),'dataDetectorTypes is a list');
  // 1.0.20 crashed on Android start: Android's WebView passes dataDetectorTypes="none" to native code as text.
  for(const p of ['mediaCapturePermissionGrantType','bounces','allowsLinkPreview','dataDetectorTypes','contentInsetAdjustmentBehavior','automaticallyAdjustContentInsets','keyboardDisplayRequiresUserAction','allowsBackForwardNavigationGestures'])
    assert(!new RegExp('\\b'+p+'\\b').test(web),p+' must only reach the WebView on iPhone (via IOS_WEB)');
  assert(/\{\.\.\.IOS_WEB\}/.test(web),'iPhone WebView settings are spread in');
}
assert(fs.readFileSync('web/appHtml.js','utf8').includes('NtMirrorChoice'),'Android bundle rebuilt');
console.log('Mirror, food card and Search restaurant: ok');
// The photo picker plugin removes CAMERA from the Android manifest when cameraPermission is false (review finding).
const picker=app.plugins.find(p=>Array.isArray(p)&&p[0]==='expo-image-picker');
assert(picker&&picker[1].cameraPermission!==false,'expo-image-picker must not strip the CAMERA permission');
assert(/onended=function\(\)/.test(mirror),'camera taken by another app offers a restart');
assert(/'busy'/.test(mirror)&&/blockedNow=st==='denied'\|\|st==='none'\|\|st==='busy'/.test(mirror),'no re-ask after a refusal when coming back');
assert(/my!==req.current/.test(mirror)&&/req\.current\+\+;stop\(\)/.test(mirror),'only the newest camera request may start the mirror');
console.log('Camera permission survives the photo picker plugin: ok');
