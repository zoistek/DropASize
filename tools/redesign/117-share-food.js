// 117: Share a meal / recipe / list. Saves a snapshot -> short link (dropasize-drop-as-ize.vercel.app/m/?abc123); no app -> download page.
module.exports = (p) => {
  p.one('async function ntBuildAi(', String.raw`function ntShareData(f,ing){const L=a=>(a||[]).slice(0,60).map(x=>typeof x==="string"?x:[x.qty,x.t||x.item||x.name].filter(Boolean).join(" ")).map(x=>String(x).slice(0,400));
  return{n:String(f.n||f.name||"A meal").slice(0,120),k:f.k,p:f.p,c:f.c,f:f.f,serv:f.serv?String(f.serv).slice(0,60):"",ing:L(ing||f.ing),steps:L(f.steps).slice(0,30)}}
async function ntShare(kind,d){
  const t=kind==="list"?d.title:d.n+(d.k!=null?" · "+String(d.k).replace(/\s*kcal$/i,"")+" kcal":"")+(d.p!=null?" · "+String(d.p).replace(/g?\s*protein$/i,"")+"g protein":"");
  let u="";try{u=window.ntShareSave?await window.ntShareSave(kind,d):""}catch(e){window.ntToast&&window.ntToast(/sign in/i.test(e&&e.message||"")?"Sign in to share.":"Couldn\u2019t make a share link. Check your connection and try again.");return}
  const msg=(kind==="list"?"My shopping list: ":"Try this on DropASize: ")+t+"\n"+(u||"https://dropasize-drop-as-ize.vercel.app/");
  if(window.ReactNativeWebView){window.ReactNativeWebView.postMessage(JSON.stringify({id:"share-"+Date.now(),type:"share",text:msg}));return}
  try{if(navigator.share){await navigator.share({text:msg});return}}catch(e){if(e&&e.name==="AbortError")return}
  const ok=await ntCopyText(msg);window.ntToast&&window.ntToast(ok?"Link copied. Paste it anywhere to share.":"Couldn’t share. Try again.")}
function NtShareBtn({kind,data,cls,label}){const[b,setB]=React.useState(!1);return React.createElement("button",{type:"button",className:cls||"rd-btn soft rd-share",disabled:b,"aria-label":"Share",onClick:async ev=>{ev.stopPropagation();setB(!0);try{await ntShare(kind||"food",typeof data==="function"?data():data)}finally{setB(!1)}}},b?"…":label||"Share")}
async function ntBuildAi(`);
  // food sheet: covers Recipes, AI recipes, Eating out, Picks, Takeaway, My day, Week, Saved builds
  p.one('h("div",{className:"rd-fs-acts"},h("button",{type:"button",className:"rd-btn soft",onClick:save,',
    'h("div",{className:"rd-fs-acts"},h(NtShareBtn,{data:()=>ntShareData(f,ing)}),h("button",{type:"button",className:"rd-btn soft",onClick:save,');
  // shopping lists
  p.one('"\\u{1F4CB} Copy whole list"),', String.raw`"\u{1F4CB} Copy whole list"),React.createElement(NtShareBtn,{kind:"list",cls:"rd-share-pill",label:"↗ Share list",data:()=>({title:l.title,shop:l.shop,sections:l.sections.slice(0,20).map(S=>({aisle:S.aisle,items:S.items.slice(0,80).map(I=>({item:I.item,qty:I.qty}))}))})}),`);
  // recipe page (library, saved and AI recipes)
  p.one('"\\u2190 Back to recipes"),', String.raw`"\u2190 Back to recipes"),React.createElement("div",{className:"rd-share-top"},React.createElement(NtShareBtn,{cls:"rd-share-pill",label:"\u2197 Share",data:()=>ntShareData({n:k.n,k:k.k!=null?k.k:k.kcal,p:k.p,c:k.c,f:k.f,steps:k.steps||k.method},k.ing||k.ingredients)})),`);
  p.css(`#root .rd-share-top{display:flex;justify-content:flex-end;margin:-40px 0 12px}`);
  // width:auto: .rd-btn is width:100%, which made Share fill the row and push Log it off screen
  p.css(`#root .rd-fs-acts .rd-btn.rd-share{flex:0 0 auto;width:auto;padding:0 16px}
#root .rd-fs-acts .rd-btn.soft:not(.rd-share){flex:1 1 0;min-width:0}
#root .rd-fs-acts .rd-btn:not(.soft){flex:1.4 1 0;min-width:0}
#root .rd-share-pill{border:1.5px solid #D8E3D2;background:#fff;color:#0E351D;border-radius:999px;padding:7px 14px;font:700 13px 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer}`);
};
