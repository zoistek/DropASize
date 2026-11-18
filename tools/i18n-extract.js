// Lists candidate UI strings from the app so they can be translated. Run: node tools/i18n-extract.js > out.json
const fs = require('fs');
const h = fs.readFileSync('web/index.html', 'utf8');
const app = h.slice(h.indexOf('id="nt-app"'));
const gate = fs.readFileSync('web/gate.js', 'utf8');
const set = new Map();
for (const src of [app, gate]) {
  const re = /(['"`])((?:\\.|(?!\1)[^\\\n])*)\1/g; let m;
  while ((m = re.exec(src))) {
    let s = m[2];
    if (m[1] === '`' && s.includes('${')) continue;
    s = s.replace(/\\u([0-9a-fA-F]{4})/g, (_, x) => String.fromCharCode(parseInt(x, 16))).replace(/\\x([0-9a-fA-F]{2})/g, (_, x) => String.fromCharCode(parseInt(x, 16))).replace(/\\n/g, '\n').replace(/\\(['"\\])/g, '$1').trim();
    if (/<\/?[a-z][^>]*>/.test(s)) { // HTML string: its text pieces are what shows on screen
      for (let p of s.split(/<[^>]*>/)) { p = p.replace(/&nbsp;/g, '\u00A0').replace(/&amp;/g, '&').replace(/&rsquo;/g, '\u2019').replace(/&middot;/g, '\u00B7').trim(); if (p.length > 1 && /[A-Za-z]{2}/.test(p) && /^[A-Z0-9£$%+\-(“"']/.test(p) && !/[{};=]|\.\w+\(/.test(p)) set.set(p, 1); }
      continue;
    }
    if (s.length < 2 || s.length > 300) continue;
    if (!/[A-Za-z]{2}/.test(s) || !/^[A-Z0-9£$%+\-(“"']/.test(s)) continue; // UI text starts capitalised
    if (/^[A-Z_]+$/.test(s) && s.length > 3) continue; // constants
    if (/[{};<>=]|\.\w+\(|https?:|^[a-z-]+:|\/\/|^#|px\b|rgba?\(|var\(--/.test(s)) continue;
    if (/^[A-Z][a-zA-Z]+$/.test(s) && /[a-z][A-Z]/.test(s)) continue; // CamelCase identifiers
    set.set(s, (set.get(s) || 0) + 1);
  }
}
const list = [...set.keys()].sort();
console.log(JSON.stringify(list, null, 0));
console.error(list.length, 'strings,', list.join('').length, 'chars');
