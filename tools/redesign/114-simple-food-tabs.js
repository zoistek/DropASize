// Spec 010 R5/R7/R8: Shop "My day" starts with only the meals still to come today that are not logged yet (the prompt
// already uses the calories left). The Food → Compare sub-tab goes (every tab has compare at the bottom now).
// Recipes = Discover / Saved / My recipes, a search box, one Filter button and the recipe list. Makeover moved to
// Meals ("Cook with what I have"); cravings, family toggle, fridge box and the explore list are gone.
module.exports = (p) => {
  p.one('[se,pe]=p(["Lunch","Dinner"])',
    '[se,pe]=p(()=>{const L=ntLog(ntDayKey(0))||[],A=ntSlotsAhead().filter(q=>q!=="Breakfast"&&!L.some(x=>x&&(x.slot===q||q==="Snack"&&x.slot==="Snacks")));return A.length?A:["Dinner"]})');
  p.one('["lists","Lists"],["compare","Compare"]]', '["lists","Lists"]]');
  p.one('ve=!!X||!!x||ntRfOn(rf),rfB=E.filter(k=>', 've=!0,LLr=ntKcalLeft(),rfB=E.filter(k=>(LLr==null||!(+k.k>LLr))&&');
  p.one('[["ai","My recipes"],["makeover","Makeover"]].map(tb)', '[["ai","My recipes"]].map(tb)');
  p.css(String.raw`#root .rd-rec-fam,#root .rd-rec-fridge,#root .rd-rec-sec:has(.rd-rec-moods){display:none}`);
};
