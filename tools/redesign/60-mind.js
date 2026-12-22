// 60-mind: Mind tab main screen (Ja) to the approved mockup: ritual tiles, Calm now card, Rewire rail,
// dark Sleep card with meditation-length + sound presets, voice switch, letter row, safety note.
module.exports = (p) => {
  const C = 'React.createElement';
  // Voice guide as a switch (same state + handler as the pill; pill stays in tool screens).
  p.one('function NtVoicePill(props){const V=window.ntVoice,[on,setOn]=p(()=>!!(V&&V.enabled()));if(!V||!V.supported())return null;',
    'function NtVoicePill(props){const V=window.ntVoice,[on,setOn]=p(()=>!!(V&&V.enabled()));if(!V||!V.supported())return null;' +
    'if(props&&props.sw)return ' + C + '("button",{type:"button",role:"switch","aria-checked":on,"aria-label":"Voice guide",className:"rd-mind-voice",onClick:()=>{const n=!on;V.setEnabled(n),setOn(n),n&&V.speak("Voice guide on. I\'ll talk you through each technique.",{force:!0})}},' + C + '(NtIcon,{name:"mic",size:18}),"Voice",' + C + '("span",{className:"rd-mind-sw"+(on?" on":"")}));');
  // Today's ritual status for the tiles (re-read when coming back from a tool).
  p.one('ye(()=>()=>{window.ntVoice&&window.ntVoice.stop()},[t]);',
    'ye(()=>()=>{window.ntVoice&&window.ntVoice.stop()},[t]);const[_rl,_srl]=p({});ye(()=>{t||Promise.resolve(Zn()).then(W=>_srl((W||{})[De(0)]||{})).catch(()=>{})},[t]);');
  // Meditation: optional preset length from the Sleep card chips.
  p.one('"Come back to the breath. It\'s always here."],[c,f]=p(5)',
    '"Come back to the breath. It\'s always here."],[c,f]=p(()=>{const v=window.__ntMedMin||5;return window.__ntMedMin=null,v})');
  // Calm sounds: optional preset sound; the AudioContext is made inside the chip tap so phones allow playback.
  p.one('try{F=new(window.AudioContext||window.webkitAudioContext)}catch{return}',
    'try{F=window.__ntSndCtx||new(window.AudioContext||window.webkitAudioContext);window.__ntSndCtx=null;F.resume&&F.resume()}catch{return}');
  p.one('ye(()=>()=>g(),[]);const x=[{id:"rain"',
    'ye(()=>()=>g(),[]),ye(()=>{const z=window.__ntSound;window.__ntSound=null;z&&b(z)},[]);const x=[{id:"rain"');
  // Rituals open as their own tool screen (same nn component, opened).
  p.one(':t==="nlp"?React.createElement(m,null):',
    ':t==="nlp"?React.createElement(m,null):t==="morning"||t==="night"?' + C + '("div",null,o,' + C + '(nn,{kind:t,startOpen:!0})):');

  const I = (nm) => C + '(NtIcon,{name:' + nm + ',size:22})';
  const main = C + '("div",{className:"rd-mind"},' +
    C + '("div",{className:"rd-mind-top"},' + C + '(NtVoicePill,{sw:!0})),' +
    C + '("div",{className:"rd-mind-rits"},["morning","night"].map(k=>{const mo=k==="morning";return ' + C + '("div",{key:k,role:"button",tabIndex:0,onClick:()=>n(k),className:"rd-card rd-mind-rit"+(mo?"":" rd-ink")},' +
      C + '("div",{className:"rd-mind-rtop"},' + I('mo?"sun":"moon"') + ',' + C + '("span",{className:"rd-mind-min"},mo?"2 min":"1 min")),' +
      C + '("div",{className:"rd-mind-rt"},mo?"Morning ritual":"Night ritual"),' +
      C + '("div",{className:"rd-mut rd-mind-rs"},_rl[k]?"\\u2713 Done today":mo?"Water, then mirror":"Truth before sleep"),' +
      C + '("button",{type:"button",className:"rd-btn rd-mind-begin",onClick:ev=>{ev.stopPropagation(),n(k)}},"Begin"))})),' +
    C + '("div",{className:"rd-card rd-soft rd-mind-calm"},' + C + '("h2",null,"Calm now"),' +
      '[{id:"anxiety",ic:"wave",name:"Anxious right now?",sub:"60-second calm-down"},{id:"panic",ic:"shield",name:"Panicky?",sub:"5\\xB74\\xB73\\xB72\\xB71 grounding"},{id:"breath",ic:"wind",name:"Breathing",sub:"Box \\xB7 4\\xB77\\xB78 \\xB7 sigh"},{id:"colour",ic:"sparkle",name:"Colour breathing",sub:"Breathe in a calm colour"}].map(g=>' +
      C + '("button",{key:g.id,type:"button",className:"rd-mind-crow",onClick:()=>n(g.id)},' + I('g.ic') + ',' + C + '("span",{className:"rd-mind-ct"},' + C + '("b",null,g.name),' + C + '("span",null,g.sub)),' + C + '("span",{className:"rd-mind-play","aria-hidden":"true"})))),' +
    C + '(xa,null),' +
    C + '("div",{className:"rd-sh"},' + C + '("h2",null,"Rewire")),' +
    C + '("div",{className:"rd-mind-rail"},[{id:"belief",ic:"leaf",name:"Belief Builder",sub:"\\u201CI can\'t\\u201D to \\u201CI can\\u201D"},{id:"nlp",ic:"bulb",name:"NLP techniques",sub:"Crush cravings"},{id:"eft",ic:"tap",name:"EFT tapping",sub:"Tap out stress"},{id:"hypno",ic:"lotus",name:"Guided relaxation",sub:"5 min deep calm"}].map(g=>' +
      C + '("button",{key:g.id,type:"button",className:"rd-mind-rw",onClick:()=>n(g.id)},' + C + '("span",{className:"rd-mind-rwt"},' + C + '("span",{className:"rd-mind-rwc"},' + I('g.ic') + ')),' + C + '("b",null,g.name),' + C + '("span",null,g.sub)))),' +
    C + '("div",{className:"rd-sh"},' + C + '("h2",null,"Sleep")),' +
    C + '("div",{className:"rd-card rd-ink rd-mind-sleep"},' +
      C + '("button",{type:"button",className:"rd-mind-sh",onClick:()=>n("medit")},' + I('"moon"') + ',"Meditation"),' +
      C + '("div",{className:"rd-chips"},[2,5,10].map(m=>' + C + '("button",{key:m,type:"button",className:"rd-chip",onClick:()=>{window.__ntMedMin=m,n("medit")}},m," min"))),' +
      C + '("div",{className:"rd-mind-div"}),' +
      C + '("button",{type:"button",className:"rd-mind-sh",onClick:()=>n("music")},' + I('"music"') + ',"Calm sounds"),' +
      C + '("div",{className:"rd-chips"},[["rain","Rain"],["drone","Drone"],["bowls","Bowls"],["healing","432Hz"]].map(([k,l])=>' + C + '("button",{key:k,type:"button",className:"rd-chip",onClick:()=>{try{window.__ntSndCtx=new(window.AudioContext||window.webkitAudioContext)}catch{}window.__ntSound=k,n("music")}},l)))),' +
    C + '("div",{className:"rd-card rd-mind-safe"},' + I('"phone"') + ',' + C + '("p",null,"Gentle wellbeing tools, not medical treatment. If anxiety or panic is frequent or feels overwhelming, please talk to your GP \\u2014 that\'s strength, not failure. In crisis (UK): call 999, or Samaritans free on 116 123, day or night.")))';
  p.span('React.createElement("div",null,React.createElement("div",{style:{display:"flex",justifyContent:"flex-end",marginBottom:10}},React.createElement(NtVoicePill,null)),React.createElement(nn,{kind:"morning"})',
    'day or night."))}function Eo(){', main + '}function Eo(){');

  p.css(`#root .rd-mind-top{display:flex;justify-content:flex-end;margin:-56px 0 16px;position:relative;z-index:2;pointer-events:none}
#root .rd-mind-top>*{pointer-events:auto}
#root .rd-mind-voice{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 6px 0 14px;border-radius:999px;background:#fff;border:0;font-family:inherit;font-size:15px;font-weight:700;color:#0E351D;cursor:pointer}
#root .rd-mind-voice .nti{color:#0E351D}
#root .rd-mind-sw{width:46px;height:30px;border-radius:99px;background:#D8DED4;position:relative;transition:background .2s;flex:none}
#root .rd-mind-sw:after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .2s;box-shadow:0 1px 2px rgba(15,36,24,.2)}
#root .rd-mind-sw.on{background:#5DBC01}#root .rd-mind-sw.on:after{left:19px}
#root .rd-mind-rits{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}
#root .rd-mind-rit{margin:0;display:flex;flex-direction:column;cursor:pointer;padding:16px;min-width:0}
#root .rd-mind-rtop{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px}
#root .rd-mind-rtop .nti{color:#66706A}#root .rd-ink .rd-mind-rtop .nti{color:#5DBC01}
#root .rd-mind-min{font-size:13px;font-weight:700;color:#66706A}#root .rd-ink .rd-mind-min{color:rgba(255,255,255,.72)}
#root .rd-mind-rt{font-size:17px;font-weight:800;line-height:1.2;color:#0E351D}#root .rd-ink .rd-mind-rt{color:#fff}
#root .rd-mind-rs{font-size:13px;margin:4px 0 14px;flex:1}
#root .rd-mind-begin{min-height:44px}#root .rd-ink .rd-mind-begin{background:rgba(255,255,255,.12);color:#fff}
#root .rd-mind-calm{padding:18px 12px 12px}
#root .rd-mind-calm h2{font-size:19px;font-weight:800;color:#0E351D;margin:0 8px 4px}
#root .rd-mind-crow{display:flex;align-items:center;gap:14px;width:100%;background:#fff;border:0;border-radius:16px;padding:12px 12px 12px 16px;margin-top:8px;text-align:left;font-family:inherit;cursor:pointer;color:#0F2418}
#root .rd-mind-crow .nti,#root .rd-mind-rw .nti{color:#0E351D}
#root .rd-mind-ct{flex:1;min-width:0}
#root .rd-mind-ct b,#root .rd-mind-rw b{display:block;font-size:15px;font-weight:700;color:#0F2418}
#root .rd-mind-ct span,#root .rd-mind-rw>span:last-child{display:block;font-size:13px;color:#66706A;margin-top:2px}
#root .rd-mind-play{width:40px;height:40px;border-radius:50%;background:#EEF2EA;flex:none;display:grid;place-items:center}
#root .rd-mind-play:before{content:"";border-left:10px solid #0E351D;border-top:6px solid transparent;border-bottom:6px solid transparent;margin-left:3px}
#root .rd-mind .rd-sh{margin:26px 0 12px}
#root .rd-mind-rail{display:flex;gap:12px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:0 16px 4px}
#root .rd-mind-rail::-webkit-scrollbar{display:none}
#root .rd-mind-rw{flex:none;width:136px;background:none;border:0;padding:0;text-align:left;font-family:inherit;cursor:pointer}
#root .rd-mind-rwt{display:grid;place-items:center;height:104px;border-radius:20px;background:#EEF8E3;margin-bottom:10px}
#root .rd-mind-rwc{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:#fff}
#root .rd-mind-sleep{padding:18px}
#root .rd-mind-sh{display:flex;align-items:center;gap:10px;width:100%;min-height:40px;background:none;border:0;padding:0;margin-bottom:8px;color:#fff;font-family:inherit;font-size:16px;font-weight:800;cursor:pointer;text-align:left}
#root .rd-mind-sh .nti{color:#5DBC01}
#root .rd-mind-sleep .rd-chip{background:rgba(255,255,255,.1);color:#fff}
#root .rd-mind-div{height:1px;background:rgba(255,255,255,.14);margin:16px 0 12px}
#root .rd-mind-safe{display:flex;gap:12px;align-items:flex-start;background:none;border:1px solid #E6EAE3;margin-top:16px}
#root .rd-mind-safe .nti{color:#0E351D;margin-top:2px}
#root .rd-mind-safe p{margin:0;font-size:13px;line-height:1.5;color:#66706A}`);
};
