const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('web/index.html','utf8'),src=fs.readFileSync('web/i18n.js','utf8'),en=new Set(JSON.parse(fs.readFileSync('web/i18n/en.json','utf8')));
assert.equal(html.split('/* DropASize languages:').length,2,'language layer inlined exactly once');
for(const l of ['hi','gu','es','fr']){
  const d=JSON.parse(fs.readFileSync('web/i18n/'+l+'.json','utf8'));
  assert(Object.keys(d).length>800,l+' has translations');
  for(const k of Object.keys(d))assert(en.has(k),l+' key not in en.json: '+k);
}
if(/var NT_LANG_ON=false;/.test(src)){
  // Dormant: no button, no observer, English for AI and voice, no dictionaries shipped.
  let made=0;const w={};vm.runInNewContext(src.replace('var DICT=window.NT_LANG_DICT||{};','var DICT={};'),{window:w,document:{createElement(){made++;return{}},body:null},MutationObserver:function(){made++},localStorage:{getItem(){return 'hi'}}});
  assert.equal(w.ntLang(),'en');assert.equal(made,0,'nothing created while switched off');
  assert(!html.includes('"hi":{'),'dictionaries not shipped while switched off');
  console.log('Languages: switched off (English only, no flag button); dictionaries kept in web/i18n');
}else{
  assert(html.includes('"hi":{'),'dictionaries inlined');
  console.log('Languages: on, hi/gu/es/fr dictionaries valid and inlined');
}
assert(fs.readFileSync('web/appHtml.js','utf8').includes('DropASize languages:'),'Android bundle built from the same page');
