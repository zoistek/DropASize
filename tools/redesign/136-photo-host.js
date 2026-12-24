// Built-in food photos load from Supabase Storage (recipe-images/builtin), not the GitHub repo, so the repo can be private.
const fs = require('fs'), path = require('path');
module.exports = (p) => {
  const base = fs.readFileSync(path.join(__dirname, 'photo-base.txt'), 'utf8').trim();
  const re = /https:\/\/cdn\.jsdelivr\.net\/gh\/zoistek\/DropASize@[0-9a-f]{40}\/web\/photos\//g;
  if (!re.test(p.html) && p.html.indexOf(base) < 0) throw new Error('rd 136: photo base missing');
  p.html = p.html.replace(re, base);
};
