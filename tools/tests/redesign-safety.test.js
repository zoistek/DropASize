// 003 redesign: a render error in one tab must not blank the whole app, and the redesign must not touch native start-up.
const fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('web/index.html','utf8');
assert(/class NtSafe extends React\.Component\{[^\n]*getDerivedStateFromError/.test(html),'tab error boundary exists');
for(const c of ['Da,{go:n}','CoachMeals,null','na,{go:n}','NtEatOut,null','qi,null','Fi,null','Ja,null','Oi,{go:n}'])
  assert(html.includes('React.createElement(NtSafe,{key:')&&new RegExp('NtSafe,\\{key:"[^"]*(\\\\"[^"]*)*"\\},React\\.createElement\\('+c.replace(/[{}(),]/g,'\\$&')).test(html),'tab wrapped in error boundary: '+c);
assert(fs.readFileSync('web/appHtml.js','utf8').includes('class NtSafe'),'Android bundle rebuilt with the boundary');
console.log('Redesign safety: ok');
// AI food photos: every built-in recipe id has a photo file, served from a pinned commit.
{const ids=[...html.matchAll(/\{id:"([A-Z]{2,3}\d{2,3})",cu:"/g),...html.matchAll(/\{id:"([a-z0-9-]+)",n:"[^"]+",e:"[^"]*",meal:/g)].map(m=>m[1]);
 assert(ids.length>=132,'recipes found');for(const id of ids)assert(fs.existsSync('web/photos/'+id+'.jpg'),'photo for '+id);
 assert(/function ntImg\(id\)\{return id&&NT_PHOTOS\.has\(id\)\?"https:\/\/jzctsfvowmuowfxaiayy\.supabase\.co\/storage\/v1\/object\/public\/recipe-images\/builtin\/"/.test(html),'photos served from Supabase Storage');}
console.log('Recipe photos: ok');
