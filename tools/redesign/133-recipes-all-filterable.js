// Recipes tab: the "fits calories left today" cap only applies to the plain list. Once you search or pick a filter,
// every recipe counts, and the filter sheet counts every recipe, so big meals (e.g. Nepali dal bhat) are never hidden.
module.exports = (p) => {
  p.one('rfB=E.filter(k=>(LLr==null||!(+k.k>LLr))&&', 'rfB=E.filter(k=>(LLr==null||!!X||ntRfOn(rf)||!(+k.k>LLr))&&');
  p.one('NtRecFilter,{list:rfB,', 'NtRecFilter,{list:E.filter(k=>!X||(k.n+" "+k.ing.join(" ")+" "+k.cuisine).toLowerCase().includes(X)),');
};
