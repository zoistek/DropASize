// 98-lazy-photos: recipe photos (ntPhoto / [data-img] backgrounds) only download when their tile is near the viewport,
// and an open recipe detail re-renders as soon as its photo arrives (it used to keep the emoji until reopened).
// No IntersectionObserver -> old eager behaviour. The hue/emoji placeholder stays until the photo has loaded (no layout shift).
module.exports = (p) => {
  p.one('NT_IMG={},NT_LIB_PH={};', 'NT_IMG={},NT_LIB_PH={},NT_WANT={},NT_DID="",NT_FAIL={};');
  // ntImgOk no longer starts a download from render; it remembers the URL and ntImgGo fetches it when asked.
  // A failed photo re-arms its tiles (3s later, at most 3 tries) so it retries once it is near the screen again.
  p.span('function ntImgOk(u,id){', 'im.onerror=function(){delete NT_IMG[u]};im.src=u}return""}',
    'function ntImgOk(u,id){if(NT_IMG[u]===2)return u;NT_WANT[id]=u;NT_IO||ntImgGo(id);return""}' +
    'function ntImgGo(id){var u=NT_WANT[id]||ntImg(id);if(!u||NT_IMG[u]||typeof Image!="function")return;NT_IMG[u]=1;var im=new Image();im.decoding="async";' +
    'im.onload=function(){NT_IMG[u]=2;[].forEach.call(document.querySelectorAll("[data-img]"),function(el){if(el.getAttribute("data-img")===id&&!el.style.backgroundImage)el.style.backgroundImage="url(\'"+u+"\')"});' +
    'try{window.dispatchEvent(new CustomEvent("nt-img",{detail:id}))}catch(e){}};im.onerror=function(){delete NT_IMG[u];NT_IO&&(NT_FAIL[u]=(NT_FAIL[u]||0)+1)<3&&setTimeout(function(){[].forEach.call(document.querySelectorAll("[data-img]"),function(el){el.getAttribute("data-img")===id&&NT_IO.observe(el)})},3000)};im.src=u}' +
    // any [data-img] element (added, or its id changed) is watched; the photo is requested once it comes within 300px of the screen
    'var NT_IO=typeof IntersectionObserver=="function"&&typeof MutationObserver=="function"?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){NT_IO.unobserve(e.target);ntImgGo(e.target.getAttribute("data-img"))}})},{rootMargin:"300px"}):null;' +
    'if(NT_IO){var ntIoScan=function(n){if(n.nodeType!==1)return;n.hasAttribute("data-img")&&NT_IO.observe(n);[].forEach.call(n.querySelectorAll("[data-img]"),function(el){NT_IO.observe(el)})};' +
    'new MutationObserver(function(ms){ms.forEach(function(m){m.type==="attributes"?ntIoScan(m.target):[].forEach.call(m.addedNodes,ntIoScan)})}).observe(document.documentElement,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["data-img"]});ntIoScan(document.documentElement)}');

  // Recipes "row" tile: watch it too, so its photo loads lazily (it was the only photo tile without data-img)
  p.one('React.createElement("span",{className:"rd-tile rd-photo","aria-hidden":"true",style:f.img?',
    'React.createElement("span",{className:"rd-tile rd-photo","aria-hidden":"true","data-img":f.id,style:f.img?');

  // recipe detail: fetch its photo now, and re-render when it lands
  p.one('if(l){const k=l,', 'if(l){NT_DID=l.id;ntImgGo(l.id);const k=l,');
  p.one('function na({go:t}={}){typeof ntRecLibSync=="function"&&ntRecLibSync();const[,ntRL]=p(0);',
    'function na({go:t}={}){typeof ntRecLibSync=="function"&&ntRecLibSync();const[,ntRL]=p(0);ye(()=>{const f=ev=>{ev.detail&&ev.detail===NT_DID&&ntRL(x=>x+1)};window.addEventListener("nt-img",f);return()=>window.removeEventListener("nt-img",f)},[]);');
};
