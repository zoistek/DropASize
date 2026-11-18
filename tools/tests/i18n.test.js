const fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('web/index.html','utf8'),en=new Set(JSON.parse(fs.readFileSync('web/i18n/en.json','utf8')));
assert.equal(html.split('/* DropASize languages:').length,2,'language layer inlined exactly once');
for(const l of ['hi','gu','es','fr']){
  const d=JSON.parse(fs.readFileSync('web/i18n/'+l+'.json','utf8'));
  assert(Object.keys(d).length>800,l+' has translations');
  for(const k of Object.keys(d))assert(en.has(k),l+' key not in en.json: '+k);
  assert(html.includes(JSON.stringify(d['Next']||'').slice(1,-1)),l+' dictionary inlined');
}
assert(fs.readFileSync('web/appHtml.js','utf8').includes('DropASize languages:'),'Android bundle has the language layer');
console.log('Languages: hi/gu/es/fr dictionaries valid and inlined in web + Android bundle');
