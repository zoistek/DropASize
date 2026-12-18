// 008 fix (owner feedback): Meals and Recipes feel like two apps. Meals' calorie filter sizes the meal, so the
// filter sheet must not count meals at today's size ("Under 300" showed 0). "Browse" opens Recipes with the same
// meal type, calories and filters. Swap is gone from swipe cards (swiping is the swap); it stays on Rest of today.
module.exports = (p) => {
  p.one('function NtRecFilter({list,value,onApply,onClose}){',
    'function ntBrowseRecipes(slot,size,f){var meal=slot==="Snack"?"Snacks":slot,kc=f&&f.kc||[0,Math.max(150,Math.round((size||0)/50)*50)];' +
    'var v=Object.assign({},NT_RF0,f||{},{meal:[meal],kc:kc});try{typeof Et!="undefined"&&!ntRfApply(Et,v).length&&(v.meal=[])}catch(e){}' +
    // shortcut: counts the built-in library only (not community/AI recipes); if none fit the meal type, keep calories and drop the meal type
    'ntRfSave(v);window.scrollTo(0,0);ntGoFood("recipes")}\n' +
    'function NtRecFilter({list,value,onApply,onClose,sized}){');
  // sized: calories set the portion, so every meal can meet any calorie band
  p.one('var total=React.useMemo(function(){return ntRfApply(list,f).length},[list,f]),fc=function(g,v){return ntRfFacet(list,f,g,v)},',
    'var fk=sized?Object.assign({},f,{kc:null}):f,total=React.useMemo(function(){return ntRfApply(list,fk).length},[list,f]),fc=function(g,v){return sized&&g==="kc"?ntRfApply(list,fk).length:ntRfFacet(list,fk,g,v)},');
  p.one('cmRfO&&ce(NtRecFilter,{list:t==="day"?cfAll(sl):fitsB,value:cmRf,',
    'cmRfO&&ce(NtRecFilter,{sized:t==="day",list:t==="day"?NT_SLOTS.reduce((q,z)=>q.concat(cfAll(z)),[]):fitsB,value:cmRf,');
  p.one('left>=120&&car.length>0&&ce("div",{className:"rd-cm-pa"},ce("button",{type:"button",className:"rd-btn soft",onClick:()=>setCheap(!0)},"Cheapest options"),ce("button",{type:"button",className:"rd-link",onClick:()=>{n("all");window.scrollTo(0,0)}},"Browse all recipes")),',
    'ce("div",{className:"rd-cm-pa"},left>=120&&car.length>0&&ce("button",{type:"button",className:"rd-btn soft",onClick:()=>setCheap(!0)},"Cheapest options"),ce("button",{type:"button",className:"rd-link",onClick:()=>ntBrowseRecipes(sl,plan.b[sl],cmRf.kc?cmRf:Object.assign({},cmRf,{kc:null}))},"More recipes that fit")),');
  p.one('B&&ce("div",{className:"rd-cm-foot"},ce("button",{className:"rd-btn soft rd-cm-fs",onClick:()=>Z(B)},ic(IC.swap,18),"Swap"),ateBtn("rd-btn"))',
    'B&&ce("div",{className:"rd-cm-foot"},v!=="card"&&ce("button",{className:"rd-btn soft rd-cm-fs",onClick:()=>Z(B)},ic(IC.swap,18),"Swap"),ateBtn("rd-btn"))');
  p.css('#root .rd-cm-pa .rd-link:only-child{margin-left:auto}');
};
