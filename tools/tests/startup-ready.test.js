const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),parser=require('@babel/parser');
const app=fs.readFileSync('App.js','utf8'),gate=fs.readFileSync('web/gate.js','utf8'),html=fs.readFileSync('web/index.html','utf8');
const frames=[],messages=[],window={ReactNativeWebView:{postMessage:s=>messages.push(JSON.parse(s))}};
vm.runInNewContext(gate.slice(gate.indexOf('  window.ntStartupReady='),gate.indexOf('  var SB_URL=')),{window,requestAnimationFrame:fn=>frames.push(fn),JSON});
window.ntStartupReady();assert.equal(messages.length,0);frames.shift()();assert.equal(messages.length,0);frames.shift()();assert.equal(messages[0].type,'startup-ready');
let callback;const ast=parser.parse(app,{sourceType:'module',plugins:['jsx']});function walk(n){if(!n||typeof n!=='object')return;if(n.type==='JSXAttribute'&&n.name.name==='onMessage')callback=app.slice(n.value.expression.start,n.value.expression.end);for(const v of Object.values(n))Array.isArray(v)?v.forEach(walk):walk(v)}walk(ast);
let loading=true,handled=0;const onMessage=vm.runInNewContext('('+callback+')',{isOwnPage:url=>url==='https://app.nourishthrive.local',setLoading:v=>loading=v,handleMessage:async()=>handled++,webRef:{current:null},reload(){},JSON});
onMessage({nativeEvent:{url:'https://evil.invalid',data:JSON.stringify(messages[0])}});assert(loading);
onMessage({nativeEvent:{url:'https://app.nourishthrive.local',data:'malformed'}});assert(loading);
onMessage({nativeEvent:{url:'https://app.nourishthrive.local',data:JSON.stringify(messages[0])}});assert.equal(loading,false);assert.equal(handled,1);
assert(!app.includes('onLoadEnd='));assert(html.includes('finally{ntSetBootReady(true)}'));assert(html.includes('if(ntBootReady&&window.ntStartupReady)window.ntStartupReady()'));
for(const name of ['showLogin(note)','showWelcome()','permPage(o)','showNewPassword()','showSignupVerification(em)'])assert(gate.includes('function '+name+'{\n    window.ntStartupReady();'));
const overlay=fs.readFileSync('native/StartupOverlay.js','utf8');assert(overlay.includes('useNativeDriver: true'));assert(overlay.includes('20000'));assert(overlay.includes('onPress={onRetry}'));assert(overlay.includes('finished) setHidden(true)'));
console.log('Startup readiness passed: waits two frames, accepts only trusted bridge readiness, restores member state before ready, supports permission/login screens and slow-start retry.');
// Evaluate the actual cover style without providing the removed RN property.
const styleSource=overlay.slice(overlay.indexOf('const styles ='));
const actual=vm.runInNewContext(styleSource+';styles.cover',{StyleSheet:{create:x=>x}});
assert.equal(actual.position,'absolute');for(const edge of ['top','right','bottom','left'])assert.equal(actual[edge],0);
assert.equal(actual.backgroundColor,'#FFFFFF');
const {patch}=require('../../plugins/withLaunchTheme');
const fixture={resources:{style:[{$:{name:'AppTheme'},item:[]},{$:{name:'Theme.App.SplashScreen'},item:[{$:{name:'windowSplashScreenBackground'},_:'#000000'}]}]}};
patch(fixture);patch(fixture);
for(const theme of fixture.resources.style){const items=Object.fromEntries(theme.item.map(i=>[i.$.name,i._]));assert.equal(items['android:forceDarkAllowed'],'false');assert.equal(new Set(theme.item.map(i=>i.$.name)).size,theme.item.length);if(theme.$.name.includes('Splash'))assert.equal(items['android:windowSplashScreenBackground'],'#FFFFFF');}
