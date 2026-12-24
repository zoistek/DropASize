// Owner: every food suggested anywhere must follow sign-up info (diet such as halal/Jain/vegan, allergies) and the
// calories left today. Ee() is the diet rule every AI food prompt already uses; it now carries the allergies too.
// Shop picks and takeaway are told the calories left; "My whole day" plans only what is left once food is logged.
module.exports = (p) => {
  p.one('function Ee(t){return Ko(t)+Uo()}',
    'function Ee(t){var a=typeof ntAllergyNow=="function"?ntAllergyNow():"";return Ko(t)+Uo()+(a&&!/^none$/i.test(a)?" ALLERGIES: the client is allergic or intolerant to: "+a+". NEVER include any of these or anything made with them, including sauces, oils, stocks and traces.":"")}\nfunction ntKcalLeft(){try{var t=Number(JSON.parse(localStorage.getItem("nt:daily-target")||"{}").calories)||0,e=(ntLog(ntDayKey(0))||[]).reduce(function(a,x){return a+(Number(x&&x.kcal)||0)},0);return t?Math.max(0,Math.round(t-e)):null}catch(e){return null}}');
  p.one('Give 5-6 picks.`', 'Give 5-6 picks.${ntKcalLeft()!=null?" Each pick must be at most "+ntKcalLeft()+" kcal (what they have left today).":""}`');
  p.one('Give 3-5 picks.`', 'Give 3-5 picks.${ntKcalLeft()!=null?" Each pick must be at most "+ntKcalLeft()+" kcal (what they have left today).":""}`');
  p.one('const D=f||1400;', 'const D0=f||1400,LL=ntKcalLeft(),D=LL!=null?Math.min(D0,LL):D0;');
  p.one('for Breakfast, Lunch, Dinner and 1-2 Snacks', '${D<D0?"for only the meals still left today (she has already eaten "+(D0-D)+" kcal)":"for Breakfast, Lunch, Dinner and 1-2 Snacks"}');
};
