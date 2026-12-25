// CodeRabbit review of 139-147: warnings survive saving and planning, "chicken with soy sauce" is meat, Nuts covers peanuts,
// removing a saved meal removes that one, plans stay capped, the muscle picture retries.
module.exports = (p) => {
  // drop only the words that describe a meat substitute ("soya mince", "vegan smoked ham", "chicken-style pieces"), not the whole ingredient
  p.one('function ntRfMeat(i){return NT_RF_MEATRX.test(i)&&!NT_RF_VEGM.test(i)}', String.raw`var NT_RF_MW="(?:chicken|beef|pork|lamb|mutton|turkey|bacon|ham|gammon|sausages?|chorizo|pepperoni|salami|prosciutto|pancetta|duck|venison|steak|veal|meatballs?|mince|keema|fish|tuna|salmon|prawns?)\\b",
NT_RF_SUBS=["\\b(?:vegan|veggie|vegetarian|meat[- ]?free|meatless|plant(?:[- ]based)?|quorn|mock|mycoprotein)[ -]+(?:(?!and\\b|with\\b|or\\b|mayo|cheese|butter|cream)[a-z]+[ -]+)?"+NT_RF_MW,"\\b(?:soya?|tofu|seitan|tempeh|jackfruit)[ -]+(?:(?:based|protein|style|smoked|pulled|chunks or)[ -]+)?"+NT_RF_MW,"\\b"+NT_RF_MW+"(?:[- ](?:style|free|alternative|substitute)\\b|[^,|(]*\\((?:vegan|veggie|vegetarian|soya?|quorn|plant|meat[- ]?free|tofu|seitan|jackfruit))"].map(function(s){return new RegExp(s,"g")});
function ntRfNoSub(s){return NT_RF_SUBS.reduce(function(a,rx){return a.replace(rx,"meat-free")},s)}
function ntRfMeat(i){return NT_RF_MEATRX.test(ntRfNoSub(i))||/\bmeat stock\b/.test(i)}`);
  // "meat stock" is how our restaurant list says a dish has meat
  p.one('s=s.replace(/^\\d+% /,"");', 's=s.replace(/^\\d+% /,"").replace(/^meat stock$/,"meat");');
  p.one('if(a==="pork"&&NT_RF_VEGM.test(i))return;', 'if(a==="pork"&&!rx.test(ntRfNoSub(i)))return;');
  p.one(String.raw`.toLowerCase().replace(/\b(vegan|veggie|vegetarian|meat[- ]?free|meatless|plant[- ]based|quorn|mock|soya|tofu)[ -]+([a-z]+[ -]+)?(chicken|beef|pork|lamb|turkey|bacon|ham|sausages?|chorizo|pepperoni|salami|duck|steak|meatballs?|mince|fish|tuna|salmon|prawns?)\b/g,"meat-free")}`, '.toLowerCase();return ntRfNoSub(s)}');
  p.one('function ntFfClean(s){return String(', 'function ntFfClean(s){s=String(');
  p.one(String.raw`NT_RF_VEGM=/\b(soya|soy|vegan|quorn|veggie|vegetarian|plant|meat[- ]?free|mycoprotein|jackfruit|tofu|seitan)\b/,`, '');
  // a plain "Nuts" answer has always covered peanuts too
  p.one('m?f.ex.indexOf(m[1])<0&&f.ex.push(m[1]):a.length>2', String.raw`/^(all )?nuts?$/.test(a)&&f.ex.indexOf("peanuts")<0&&f.ex.push("peanuts");m?f.ex.indexOf(m[1])<0&&f.ex.push(m[1]):a.length>2`);

  // hid = what we know is in a restaurant dish: used for the checks, never shown as a recipe
  p.one('var ing=[].concat(x.ing||[],x.buy||[])', 'var ing=[].concat(x.ing||[],x.buy||[],x.hid||[])');
  p.one('alg:Array.isArray(x.alg)?x.alg:void 0,ai:!0,source:src}}', 'alg:Array.isArray(x.alg)?x.alg:void 0,hid:Array.isArray(x.hid)&&x.hid.length?x.hid.map(i=>String(Array.isArray(i)?i[0]:i)):void 0,ai:!0,source:src}}');
  p.one('ntSaveAi({serv:f.serv,', 'ntSaveAi({serv:f.serv,hid:f.hid||(f.rf&&!(f.ing||[]).length?ntRfN(f.rf).ing.split(" | "):void 0),');
  p.one('alg:x.alg,slot:x.slot,serv:x.at,src:x.at===plan.shop?"Week":"Eating out"', 'alg:x.alg,hid:x.ing,slot:x.slot,serv:x.at,src:x.at===plan.shop?"Week":"Eating out"');
  p.one('var L=!(f.ing||[]).length&&!Array.isArray(f.alg),row=L&&f.src==="Eating out"&&', 'var N=!(f.ing||[]).length&&!(f.hid||[]).length,L=N&&!f.rf&&!Array.isArray(f.alg),row=N&&!f.rf&&f.src==="Eating out"&&');
  p.one('W=ntRfWarn(row?ntEoObj(row):ntFfObj(f),', 'W=ntRfWarn(f.rf||(row?ntEoObj(row):ntFfObj(f)),');
  // the pop-up showed the same warning twice for these
  p.one('   /^(Eating out|Takeaway|Picks|My day|Week)$/.test(f.src||"")&&!f.whole&&h(NtRfWarn,{r:f.rf||ntFfObj(f),k:k}),\n', '');

  // Remove acts on the saved meal that was opened, even when two look the same
  p.one('ntOpenFood({n:x.n,k:x.k,p:x.p,c:x.c,f:x.f,fib:x.fib,sug:x.sug,salt:x.salt,ing:x.ing,alg:x.alg,', 'ntOpenFood({sid:x.id,hid:x.hid,n:x.n,k:x.k,p:x.p,c:x.c,f:x.f,fib:x.fib,sug:x.sug,salt:x.salt,ing:x.ing,alg:x.alg,');
  p.one('var x=L.find(function(y){return y.n===n&&', 'var x=L.find(function(y){return f.sid?y.id===f.sid:y.n===n&&');
  p.one('sort(function(a,b){return a.made<b.made?1:-1})}\nasync function ntWkKeep', 'sort(function(a,b){return a.made<b.made?1:-1}).slice(0,12)}\nasync function ntWkKeep');
  p.one("parent.ntAsset(mk).then(function (d) { if (d)", "parent.ntAsset(mk).then(function (d) { MB['_' + mk] = 0; if (d)");
};
