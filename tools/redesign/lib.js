// Helpers for the 003 tab-redesign patches (tools/redesign/NN-name.js). Every edit must hit an exact, unique anchor.
function count(h, a) { return h.split(a).length - 1; }
exports.patcher = (html, tag) => {
  const api = {
    html,
    // replace exactly one occurrence
    one(a, b) { const n = count(api.html, a); if (n !== 1) throw new Error(tag + ': want 1 match, got ' + n + ' for: ' + String(a).slice(0, 90)); api.html = api.html.replace(a, () => b); },
    // replace every occurrence; `want` = expected count (optional)
    all(a, b, want) { const n = count(api.html, a); if (!n || (want && n !== want)) throw new Error(tag + ': want ' + (want || '>0') + ' matches, got ' + n + ' for: ' + String(a).slice(0, 90)); api.html = api.html.split(a).join(b); },
    // replace from `start` (unique) up to and including the first `end` after it
    span(start, end, b) { const n = count(api.html, start); if (n !== 1) throw new Error(tag + ': span start want 1, got ' + n + ': ' + start.slice(0, 90)); const i = api.html.indexOf(start), j = api.html.indexOf(end, i + start.length); if (j < 0) throw new Error(tag + ': span end not found: ' + end.slice(0, 90)); api.html = api.html.slice(0, i) + b + api.html.slice(j + end.length); },
    // end index (exclusive) of the call that opens at `i` (i points at the "(" or before it): skips strings/templates
    callEnd(i) { const h = api.html; i = h.indexOf('(', i); let d = 0, q = null, tpl = [];
      for (let k = i; k < h.length; k++) { const c = h[k];
        if (q) { if (c === '\\') { k++; continue; } if (q === '`' && c === '$' && h[k + 1] === '{') { tpl.push(d); q = null; k++; d++; continue; } if (c === q) q = null; continue; }
        if (c === '"' || c === "'" || c === '`') { q = c; continue; }
        if (c === '(' || c === '{' || c === '[') d++; else if (c === ')' || c === '}' || c === ']') { d--; if (tpl.length && d === tpl[tpl.length - 1] && c === '}') { tpl.pop(); q = '`'; continue; } if (d === 0) return k + 1; } }
      throw new Error(tag + ': unbalanced call at ' + i); },
    // append CSS at the end of the main app stylesheet (after the calm polish layer, so it wins ties)
    css(text) { const m = api.html.indexOf('/* calm polish 002 */'); if (m < 0) throw new Error('calm polish marker missing'); const e = api.html.indexOf('</style>', m); api.html = api.html.slice(0, e) + '/* ' + tag + ' */\n' + text + '\n' + api.html.slice(e); },
  };
  return api;
};
exports.applied = (html, tag) => html.includes('/* ' + tag + ' */');
