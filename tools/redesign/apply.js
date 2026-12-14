// node tools/redesign/apply.js [file=web/index.html] [names...]  -> applies tools/redesign/NN-*.js patches in order (skips ones already applied)
const fs = require('fs'), path = require('path'), { patcher, applied } = require('./lib');
const [file = path.join(__dirname, '../../web/index.html'), ...only] = process.argv.slice(2);
let html = fs.readFileSync(file, 'utf8');
const names = fs.readdirSync(__dirname).filter(f => /^\d\d-.*\.js$/.test(f)).map(f => f.slice(0, -3)).sort().filter(n => !only.length || only.some(o => n.startsWith(o)));
for (const n of names) {
  const tag = 'rd ' + n;
  if (applied(html, tag)) { console.log('skip', n); continue; }
  const api = patcher(html, tag); require('./' + n)(api); if (!applied(api.html, tag)) api.css('');
  html = api.html; console.log('applied', n);
}
fs.writeFileSync(file, html);
