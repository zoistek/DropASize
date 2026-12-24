// DropASize v2 (README step 5): new Shop home. Calorie card, diet line, "What would you like to eat?" search (opens
// Quick picks with what was typed), Plan my meals (Week), Meals for you (My day), Quick picks (Picks > Single picks),
// My plans & shopping lists (Saved + Food > Lists), and Create recipe / Create food at the bottom. The old segment bar
// becomes a back bar; Takeaway moved to Eating out (qi({mode:"takeaway"}) renders it there, without the back bar).
const fs = require('fs'), path = require('path');
const b64 = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, 'img', f)).toString('base64');
module.exports = (p) => {
  p.one('function qi(){const[t,n]=p("shop"),', 'function qi(qp){qp=qp||{};const[t,n]=p(qp.mode||"home"),');
  p.one('return React.createElement("div",{className:"rd-shop-root"},',
    'if(t==="home")return React.createElement(NtShopHome,{go:(m,sub,q)=>{n(m),v(null),w(""),sub&&R(sub),q&&s(q)}});return React.createElement("div",{className:"rd-shop-root"},');
  p.one('React.createElement("div",{className:"rd-seg ntc-seg rd-eo-modes",role:"tablist"},[{id:"myday",label:"My day"},{id:"shop",label:"Picks"},{id:"takeaway",label:"Takeaway"},{id:"weekshop",label:"Week"},{id:"savedbuilds",label:"Saved"}].map(D=>React.createElement("button",{key:D.id,onClick:()=>{n(D.id),v(null),w("")},role:"tab","aria-selected":t===D.id,className:t===D.id?"on":""},D.label)))',
    '!qp.mode&&React.createElement(NtBackBar,{label:"Shop",title:{myday:"Meals for you",shop:O==="picks"?"Quick picks":"My whole day",weekshop:"Plan my meals",savedbuilds:"My plans & lists",takeaway:"What should I order?"}[t]||"",onBack:()=>{n("home"),v(null),w("")}})');
  p.one('t==="savedbuilds"&&React.createElement(NtSavedBuilds,null)',
    't==="savedbuilds"&&React.createElement(React.Fragment,null,React.createElement("div",{className:"nv-links"},React.createElement("button",{type:"button",className:"nv-lrow",onClick:()=>window.ntGoFood("lists")},React.createElement("span",{className:"nv-ti blue"},ntNvI("list",20)),React.createElement("span",{className:"nv-lt"},React.createElement("b",null,"Shopping lists"),React.createElement("small",null,"Your lists, ready to tick off")),React.createElement("span",{className:"nv-chev","aria-hidden":"true"},"›"))),React.createElement(NtSavedBuilds,null))');
  // a typed search becomes the "What are you after?" choice
  p.one('"high protein snacks"],onChange:s}', '"high protein snacks"].concat(["high protein, low calorie","high protein ready meals","low carb options","healthy breads & wraps","grab-and-go lunches","high protein snacks"].indexOf(i)<0&&i?[i]:[]),onChange:s}');
  p.one('function qi(qp){', String.raw`function NtShopHome(pr){var h=React.createElement,go=pr.go,Q=React.useState(""),q=Q[0],setQ=Q[1],
 row=function(ic,tone,t,s,f){return h("button",{type:"button",className:"nv-lrow",onClick:f},h("span",{className:"nv-ti "+tone},ntNvI(ic,20)),h("span",{className:"nv-lt"},h("b",null,t),h("small",null,s)),h("span",{className:"nv-chev","aria-hidden":"true"},"›"))};
 return h("div",{className:"nv"},h(NtKcalCard,null),h(NtDietLine,null),
  h("section",{className:"nv-intent","aria-label":"Search supermarket food"},h("h2",null,"What would you like to eat?"),
   h("form",{className:"nv-search",role:"search",onSubmit:function(e){e.preventDefault();var v=q.trim();v&&go("shop","picks",v.slice(0,60))}},ntNvI("search",18),
    h("input",{type:"search",value:q,placeholder:"Search supermarket food","aria-label":"Search supermarket food",enterKeyHint:"search",onChange:function(e){setQ(e.target.value.slice(0,60))}}),
    h("button",{type:"submit",className:"nv-go","aria-label":"Find foods",disabled:!q.trim()},"→"))),
  h("div",{className:"nv-sec"},h("h2",null,"Shop & plan")),
  h("button",{type:"button",className:"nv-plan",onClick:function(){go("weekshop")}},h("span",{className:"nv-plan-t"},h("small",null,"✧ Smart planning"),h("b",null,"Plan my meals"),h("span",null,"Today or up to 7 days"),h("em",null,"Create plan →")),h("span",{className:"nv-plan-ph","aria-hidden":"true"})),
  h("div",{className:"nv-links"},row("dining","sand","Meals for you","Closest to your profile and daily goal",function(){go("myday")}),row("basket","sage","Quick picks","Find suitable supermarket products",function(){go("shop","picks")}),row("list","blue","My plans & shopping lists","Saved meals and grocery lists",function(){go("savedbuilds")})),
  h(NtMakeRow,null))}
function qi(qp){`);
  p.css(`#root .nv-plan{display:flex;align-items:stretch;width:100%;padding:0;border:0;border-radius:20px;overflow:hidden;background:#E9F3DE;text-align:left;font-family:inherit;color:#0E351D;cursor:pointer;min-height:134px}
#root .nv-plan-t{width:56%;display:flex;flex-direction:column;gap:4px;padding:16px 8px 16px 16px;position:relative;z-index:1}
#root .nv-plan-t small{font-size:11.5px;font-weight:700;color:#2F7308}
#root .nv-plan-t b{font-size:20px;font-weight:800;letter-spacing:-.4px}
#root .nv-plan-t span{font-size:12.5px;color:#3E5A3A}
#root .nv-plan-t em{font-style:normal;font-size:13px;font-weight:800;margin-top:8px}
#root .nv-plan-ph{flex:1;position:relative;background:url(${b64('bowl.jpg')}) right center/auto 112% no-repeat}
#root .nv-plan-ph:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#E9F3DE 0%,#E9F3DE00 40%)}
#root .nv .rd-mk-row{margin-top:4px}`);
};
