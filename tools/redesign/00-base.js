// Shared rd- design classes (from the approved mockups) + a per-tab error boundary so one broken tab can't blank the app.
module.exports = (p) => {
  p.css(`#root{--rd-bg:#F3F6F1;--rd-ink:#0E351D;--rd-text:#0F2418;--rd-mut:#66706A;--rd-brand:#5DBC01;--rd-soft:#EEF8E3;--rd-fill:#EEF2EA;--rd-line:#E6EAE3;--rd-link:#2F7308}
#root .rd-h1{font-size:30px;font-weight:800;letter-spacing:-.02em;color:#0E351D;line-height:1.15;margin:0}
#root .rd-label{font-size:13px;font-weight:700;color:#66706A}
#root .rd-sh{display:flex;justify-content:space-between;align-items:baseline;margin:28px 0 12px}
#root .rd-sh b,#root .rd-sh h2,#root .rd-sh h3{font-size:19px;font-weight:800;color:#0E351D;margin:0}
#root .rd-link{font-size:13px;font-weight:700;color:#2F7308;background:none;border:0;padding:8px 0;cursor:pointer;font-family:inherit;text-decoration:none}
#root .rd-card{background:#fff;border-radius:20px;padding:18px;margin:0 0 12px}
#root .rd-ink{background:#0E351D;color:#fff}
#root .rd-ink .rd-mut{color:rgba(255,255,255,.72)}
#root .rd-soft{background:#EEF8E3}
#root .rd-num{font-size:44px;font-weight:800;letter-spacing:-.03em;color:#0E351D;line-height:1}
#root .rd-mut{color:#66706A}#root .rd-sm{font-size:13px}
#root .rd-title{font-size:15px;font-weight:700;color:#0F2418}
#root .rd-btn{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 20px;border-radius:999px;background:#5DBC01;color:#0E351D;font-weight:800;font-size:15px;border:0;width:100%;cursor:pointer;font-family:inherit}
#root .rd-btn.soft{background:#EEF2EA}#root .rd-btn.sm{min-height:40px;font-size:13.5px;width:auto;padding:0 16px}
#root .rd-add{width:40px;height:40px;border-radius:999px;background:#EEF2EA;display:grid;place-items:center;font-size:20px;color:#0E351D;flex:none;border:0;cursor:pointer;padding:0;font-family:inherit}
#root .rd-add.done{background:#5DBC01}
#root .rd-row{display:flex;align-items:center;gap:14px;padding:12px 0;width:100%;background:none;border:0;text-align:left;font-family:inherit;color:inherit}
#root .rd-row+.rd-row{border-top:1px solid #E6EAE3}
#root .rd-tile{width:56px;height:56px;border-radius:16px;background:#EEF8E3;display:grid;place-items:center;flex:none;color:#0E351D;overflow:hidden}
#root .rd-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}#root .rd-chips::-webkit-scrollbar{display:none}
#root .rd-chip{flex:none;min-height:40px;padding:0 14px;border-radius:999px;background:#fff;font-size:13.5px;font-weight:700;color:#0F2418;border:0;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:6px}
#root .rd-chip.on{background:#0E351D;color:#fff}
#root .rd-seg{display:flex;background:#E7ECE3;border-radius:14px;padding:3px}
#root .rd-seg button{flex:1;min-height:38px;border:0;background:none;border-radius:11px;font-size:13.5px;font-weight:700;color:#66706A;cursor:pointer;font-family:inherit}
#root .rd-seg button.on{background:#fff;color:#0E351D;box-shadow:0 1px 3px rgba(15,36,24,.12)}
#root .rd-tabs{display:flex;gap:22px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid #E6EAE3;margin-bottom:16px}#root .rd-tabs::-webkit-scrollbar{display:none}
#root .rd-tabs button{flex:none;background:none;border:0;border-bottom:2.5px solid transparent;padding:10px 0 9px;font-size:14.5px;font-weight:700;color:#66706A;cursor:pointer;font-family:inherit;margin-bottom:-1px}
#root .rd-tabs button.on{color:#0E351D;border-bottom-color:#5DBC01}
#root .rd-photo{background:#EEF8E3;display:grid;place-items:center;color:#0E351D;overflow:hidden;background-size:cover;background-position:center}
#root .rd-bar{height:6px;border-radius:99px;background:#E3E9DE;overflow:hidden}#root .rd-bar>i{display:block;height:100%;background:#5DBC01;border-radius:99px}
#root .rd-scrim{position:fixed;inset:0;background:rgba(15,36,24,.4);z-index:90}
#root .rd-sheet{position:fixed;left:0;right:0;bottom:0;max-height:88vh;overflow:auto;background:#fff;border-radius:24px 24px 0 0;z-index:91;padding:8px 20px calc(24px + env(safe-area-inset-bottom,0px))}
#root .rd-sheet:before{content:"";display:block;width:40px;height:4px;border-radius:9px;background:#D8DED4;margin:0 auto 14px}
#root .rd-safe{text-align:center;display:grid;gap:12px;justify-items:center}`);
  // Error boundary: a render error in one tab shows a small card instead of a blank app.
  const sw = 't==="today"&&React.createElement(Da,{go:n})';
  const at = p.html.indexOf(sw); if (at < 0 || p.html.indexOf(sw, at + 1) >= 0) throw new Error('rd 00-base: tab switch anchor');
  const end = p.html.indexOf('t==="photos"&&React.createElement(ji,null)', at); if (end < 0) throw new Error('rd 00-base: switch end');
  const re = /(\(t==="coach"\|\|t==="plan"\)|t==="[a-z]+")&&React\.createElement\(/g; re.lastIndex = at;
  const hits = []; let m; while ((m = re.exec(p.html)) && m.index <= end) hits.push([m.index + m[1].length + 2, m[1]]);
  const seen = {}; for (const h of hits) { seen[h[1]] = (seen[h[1]] || 0) + 1; if (seen[h[1]] > 1) h[1] += "#" + seen[h[1]]; } // unique keys: same-key siblings leave stale tab content
  for (const [s, key] of hits.reverse()) { const e = p.callEnd(s); p.html = p.html.slice(0, s) + 'React.createElement(NtSafe,{key:' + JSON.stringify(key) + '},' + p.html.slice(s, e) + ')' + p.html.slice(e); }
  if (hits.length < 15) throw new Error('rd 00-base: wrapped only ' + hits.length);
  const sc = p.html.lastIndexOf('<script', at), gt = p.html.indexOf('>', sc) + 1;
  p.html = p.html.slice(0, gt) + '\nclass NtSafe extends React.Component{constructor(q){super(q);this.state={err:null}}static getDerivedStateFromError(err){return{err}}render(){return this.state.err?React.createElement("div",{className:"rd-card rd-safe",role:"alert"},React.createElement("b",{className:"rd-title"},"This page didn\\u2019t load."),React.createElement("button",{className:"rd-btn sm",onClick:()=>this.setState({err:null})},"Try again")):this.props.children}}\n' + p.html.slice(gt);
};
