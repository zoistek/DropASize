// DropASize v2 (README step 2-3): every food sheet's compare button reads "Compare macros & price", and compare
// returns calories, protein, carbs and fat per shop for ready-made / eating-out food. Rows keep the four numbers only
// when they add up (kcal within 15% of 4p+4c+9f), sort by price / protein / carbs / calories, and tapping a shop shows a
// table read from that same row (no second AI call) with the difference from the food the member opened.
// Home-cooked food (has ingredients): macros come from the recipe, shown once at the top; shop detail stays per-ingredient.
module.exports = (p) => {
  p.one('"Cheapest shop")', '"Compare macros & price")');
  // prompt: ask for macros on ready-made / eating-out food
  p.one(`. Leave out a shop that sells nothing similar. Return JSON only: {"prices":[{"shop":"...","item":"...","price":2.5'+(ing.length?',"lines":[{"t":"...","price":0.4}]':'')+'}]}'}`,
    `. Leave out a shop that sells nothing similar.'+(ing.length?'':' For each item also give its calories (kcal) and protein, carbs and fat in grams (p, c, f) for one serving.')+' Return JSON only: {"prices":[{"shop":"...","item":"...","price":2.5'+(ing.length?',"lines":[{"t":"...","price":0.4}]':',"kcal":330,"p":27,"c":15,"f":18')+'}]}'}`);
  p.one('lines:ln,miss:', 'lines:ln,mac:ln?null:ntMpMac(x),miss:');
  p.one('key="v2|"', 'key="v4|"'); // v4: key also carries each ingredient's full text (quantities), so old prices aren't reused
  p.one('open=O[0],setOpen=O[1];', 'open=O[0],setOpen=O[1],SO=React.useState("price"),so=SO[0],setSo=SO[1];');
  p.one('full=rows.filter(function(x){return!x.miss}),best=full[0]||rows[0],worst=full[full.length-1]||best,max=rows.length?Math.max.apply(null,rows.map(function(x){return x.price})):1,out=ntMpOut(f),ws=',
    'full=rows.filter(function(x){return!x.miss}),best=full[0]||rows[0],worst=full[full.length-1]||best,max=rows.length?Math.max.apply(null,rows.map(function(x){return x.price})):1,out=ntMpOut(f),hasMac=!ing.length&&rows.some(function(x){return x&&x.mac}),ws=');
  p.one('h("p",{className:"pc-note-top",role:"note"},"Prices are estimates and may differ in store."),',
    'h("p",{className:"pc-note-top",role:"note"},"Prices are estimates and may differ in store. Macros are estimates."),ing.length>0&&f.k>0&&h("p",{className:"pc-mac-top"},h("b",null,"One serving: "),ntMpMacTxt({k:f.k,p:f.p,c:f.c,f:f.f}),". The same at every shop."),');
  p.one('h("h3",{className:"pc-h"},(props.chosen?"Your week"',
    'hasMac&&h("div",{className:"pc-sort",role:"group","aria-label":"Sort shops"},[["price","Cheapest"],["p","Most protein"],["c","Lowest carbs"],["k","Lowest calories"]].map(function(o){return h("button",{key:o[0],type:"button",className:"rd-dp-chip"+(so===o[0]?" on":""),"aria-pressed":so===o[0],onClick:function(){setSo(o[0])}},o[1])})),h("h3",{className:"pc-h"},(props.chosen?"Your week"');
  p.one('", cheapest first. Tap a shop to see "', '(hasMac&&so!=="price"?(so==="p"?", most protein first":so==="c"?", lowest carbs first":", lowest calories first"):", cheapest first")+". Tap a shop to see "');
  p.one('h("div",{className:"pc-card pc-list"},rows.map(function(s,i){var on=open===s.shop,mine=props.chosen&&s.shop.toLowerCase()===String(props.chosen).toLowerCase();return h("div",{key:s.shop,className:"pc-row"+(i===0?" best":"")',
    'h("div",{className:"pc-card pc-list"},(hasMac&&so!=="price"?ntMpSort(rows,so):rows).map(function(s,i){var on=open===s.shop,mine=props.chosen&&s.shop.toLowerCase()===String(props.chosen).toLowerCase();return h("div",{key:s.shop,className:"pc-row"+(s===best?" best":"")');
  p.one('!ing.length&&s.item&&!props.chosen?" · "+s.item:"")),', '!ing.length&&s.item&&!props.chosen?" · "+s.item:""),s.mac&&h("small",{className:"pc-mac"},ntMpMacTxt(s.mac))),');
  p.one(':h("ul",{className:"pc-items"},h("li",null,h("span",null,s.item||String(f.n||"This food")),h("span",{className:"pc-ip"},m(s.price))))},',
    ':h(NtMpTable,{s:s,f:f,m:m})},');
  // Eating out > Find the cheapest meal: every place gets a Nearest button, like the other compare lists
  p.one('rows.map(function(x,i){return h("button",{key:x.n+x.where,type:"button",className:"rd-cheap-row",',
    'rows.map(function(x,i){return h("div",{key:x.n+x.where,className:"rd-cheap-rw"},h("button",{type:"button",className:"rd-cheap-row",');
  p.one(`h("b",{className:"rd-cheap-p"},m(x.price)))}),
   h("p",{className:"rd-cheap-note",role:"note"},h("b",null,"Estimated prices. "),"AI estimates, not live prices. Real prices vary by branch and offers.")`,
    `h("b",{className:"rd-cheap-p"},m(x.price))),x.where&&h(NtNear,{shop:x.where}))}),
   h("p",{className:"rd-cheap-note",role:"note"},h("b",null,"Estimated prices. "),"AI estimates, not live prices. Real prices vary by branch and offers.")`);
  p.one('function ntBdTotal(ln){',String.raw`// macros from one compare row; null when missing, negative or not adding up (kcal more than 15% off 4p+4c+9f, measured from 4p+4c+9f)
function ntMpMac(x){if(!x||[x.kcal,x.p,x.c,x.f].some(function(v){return v==null||v===""||typeof v==="boolean"}))return null;var k=Number(x.kcal),P=Number(x.p),C=Number(x.c),F=Number(x.f),e=4*P+4*C+9*F;if(![k,P,C,F].every(function(v){return isFinite(v)&&v>=0})||!(k>0)||!(e>0)||!isFinite(e)||Math.abs(k-e)>e*.15+1e-9)return null;return{k:Math.round(k),p:Math.round(P),c:Math.round(C),f:Math.round(F)}}
function ntMpMacTxt(x){return Math.round(x.k)+" kcal · "+Math.round(x.p)+"g protein · "+Math.round(x.c)+"g carbs · "+Math.round(x.f)+"g fat"}
function ntMpSort(rows,k){return rows.slice().sort(function(a,b){if(!a.mac!==!b.mac)return a.mac?-1:1;if(!a.mac)return a.price-b.price;var d=k==="p"?b.mac.p-a.mac.p:a.mac[k]-b.mac[k];return d||a.price-b.price})}
// "40 kcal more, 6g less protein": how a shop's version differs from the food the member opened
function ntMpDiff(x,f){if(!x||!(Number(f&&f.k)>0))return"";var dk=x.k-Math.round(f.k),dp=x.p-Math.round(Number(f.p)||0),o=[];o.push(dk?Math.abs(dk)+" kcal "+(dk>0?"more":"less"):"same calories");if(f.p!=null)o.push(dp?Math.abs(dp)+"g "+(dp>0?"more":"less")+" protein":"same protein");return o.join(", ")}
function NtMpTable(pr){var h=React.createElement,s=pr.s,f=pr.f||{},x=s.mac,has=!!(x&&Number(f.k)>0),
 d=function(a,b,u){if(b==null||b==="")return"";var v=Math.round(a)-Math.round(Number(b));return v?(v>0?"+":"−")+Math.abs(v)+u:"same"},
 L=[["Calories","k",f.k," kcal"],["Protein","p",f.p,"g"],["Carbs","c",f.c,"g"],["Fat","f",f.f,"g"]];
 return h("div",{className:"pc-tbl"},h("p",{className:"pc-tbl-n"},s.item||String(f.n||"This food")),
  h("table",null,h("thead",null,h("tr",null,h("th",{scope:"col"},h("span",{className:"pc-sr"},"Per serving")),h("th",{scope:"col"},"At "+s.shop),has&&h("th",{scope:"col"},"Vs yours"))),
   h("tbody",null,L.map(function(r){return h("tr",{key:r[1]},h("th",{scope:"row"},r[0]),h("td",null,x?Math.round(x[r[1]])+r[3]:"–"),has&&h("td",null,d(x[r[1]],r[2],r[3])))}),
    h("tr",{className:"pc-tbl-p"},h("th",{scope:"row"},"Price"),h("td",null,pr.m(s.price)),has&&h("td",null,"")))),
  has?h("p",{className:"pc-tbl-d"},"Closest match: ",ntMpDiff(x,f),"."):!x&&h("p",{className:"pc-tbl-d"},"Macros weren’t clear for this shop, so only the price is shown."))}
function ntBdTotal(ln){`);
  p.css(`#root .pc-mac{display:block;margin-top:2px;font-size:12px;color:#55685b;font-weight:600}
#root .pc-mac-top{margin:0 0 10px;padding:10px 12px;border-radius:12px;background:#EEF6E6;font-size:13px;color:#0E351D}
#root .pc-sort{display:flex;gap:6px;overflow-x:auto;margin:4px 0 10px;padding-bottom:2px;scrollbar-width:none}
#root .pc-sort::-webkit-scrollbar{display:none}
#root .pc-sort .rd-dp-chip{flex:0 0 auto;white-space:nowrap}
#root .pc-tbl{padding:4px 14px 12px}
#root .pc-tbl-n{margin:0 0 6px;font-weight:700;font-size:14px;color:#0E351D}
#root .pc-tbl table{width:100%;border-collapse:collapse;font-size:13.5px}
#root .pc-tbl th,#root .pc-tbl td{padding:7px 4px;text-align:right;border-bottom:1px solid #ECEFE8;font-variant-numeric:tabular-nums}
#root .pc-tbl th:first-child{text-align:left;font-weight:600;color:#55685b}
#root .pc-tbl thead th{font-size:12px;color:#55685b;font-weight:700}
#root .pc-tbl-p td,#root .pc-tbl-p th{font-weight:800;color:#0E351D;border-bottom:0}
#root .pc-tbl-d{margin:8px 0 0;font-size:12.5px;color:#55685b}
#root .pc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}`);
};
