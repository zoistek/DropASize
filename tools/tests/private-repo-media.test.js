const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('web/trainingShared.js','utf8'),native={ReactNativeWebView:{}};vm.createContext(native);vm.runInContext(code,native);const web={};vm.createContext(web);vm.runInContext(code,web);
const source=fs.readFileSync('native/bundledAssets.js','utf8'),bundle=JSON.parse(source.slice(source.indexOf('export default ')+15).replace(/;\s*$/,'')),catalog=JSON.parse(fs.readFileSync('web/pages/training-catalog.json','utf8'));let count=0;
for(const ex of catalog.exercises)for(const url of Object.values(ex.images||{})){
 assert(url.startsWith('https://dropasize-app.vercel.app/exercises/'));const name=url.split('/exercises/')[1];const old='https://zoistek.github.io/DropASize/exercises/'+name;
 for(const value of [url,old,old+'?v=legacy']){assert.equal(native.NtTraining.imageUrl(value),'https://app.nourishthrive.local/exercises/'+name);assert.equal(web.NtTraining.imageUrl(value),url)}assert(bundle['exercises/'+name],name);count++;
}
for(const url of ['https://storage.example/private/custom.png','https://evil.invalid/exercises/a.webp','https://zoistek.github.io.evil.invalid/DropASize/exercises/a.webp'])assert.equal(native.NtTraining.imageUrl(url),url);
assert(fs.readFileSync('web/index.html','utf8').includes('return NtTraining.imageUrl('));assert(fs.readFileSync('web/adminTraining.js','utf8').includes('NtTraining.imageUrl(item.images[p])'));assert(!fs.readFileSync('supabase/functions/coach-training-images-test/handler.ts','utf8').includes('zoistek.github.io'));
console.log('Private-repo media passed: '+count+' catalog frame references, legacy saved stock URLs resolve to bundled files in the app and Vercel on web; custom Storage images preserved.');
