// AI food photos (web/photos/<recipe id>.jpg, served from the public repo via jsDelivr at a fixed commit). Missing/offline/not loaded yet -> the old icon shows.
const fs = require('fs'), path = require('path');
module.exports = (p) => {
  const dir = path.join(__dirname, '../../web/photos');
  const ids = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.jpg')).map(f => f.slice(0, -4)) : [];
  const base = fs.readFileSync(path.join(__dirname, 'photo-base.txt'), 'utf8').trim();
  const at = p.html.indexOf('class NtSafe extends React.Component'); if (at < 0) throw new Error('rd 80: NtSafe missing');
  p.html = p.html.slice(0, at) + 'var NT_PHOTOS=new Set(' + JSON.stringify(ids) + '),NT_IMG={};function ntImg(id){return id&&NT_PHOTOS.has(id)?' + JSON.stringify(base) + '+id+".jpg":""}function ntPhoto(id){var u=ntImg(id);return u?ntImgOk(u,id):""}' +
    // the URL is only handed out once the image has loaded; until then (or if it fails) the icon stays. On load, slots already on screen get the photo.
    'function ntImgOk(u,id){var st=NT_IMG[u];if(st===2)return u;if(!st&&typeof Image=="function"){NT_IMG[u]=1;var im=new Image();im.onload=function(){NT_IMG[u]=2;[].forEach.call(document.querySelectorAll("[data-img]"),function(el){if(el.getAttribute("data-img")===id&&!el.style.backgroundImage)el.style.backgroundImage="url(\'"+u+"\')"})};im.onerror=function(){delete NT_IMG[u]};im.src=u}return""}function ntImgS(id){var u=ntPhoto(id);return u?{backgroundImage:"url(\\""+u+"\\")"}:null}\n' + p.html.slice(at);
  // coach meals: photo slots carry the recipe id
  p.all('"data-photo":w.id', '"data-photo":w.id,"data-img":w.id,style:typeof ntImgS=="function"?ntImgS(w.id):null', 4);
  // Recipes tab cards + daily pick: use the recipe's own img, else the AI photo
  for (const v of ['t', 'I']) {
    const s = 'className:"rd-photo rd-rec-' + (v === 't' ? 'ph' : 'pph') + '","data-photo":', i = p.html.indexOf(s); if (i < 0) throw new Error('rd 80: slot ' + v);
    const e = p.html.indexOf('"\\u{1F37D}\\uFE0F")', i); if (e < 0) throw new Error('rd 80: slot end ' + v);
    p.html = p.html.slice(0, i) + p.html.slice(i, e).replace(s, s.replace('"data-photo":', '"data-img":' + v + '.id,"data-photo":')).split(v + '.img').join('(' + v + '.img||(typeof ntPhoto=="function"?ntPhoto(' + v + '.id):""))') + p.html.slice(e);
  }
  p.css('#root .rd-photo[style*="background-image"]{background-size:cover;background-position:center;font-size:0}\n#root .rd-photo[style*="background-image"]>span[aria-hidden],#root .rd-photo[style*="background-image"]>svg{display:none}');
};
