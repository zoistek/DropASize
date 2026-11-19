/* DropASize languages: flag picker + on-screen translation from web/i18n/*.json (inlined by build.js as NT_LANG_DICT).
   Only text node values and a few attributes are changed, never elements, so React keeps working. */
(function(){
  /* Switched off for now: no flag button, no translation, app stays in English. Set to true to bring it back
     (build.js only inlines the dictionaries when this is true). */
  var NT_LANG_ON=false;
  if(!NT_LANG_ON){window.ntLang=function(){return 'en'};return}
  var DICT=window.NT_LANG_DICT||{};
  /* SVG flags: emoji flags don't render on Windows. */
  function svg(b){return '<svg viewBox="0 0 30 20" width="26" height="18" aria-hidden="true" style="border-radius:3px;vertical-align:middle;box-shadow:0 0 0 1px rgba(0,0,0,.12)">'+b+'</svg>'}
  var GB=svg('<rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" stroke-width="1.5"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6"/><path d="M15 0V20M0 10H30" stroke="#C8102E" stroke-width="3.5"/>');
  var IN=svg('<rect width="30" height="20" fill="#fff"/><rect width="30" height="6.67" fill="#FF9933"/><rect y="13.33" width="30" height="6.67" fill="#138808"/><circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width=".8"/>');
  var ES=svg('<rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/>');
  var FR=svg('<rect width="30" height="20" fill="#fff"/><rect width="10" height="20" fill="#0055A4"/><rect x="20" width="10" height="20" fill="#EF4135"/>');
  var LANGS=[['en',GB,'English'],['hi',IN,'हिन्दी'],['gu',IN,'ગુજરાતી'],['es',ES,'Español'],['fr',FR,'Français']];
  var ATTRS=['placeholder','aria-label','title'];
  var lang='en';try{lang=localStorage.getItem('nt:lang')||'en'}catch(e){}
  if(!DICT[lang])lang='en';
  var orig=new WeakMap(),mine=new WeakMap(); // English source / value we last wrote, per text node
  function skip(el){return !el||el.closest&&el.closest('script,style,textarea,[contenteditable=true],#nt-lang')}
  function tr(en){var d=DICT[lang],k=en.trim();if(!d||!k)return en;var t=d[k];return t?en.replace(k,t):en}
  function doText(n){
    if(skip(n.parentElement))return;
    var v=n.nodeValue;
    if(mine.get(n)!==v)orig.set(n,v); // React (or anyone) wrote new English
    var out=tr(orig.get(n));
    if(out!==v){mine.set(n,out);n.nodeValue=out}else mine.set(n,v);
  }
  function doAttrs(el){
    if(skip(el))return;
    ATTRS.forEach(function(a){
      if(!el.hasAttribute(a))return;
      var v=el.getAttribute(a),k='data-nt-'+a;
      if(el.getAttribute(k+'-out')!==v)el.setAttribute(k,v);
      var out=tr(el.getAttribute(k));
      el.setAttribute(k+'-out',out);if(out!==v)el.setAttribute(a,out);
    });
  }
  function walk(root){
    if(root.nodeType===3){doText(root);return}
    if(root.nodeType!==1)return;
    doAttrs(root);
    var w=document.createTreeWalker(root,5),n;
    while((n=w.nextNode()))n.nodeType===3?doText(n):doAttrs(n);
  }
  var obs=new MutationObserver(function(list){
    list.forEach(function(m){
      if(m.type==='characterData')doText(m.target);
      else if(m.type==='attributes')doAttrs(m.target);
      else m.addedNodes.forEach(walk);
    });
  });
  function setLang(l){
    lang=DICT[l]?l:'en';
    try{localStorage.setItem('nt:lang',lang)}catch(e){}
    document.documentElement.lang=lang;
    walk(document.body);paint();
  }
  window.ntSetLang=setLang;
  window.ntLang=function(){return lang}; // used by gate.js for AI replies and voice input
  /* Flag button, fixed top-right, outside the React tree. */
  var box;
  function paint(){
    if(!box)return;
    var cur=LANGS.filter(function(x){return x[0]===lang})[0];
    box.querySelector('button').innerHTML=cur[1];
    box.querySelector('button').setAttribute('aria-label','Language: '+cur[2]);
    box.querySelectorAll('li').forEach(function(li){li.setAttribute('aria-selected',li.dataset.l===lang)});
  }
  function mount(){
    var css=document.createElement('style');
    css.textContent='#nt-lang{position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);right:8px;z-index:99999;font-family:inherit}'+
      '#nt-lang>button{width:38px;height:38px;border-radius:50%;border:1px solid #E6EAE3;background:#fff;font-size:20px;line-height:1;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.12);padding:0}'+
      '#nt-lang ul{display:none;position:absolute;right:0;top:44px;margin:0;padding:6px;list-style:none;background:#fff;border:1px solid #E6EAE3;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.15);min-width:160px}'+
      '#nt-lang.open ul{display:block}#nt-lang li{padding:10px 12px;border-radius:10px;cursor:pointer;font-size:15px;color:#0E351D;white-space:nowrap}'+
      '#nt-lang li svg{margin-right:8px}#nt-lang li:hover,#nt-lang li[aria-selected=true]{background:#EEF8E3;font-weight:700}';
    document.head.appendChild(css);
    box=document.createElement('div');box.id='nt-lang';
    box.innerHTML='<button type="button" aria-haspopup="listbox"></button><ul role="listbox">'+LANGS.map(function(x){return '<li role="option" tabindex="0" data-l="'+x[0]+'">'+x[1]+' '+x[2]+'</li>'}).join('')+'</ul>';
    box.querySelector('button').onclick=function(e){e.stopPropagation();box.classList.toggle('open')};
    box.querySelector('ul').onclick=function(e){var li=e.target.closest('li');if(li){setLang(li.dataset.l);box.classList.remove('open')}};
    box.querySelector('ul').onkeydown=function(e){if(e.key==='Enter')e.target.click()};
    document.addEventListener('click',function(){box.classList.remove('open')});
    document.body.appendChild(box);
    obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
    setLang(lang);
  }
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
})();
