// 94-signup-save (004 FR-9): keep every sign-up quiz answer as one record, user_data key 'signup-answers'.
// It syncs to Supabase like every other nt: key (own-row RLS); coaches read it through rpc/coach_signup_answers.
// Members who signed up before this get the record built from their saved profile on their next launch.
module.exports = (p) => {
  p.one('<title>DropASize</title>', '<title>DropASize</title>\n<script>\n/* DropASize signup answers: */\n' +
    'window.ntSignupAnswers=function(p,train,invite,source){p=p||{};var a={v:1,source:source||"signup",at:new Date().toISOString()};' +
    '["name","age","sex","height","heightUnit","weight","weightUnit","goal","activity","style","diet","country","stores","cookPref","cuisines","health","sleep","stress","why","forWho","event","tier","inviteUsed","consent","joined"]' +
    '.forEach(function(k){var v=p[k];if(v!==undefined&&v!==null&&v!=="")a[k]=v});if(train)a.train=train;if(invite&&!a.inviteUsed)a.inviteTyped=invite;return a};\n' +
    'window.addEventListener("nt-auth-ready",function(){try{if(localStorage.getItem("nt:signup-answers")!==null)return;var p=JSON.parse(localStorage.getItem("nt:profile")||"null");if(!p||!p.name)return;' +
    'var t=null;try{t=JSON.parse(localStorage.getItem("nt:training-prefs")||"null")}catch(e){}localStorage.setItem("nt:signup-answers",JSON.stringify(window.ntSignupAnswers(p,p.train||t,"","launch")))}catch(e){}});\n' +
    '</script>');
  const tp = 'await te("training-prefs",JSON.stringify(W.train||{daysN:5,mins:30,place:"home"}));';
  p.one(tp, tp + 'try{await te("signup-answers",JSON.stringify(window.ntSignupAnswers(ue,W.train||{daysN:5,mins:30,place:"home"},$.trim(),"signup")))}catch{}');
};
