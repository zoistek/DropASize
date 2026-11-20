const fs=require('fs'),assert=require('assert');
(async()=>{const {createBilling,GOOGLE_API_KEY,TEST_API_KEY}=await import('data:text/javascript,'+encodeURIComponent(fs.readFileSync('native/revenueCat.js','utf8')));assert(TEST_API_KEY.startsWith('test_'));assert(GOOGLE_API_KEY.startsWith('goog_'),'release builds use the Google Play public key');
 const calls=[],pkg={product:{priceString:'£9.99'}},free={entitlements:{active:{}}},premium={entitlements:{active:{premium:{expirationDate:'2026-12-11T00:00:00Z'}}}};let active=false;
 const sdk={configure:c=>calls.push(['configure',c]),logIn:async u=>{calls.push(['login',u]);active=false},getOfferings:async()=>({current:{monthly:pkg}}),purchasePackage:async p=>{assert.strictEqual(p,pkg);active=true;return {customerInfo:premium}},restorePurchases:async()=>premium,getCustomerInfo:async()=>active?premium:free};
 const userId='47435528-e5e1-473b-8a05-bae935e3b3ff';
 // A release build (the default) talks to Google Play with the goog_ key, never the Test Store.
 let billing=createBilling(sdk);
 assert.equal((await billing({userId,action:'status'})).premium,false);assert.equal(calls[0][1].apiKey,GOOGLE_API_KEY);assert.equal(calls[0][1].appUserID,userId);
 const bought=await billing({userId,action:'purchase'});assert(bought.premium&&!bought.testMode);assert.equal(bought.price,'£9.99');assert((await billing({userId,action:'restore'})).premium);
 const next='3b056204-bd1e-464b-89f2-392411896b23';assert.equal((await billing({userId:next,action:'status'})).premium,false);assert.equal(calls.filter(x=>x[0]==='configure').length,1);assert.equal(calls.at(-1)[0],'login');
 await assert.rejects(billing({userId:'',action:'purchase'}),/Sign in/);await assert.rejects(billing({userId,action:'bad'}),/Unknown/);
 const buy=sdk.purchasePackage;sdk.purchasePackage=async()=>{throw Object.assign(new Error('already owned'),{code:'6'})};await assert.rejects(billing({userId,action:'purchase'}),/another DropASize account/);sdk.purchasePackage=buy;
 const rest=sdk.restorePurchases;sdk.restorePurchases=async()=>{throw Object.assign(new Error('in use'),{code:'7'})};await assert.rejects(billing({userId,action:'restore'}),/another DropASize account/);sdk.restorePurchases=rest;
 sdk.getOfferings=async()=>({current:null});await assert.rejects(billing({userId,action:'purchase'}),/not available/);
 // Development builds may use the Test Store.
 calls.length=0;sdk.getOfferings=async()=>({current:{monthly:pkg}});await createBilling(sdk,{allowTestStore:true})({userId,action:'status'});assert.equal(calls[0][1].apiKey,TEST_API_KEY);
 const html=fs.readFileSync('web/index.html','utf8'),gate=fs.readFileSync('web/gate.js','utf8');
 assert(!html.includes('TEST MODE'),'no test-mode wording in the app');assert(html.includes('function NtPremiumCard(')&&html.includes('NtPaywallHost'));assert(gate.includes('session.user.id!==result.userId'));assert(!gate.includes("te('premium'"),'the app never writes Premium itself');
 assert(gate.includes('premium_required')&&gate.includes('ntPremiumSynced'));
 console.log('RevenueCat bridge passed: Google Play key in releases, Test Store only in development, purchase, restore, account switch, missing product, no client-side Premium');
})().catch(e=>{console.error(e);process.exitCode=1});
