// 97 Compact calorie card (Today): the 260px arc becomes a 100px ring on the left with kcal left inside,
// macros stacked on the right, eaten / target as one line at the top next to the edit-goals pencil.
// Pattern from BitePal, Cal AI and Bevel on Mobbin (small ring beside the number and macro bars, one row).
module.exports = (p) => {
  const E = 'React.createElement';
  const ARC = 'M34.7 185 A110 110 0 1 1 225.3 185';
  // ring instead of the open arc (same Oe percentage, same eaten>0 rule)
  p.one(`${E}("svg",{width:260,height:200,viewBox:"0 0 260 200","aria-hidden":"true"},${E}("path",{d:"${ARC}",fill:"none",stroke:"#E3E9DE",strokeWidth:16,strokeLinecap:"round"}),V>0&&${E}("path",{d:"${ARC}",fill:"none",stroke:"#5DBC01",strokeWidth:16,strokeLinecap:"round",pathLength:100,strokeDasharray:Oe+" 100"}))`,
    `${E}("svg",{width:100,height:100,viewBox:"0 0 100 100","aria-hidden":"true"},${E}("circle",{cx:50,cy:50,r:44,fill:"none",stroke:"#E3E9DE",strokeWidth:9}),V>0&&${E}("circle",{className:"rd-ring-v",cx:50,cy:50,r:44,fill:"none",stroke:"#5DBC01",strokeWidth:9,strokeLinecap:"round",pathLength:100,strokeDasharray:Oe+" 100",transform:"rotate(-90 50 50)"}))`);
  // over-target flag on the card (ring + number turn warn orange)
  p.one(`${E}("div",{className:"rd-card rd-today-hero"},${E}("button",{type:"button",className:"rd-goals-edit"`,
    `${E}("div",{className:"rd-card rd-today-hero"+(O?" over":"")},${E}("button",{type:"button",className:"rd-goals-edit"`);

  p.css(`#root .rd-today-hero{display:grid;grid-template-columns:100px minmax(0,1fr);column-gap:18px;align-items:center;padding:12px 16px 4px}
#root .rd-today-hero>.rd-today-feet{grid-column:1/-1;grid-row:1}
#root .rd-today-hero>.rd-today-arc{grid-column:1;grid-row:2}
#root .rd-today-hero>.rd-today-macros{grid-column:2;grid-row:2}
#root .rd-today-hero>.rd-today-acts,#root .rd-today-hero>.rd-today-link{grid-column:1/-1}
#root .rd-today-hero .rd-goals-edit{top:6px;right:6px;width:44px;height:44px;background:none}
#root .rd-today-hero .rd-goals-edit svg{width:18px;height:18px;padding:9px;box-sizing:content-box;border-radius:999px;background:#F3F6F1}
#root .rd-today-feet{justify-content:flex-start;align-items:baseline;gap:16px;padding:0 44px 0 0;margin:0 0 10px;min-height:32px;align-content:center;flex-wrap:wrap;text-align:left}
#root .rd-today-feet div{width:auto;display:flex;align-items:baseline;gap:5px}
#root .rd-today-feet b{display:inline;font-size:16px}
#root .rd-today-feet span{font-size:12.5px}
#root .rd-today-arc{width:100px;margin:0}
#root .rd-today-arc svg{width:100px;height:100px}
#root .rd-today-arc-c{top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;align-items:center}
#root .rd-today-arc-c .rd-num{font-size:22px;line-height:1.05;letter-spacing:-.02em}
#root .rd-today-arc-c .rd-mut{font-size:11.5px;margin-top:2px;line-height:1.2}
#root .rd-today-hero.over .rd-ring-v{stroke:#C2410C}
#root .rd-today-hero.over .rd-today-arc-c .rd-num{color:#C2410C}
#root .rd-today-macros{display:flex;flex-direction:column;gap:7px;margin:0;padding:0;border:0}
#root .rd-today-macros>div{display:grid;grid-template-columns:auto 1fr;align-items:baseline;column-gap:6px}
#root .rd-today-macros span{font-size:12px;color:#0E351D}
#root .rd-today-macros b{margin:0;text-align:right;font-size:12.5px}
#root .rd-today-macros b small{font-size:11px}
#root .rd-today-macros .rd-bar{grid-column:1/-1;height:4px;margin-top:3px}
#root .rd-today-acts{margin-top:14px}
#root .rd-today-acts .rd-btn{height:44px;min-height:44px;font-size:14.5px}
#root .rd-today-link{margin-top:12px;padding:10px 0 8px}`);
};
