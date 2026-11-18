const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const gate=fs.readFileSync('web/gate.js','utf8');
// AI replies follow the chosen language and keep the original system prompt.
const ai=gate.slice(gate.indexOf('  var AI_LANG='),gate.indexOf('  /* ---------- AI: send'));
const c={window:{ntLang:()=>'hi'},JSON,Object};vm.createContext(c);vm.runInContext(ai,c);
let b=JSON.parse(c.withReplyLanguage({method:'POST',body:JSON.stringify({system:'Be kind.',messages:[{role:'user',content:'hi'}]})}).body);
assert(b.system.startsWith('Language:')&&b.system.includes('Hindi')&&b.system.endsWith('Be kind.'));
assert.deepEqual(b.messages,[{role:'user',content:'hi'}],'messages untouched (server uses them to classify the request)');
c.window.ntLang=()=>'en';const o={body:'{"system":"x"}'};assert.equal(c.withReplyLanguage(o),o,'English: request unchanged');
c.window.ntLang=()=>'fr';assert(JSON.parse(c.withReplyLanguage({body:'{"messages":[]}'}).body).system.includes('French'));
// Native voice: start posts the chosen language, results/errors reach the app's handlers.
const v=gate.slice(gate.indexOf('  var SPEECH_LANG='),gate.indexOf('  /* Report a usable screen'));
const posted=[],toasts=[];const w={ReactNativeWebView:{postMessage:m=>posted.push(JSON.parse(m))},ntLang:()=>'gu',ntToast:t=>toasts.push(t)};
vm.runInNewContext(v,{window:w,JSON});
const S=w.webkitSpeechRecognition;let got='',ended=0,err=0;const s=new S();s.lang='en-GB';s.onresult=e=>got=e.results[0][0].transcript;s.onend=()=>ended++;s.onerror=()=>err++;
s.start();assert.equal(posted[0].type,'voice');assert.equal(posted[0].lang,'gu-IN');
w.ntVoiceResult({id:posted[0].id,text:'two rotis'});assert.equal(got,'two rotis');assert.equal(ended,1);
s.start();w.ntVoiceResult({id:posted[1].id,error:'no-speech'});assert.equal(err,0);assert.equal(toasts.length,1);
s.start();w.ntVoiceResult({id:'stale',error:'unavailable'});assert.equal(err,0,'stale result ignored');w.ntVoiceResult({id:posted[2].id,error:'unavailable'});assert.equal(err,1);
const cfg=JSON.parse(fs.readFileSync('app.json','utf8')).expo;assert(!cfg.android.blockedPermissions.includes('android.permission.RECORD_AUDIO'),'microphone not blocked');
assert(cfg.plugins.some(p=>Array.isArray(p)&&p[0]==='expo-speech-recognition'));
console.log('AI reply language + native voice bridge passed');
