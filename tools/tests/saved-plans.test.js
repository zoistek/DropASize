// Day/week plans: each one is kept, plans from older versions still show, a deleted one stays deleted, at most 12.
const fs=require('fs'),path=require('path'),assert=require('assert'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'../../web/index.html'),'utf8');
const store={},ctx={ee:async k=>store[k]??null,te:async(k,v)=>{store[k]=v}};vm.createContext(ctx);
vm.runInContext(html.slice(html.indexOf('async function ntWkPlans('),html.indexOf('function NtWkSaved(')),ctx);
const w=(made,place)=>({made,place,days:[{items:[]}]}),names=async()=>Array.from(await ctx.ntWkPlans(),x=>x.place||'home').join();
(async()=>{
 store['wk-place']=JSON.stringify(w('2026-12-01','Greggs'));store['wk-plan']=JSON.stringify(w('2026-12-02'));
 assert.equal(await names(),'home,Greggs');
 await ctx.ntWkKeep(w('2026-12-03T10:00','Nandos'));await ctx.ntWkKeep(w('2026-12-03T10:01','Nandos'));
 assert.equal(await names(),'Nandos,Nandos,home,Greggs');
 await ctx.ntWkKeep(w('2026-12-03T10:01','Nandos'));assert.equal((await ctx.ntWkPlans()).length,4,'changing a meal updates, not duplicates');
 await ctx.ntWkDrop('2026-12-01');assert.equal(await names(),'Nandos,Nandos,home');
 for(let i=10;i<30;i++)await ctx.ntWkKeep(w('2026-12-'+i,'P'+i));
 assert.equal(JSON.parse(store['wk-plans']).length,12);assert.equal((await ctx.ntWkPlans()).length,12,'older single plans do not go past the limit');
 store['wk-plans']='broken';assert.equal(await names(),'home','bad data does not crash');
 console.log('saved-plans ok');
})().catch(e=>{console.error(e);process.exit(1)});
