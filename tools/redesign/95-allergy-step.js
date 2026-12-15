// 95-allergy-step (004): sign-up asks about food allergies/intolerances right after the diet question (step 6.5, so the
// other steps keep their numbers). Saved as profile.allergies (array, read by 92's recipe filter and the AI functions) and in
// signup-answers. Settings > My preferences lets existing members set them too (saved straight away).
module.exports = (p) => {
  const h = 'React.createElement';
  p.one('/* DropASize signup answers: */\n', '/* DropASize signup answers: */\n' +
    'window.NT_ALLERGIES=["Lactose / dairy","Gluten","Nuts","Peanuts","Eggs","Fish","Shellfish","Soy","Sesame"];\n' +
    'window.ntAllergyList=function(sel,other){var a=(sel||[]).filter(function(x){return x!=="None"});String(other||"").split(",").forEach(function(x){x=x.trim().slice(0,40);if(x&&a.indexOf(x)<0)a.push(x)});return a.slice(0,12)};\n' +
    'window.ntAllergySplit=function(a){a=Array.isArray(a)?a:typeof a==="string"&&a.trim()?a.split(","):null;if(!a)return{sel:[],other:""};if(!a.length)return{sel:["None"],other:""};a=a.map(function(x){return String(x).trim()});' +
    'return{sel:a.filter(function(x){return NT_ALLERGIES.indexOf(x)>=0}),other:a.filter(function(x){return x&&NT_ALLERGIES.indexOf(x)<0}).join(", ")}};\n' +
    // chips + "anything else" field; chip/field/inputStyle come from the caller so it matches each screen
    'window.NtAllergyPick=function(q){var h=React.createElement,sel=q.sel||[],other=q.other||"";' +
    'function tog(k){var on=sel.indexOf(k)>=0;if(k==="None")q.onChange(on?[]:["None"],"");else q.onChange(on?sel.filter(function(x){return x!==k}):sel.filter(function(x){return x!=="None"}).concat([k]),other)}' +
    'return h("div",null,h("div",{role:"group","aria-label":"Food allergies or intolerances",style:{display:"flex",gap:q.gap||8,flexWrap:"wrap"}},["None"].concat(NT_ALLERGIES).map(function(k){var on=sel.indexOf(k)>=0;' +
    'return h("button",{key:k,type:"button","aria-pressed":on,onClick:function(){tog(k)},style:q.chip(on)},on?"\\u2713 ":"",k)})),' +
    'q.field(h("input",{type:"text",value:other,maxLength:120,placeholder:"e.g. kiwi, mustard",style:q.inputStyle,onChange:function(ev){var v=ev.target.value;q.onChange(v.trim()?sel.filter(function(x){return x!=="None"}):sel,v)}})))};\n' +
    // Settings: reads profile.allergies, saves on every change (profile + signup-answers so the coach sees the update)
    'window.NtAllergySettings=function(q){var h=React.createElement,s=React.useState(null),st=s[0],set=s[1];' +
    'React.useEffect(function(){var P={};try{P=JSON.parse(localStorage.getItem("nt:profile")||"{}")||{}}catch(e){}set(ntAllergySplit(P.allergies!=null?P.allergies:P.intolerances))},[]);' +
    'function save(sel,other){set({sel:sel,other:other});var list=ntAllergyList(sel,other);window.__ntAllergy=list.join(", ");try{var P=JSON.parse(localStorage.getItem("nt:profile")||"{}")||{};P.allergies=list;localStorage.setItem("nt:profile",JSON.stringify(P));' +
    'var A=JSON.parse(localStorage.getItem("nt:signup-answers")||"null");if(A){A.allergies=list;A.allergiesChanged=new Date().toISOString();localStorage.setItem("nt:signup-answers",JSON.stringify(A))}}catch(e){}}' +
    'if(!st)return null;return h("div",{style:{marginBottom:14}},h("div",{style:q.lab},"Food allergies or intolerances"),h(NtAllergyPick,{sel:st.sel,other:st.other,gap:6,chip:q.chip,onChange:save,inputStyle:q.input,' +
    'field:function(c){return h("label",{style:{display:"block",marginTop:8}},h("span",{style:{position:"absolute",width:1,height:1,overflow:"hidden",clip:"rect(0 0 0 0)"}},"Other allergies"),c)}}))};\n');
  // signup-answers carries the allergies
  p.one('"inviteUsed","consent","joined"]', '"inviteUsed","consent","joined","allergies"]');

  // the quiz step, between diet (6) and cuisines (7)
  p.one('b===8&&React.createElement(React.Fragment,null,React.createElement("h2"',
    'b===6.5&&' + h + '(React.Fragment,null,qH2("Any food allergies or intolerances?"),qP("Your recipes, meal plans and AI coach will steer clear of these."),' +
    h + '(NtAllergyPick,{sel:W.allergySel||[],other:W.allergyOther||"",onChange:(s,o)=>M({...W,allergySel:s,allergyOther:o}),chip:on=>({...Be(on),width:"auto",marginBottom:0,padding:"10px 14px"}),' +
    'field:c=>' + h + '("div",{style:{marginTop:16}},' + h + '(ze,{label:"Anything else? Separate with commas"},c)),inputStyle:re})),' +
    'b===8&&React.createElement(React.Fragment,null,React.createElement("h2"');
  p.one('b===6||b===7&&', 'b===6||b===6.5&&((W.allergySel||[]).length>0||!!(W.allergyOther||"").trim())||b===7&&');
  p.one(':x(b+1)},disabled:!Ae||z}', ':x(b===6?6.5:b===6.5?7:b+1)},disabled:!Ae||z}');
  p.one('onClick:()=>x(b-1)', 'onClick:()=>x(b===7?6.5:b===6.5?6:b-1)');
  p.one('Math.min(b+1+(b>1||b===1&&W.whyDone?1:0),Se+2),"/",Se+2)', 'Math.min(Math.floor(b)+1+(b>1||b===1&&W.whyDone?1:0)+(b>6?1:0),Se+3),"/",Se+3)');
  // saved as profile.allergies (the working fields stay out of the profile)
  p.one('event:W.event&&W.event.date?W.event:null,', 'event:W.event&&W.event.date?W.event:null,allergies:ntAllergyList(W.allergySel,W.allergyOther),allergySel:void 0,allergyOther:void 0,');

  // Settings > My preferences, right under "My diet"
  p.one('n.diet===y?"\\u2713 ":"",y))),React.createElement("div",{style:{fontSize:12,fontWeight:700,color:e.mut,marginBottom:6}},"Eating style")',
    'n.diet===y?"\\u2713 ":"",y))),' + h + '(NtAllergySettings,{chip:v,lab:{fontSize:12,fontWeight:700,color:e.mut,marginBottom:6},input:{...re,padding:"10px 12px",fontSize:14}}),' +
    'React.createElement("div",{style:{fontSize:12,fontWeight:700,color:e.mut,marginBottom:6}},"Eating style")');
};
