// Password reset stays inside the app: the email carries a one-time code, never a link to the website.
const fs=require('fs'),assert=require('assert');
const gate=fs.readFileSync('web/gate.js','utf8'),html=fs.readFileSync('web/index.html','utf8');
assert(!/recover\?redirect_to/.test(gate),'reset must not send a website link');
assert(gate.includes("authCall('recover',{email:em})"),'reset sends a code');
assert(gate.includes("authCall('verify',{email:em,token:code,type:'recovery'})"),'code is checked with Supabase');
assert(/type:'recovery'\}\);if\(!rv\.access_token\)[^;]*;saveSession\(rv\);showNewPassword\(\)/.test(gate),'a valid code opens the in-app new-password screen');
assert(gate.includes('autocomplete="one-time-code"'),'code field');
assert(html.includes("authCall('recover',{email:em})"),'built page has the change (run node web/build.js)');
console.log('Reset code passed: code by email, verified in the app, no website link');
