// Stones and pounds beside kg and lbs, at sign-up and in check-ins (which only took kg). Weights are still stored in kg;
// the unit is the profile's weightUnit, and the weight screens show it.
module.exports = (p) => {
  p.one('function ntOnboardWeight(value,unit){return (unit==="lbs"?(Number(value)/0.45359237).toFixed(1):String(value))+" "+(unit==="lbs"?"lbs":"kg")}', String.raw`function ntWu(){try{var u=JSON.parse(ct.profile||localStorage.getItem("nt:profile")||"{}").weightUnit;return u==="lbs"||u==="st"?u:"kg"}catch(e){return"kg"}}
var NT_WU=[["kg","kg"],["lbs","lbs"],["st","stone"]];
function ntWuN(u){return u==="st"?"stone and pounds":u||"kg"}
/* kg -> "82 kg", "180.8 lbs" or "12 st 12.8 lb" */
function ntW(kg,unit){var u=unit||ntWu(),r=function(x){return Math.round(x*10)/10},lb=r(Number(kg)/0.45359237);
 return u==="lbs"?lb+" lbs":u!=="st"?r(Number(kg))+" kg":lb<14?lb+" lb":Math.floor(lb/14)+" st"+(r(lb%14)?" "+r(lb%14)+" lb":"")}
function ntWBad(kg){var n=Number(kg);return n>=35&&n<=300?"":"Please check the weight. It should be between "+ntW(35)+" and "+ntW(300)+"."}
function ntOnboardWeight(value,unit){return ntW(value,unit||"kg")}`);
  // the shared input: two boxes for stone and pounds, like feet and inches
  p.one('if(value===""||value==null)return unit==="ft"?["",""]:[""];', 'if(value===""||value==null)return unit==="ft"||unit==="st"?["",""]:[""];');
  p.one('  return[round(unit==="lbs"?n/0.45359237:n)];', '  if(unit==="st"){const lb=Math.round(n/0.45359237*10)/10,st=Math.floor(lb/14);return[String(st),round(lb-st*14)]}\n  return[round(unit==="lbs"?n/0.45359237:n)];');
  p.one('    n=(feet*12+inches)*2.54;\n  }else n=', '    n=(feet*12+inches)*2.54;\n  }else if(unit==="st"){\n    const st=num(parts[0]),lb=num(parts[1]);\n    if(!Number.isInteger(st)||lb>=14)return "";\n    n=(st*14+lb)*0.45359237;\n  }else n=');
  p.one('const imperial=kind==="height"&&unit==="ft",', 'const st=unit==="st",imperial=st||kind==="height"&&unit==="ft",');
  p.one('"Feet",input(0,"Height in feet","5"))', 'st?"Stone":"Feet",input(0,st?label+", stone":"Height in feet",st?"12":"5"))');
  p.one('"Inches",input(1,"Height in inches","5"))', 'st?"Pounds":"Inches",input(1,st?label+", pounds":"Height in inches",st?"7":"5"))');
  p.one(':"Enter a valid measurement greater than zero."', ':st?"Enter whole stones, and pounds less than 14.":"Enter a valid measurement greater than zero."');
  // sign-up
  p.one('options:[["kg","kg"],["lbs","lbs"]]', 'options:NT_WU');
  p.one('"Current weight ("+(W.weightUnit||"kg")+")"', '"Current weight ("+ntWuN(W.weightUnit)+")"');
  p.one('"Goal weight ("+(W.weightUnit||"kg")+")"', '"Goal weight ("+ntWuN(W.weightUnit)+")"');
  p.one('", your plan to reach ",W.goal,"kg")', '", your plan to reach ",ntOnboardWeight(W.goal,W.weightUnit))');
  p.one('" at about ",ntGP.rate,"kg a week. ', '" at about ",ntOnboardWeight(ntGP.rate,W.weightUnit)," a week. ');
  p.one('Math.max(Number(W.goal),Math.round((Number(W.weight)-(typeof ntGP!=="undefined"&&ntGP?ntGP.rate/1.35:.35)*Qt(W.event.date))*10)/10),"kg by then.")', 'ntOnboardWeight(Math.max(Number(W.goal),Number(W.weight)-(typeof ntGP!=="undefined"&&ntGP?ntGP.rate/1.35:.35)*Qt(W.event.date)),W.weightUnit)," by then.")');
  p.one('React.createElement(Zo,{from:', 'React.createElement(Zo,{unit:W.weightUnit||"kg",from:');
  p.one('function Zo({from:t,to:n,weeks:o}){', 'function Zo({from:t,to:n,weeks:o,unit:wu}){');
  p.one('n,"kg by ",', 'ntW(n,wu)," by ",');
  p.one('`From ${t}kg to ${n}kg in about', '`From ${ntW(t,wu)} to ${ntW(n,wu)} in about');
  p.one('fill:e.berry,fontFamily:"Plus Jakarta Sans, sans-serif"},t,"kg")', 'fill:e.berry,fontFamily:"Plus Jakarta Sans, sans-serif"},ntW(t,wu))');
  p.one('textAnchor:"end",fontFamily:"Plus Jakarta Sans, sans-serif"},n,"kg")', 'textAnchor:"end",fontFamily:"Plus Jakarta Sans, sans-serif"},ntW(n,wu))');
  // check-in
  p.one('function ni(){const[t,n]=p(""),', 'function ni(){const[wu,sWu]=p(ntWu),setWu=async u=>{try{await te("profile",JSON.stringify({...JSON.parse(await ee("profile")||"{}"),weightUnit:u}))}catch{}sWu(u)},[t,n]=p(""),');
  p.one('if(!Number.isFinite(Number(t))||Number(t)<=0){W("Please enter a valid weight.");return;}J(true)', 'const wb=ntWBad(t);if(wb){W(wb);return;}J(true)');
  p.one('weight:Number(t),week:o', 'weight:Math.round(Number(t)*100)/100,week:o');
  p.one('React.createElement(ze,{label:"Today\'s weight (kg)"},React.createElement("input",{style:re,type:"number",inputMode:"decimal",value:t,onChange:K=>n(K.target.value),placeholder:"80.5"}))', 'React.createElement(NtMeasureSwitch,{label:"Weight unit",unit:wu,options:NT_WU,onChange:setWu}),React.createElement(NtMeasureField,{label:"Today\'s weight ("+ntWuN(wu)+")",kind:"weight",unit:wu,value:t,onChange:n,placeholder:wu==="lbs"?"177.5":"80.5"})');
  p.one('N>0?`\\u2212${N} kg`:`${Math.abs(N)} kg`', '(N>0?"\\u2212":"")+ntW(Math.abs(T.weight-P.weight))');
  p.one('summary:K.weight+" kg · "+K.week', 'summary:ntW(K.weight)+" · "+K.week');
  p.one('["Weight",K.weight+" kg"]', '["Weight",ntW(K.weight)]');
  p.one('validate:D=>Number.isFinite(Number(D.weight))&&Number(D.weight)>0?"":"Please enter a valid weight."', 'validate:D=>ntWBad(D.weight)');
  p.one('{...K,...D,weight:Number(D.weight)}', '{...K,...D,weight:Math.round(Number(D.weight)*100)/100}');
  // NtHistory lives outside the app bundle, so the check-in page hands it the weight box
  p.one("var el=f.type==='select'?", "if(f.render)return h('div',{key:f.k},f.render(String(val),function(v){set({target:{value:v}})}));\n        var el=f.type==='select'?");
  p.one('.reverse(),fields:NT_CI_FIELDS,', '.reverse(),fields:NT_CI_FIELDS.map(F=>F.k!=="weight"?F:{...F,render:(v,set)=>React.createElement(NtMeasureField,{label:"Weight ("+ntWuN(wu)+")",kind:"weight",unit:wu,value:v,onChange:set})}),');
  // screens that show body weight
  p.one('w>0?`\\u2212${w} kg`:"Steady"', 'w>0?"\\u2212"+ntW(t[0]-i[i.length-1]):"Steady"');
  p.one('"Goal ",o,"kg")', '"Goal ",ntW(o))');
  p.one('"You reached your goal: ",n.latest,"kg")', '"You reached your goal: ",ntW(n.latest))');
  p.one('gives you a 2kg safe zone."', 'gives you a ",ntW(2)," safe zone."');
  p.one("`You're ${v}kg above your safe zone`:`Holding steady: ${v>0?\"+\"+v:v}kg from goal`", "`You're ${ntW(v)} above your safe zone`:`Holding steady: ${v>0?\"+\":v<0?\"\\u2212\":\"\"}${ntW(Math.abs(v))} from goal`");
  p.one('s.goal,"\\u2013",Math.round((s.goal+2)*10)/10,"kg. Keep', 'ntW(s.goal)," \\u2013 ",ntW(s.goal+2),". Keep');
  p.one('f=x=>(Math.round(x*10)/10).toFixed(1),lost=', 'wu=ntWu(),f=x=>wu==="kg"?(Math.round(x*10)/10).toFixed(1):ntW(x).replace(/ lbs?$/,""),fu=x=>f(x)+(wu==="kg"?" kg":wu==="lbs"?" lbs":/ st$/.test(ntW(x))?"":" lb"),lost=');
  p.one('fontSize:12,fill:"#66706A"},v))}),', 'fontSize:12,fill:"#66706A"},wu==="kg"?v:wu==="lbs"?Math.round(v/0.45359237):ntW(Math.round(v/0.45359237)*0.45359237).replace(" st","st").replace(" lb","")))}),');
  p.one('h("span",{className:"rd-progress-u"},"kg")', 'h("span",{className:"rd-progress-u"},fu(lost==null?s||0:Math.abs(lost)).slice(f(lost==null?s||0:Math.abs(lost)).length).trim())');
  p.one('f(now-g)," kg to goal")', 'fu(now-g)," to goal")');
  p.one('h("b",null,v?f(v):"\\u2013")', 'h("b",null,v?wu==="st"?ntW(v):f(v):"\\u2013")');
  p.one('V>0?`\\u2212${V}kg`:null', 'V>0?"\\u2212"+ntW(V):null');
  p.one('["weight","Weight (kg)",H.weight,W.weight]', '["weight","Weight",H.weight,W.weight]');
  p.one('style:{padding:"6px 4px"}},T||"\\u2013")', 'style:{padding:"6px 4px"}},T?A==="weight"?ntW(T):T:"\\u2013")');
  p.one('style:{padding:"6px 4px"}},P||"\\u2013")', 'style:{padding:"6px 4px"}},P?A==="weight"?ntW(P):P:"\\u2013")');
  p.one('N===null?"\\u2013":N>0?"+"+N:N)', 'N===null?"\\u2013":A==="weight"?(N>0?"+":N<0?"\\u2212":"")+ntW(Math.abs(P-T)):N>0?"+"+N:N)');
  p.one('A.weight?A.weight+"kg":null', 'A.weight?ntW(A.weight):null');
};
