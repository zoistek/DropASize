// All 26 cuisines in every food filter: coach meals chips + the profile "cuisines you like" picker
// (cmCuis) and the Eating out filter now list the same cuisines as the Recipes filter (NT_RF_CU).
module.exports = (p) => {
  p.one(`["Middle Eastern","\\u{1F30D}"]],cmFlag=`,
    `["Middle Eastern","\\u{1F30D}"],["Turkish","\\u{1F1F9}\\u{1F1F7}"],["Lebanese","\\u{1F1F1}\\u{1F1E7}"],["Greek","\\u{1F1EC}\\u{1F1F7}"],["Vietnamese","\\u{1F1FB}\\u{1F1F3}"],["Malaysian","\\u{1F1F2}\\u{1F1FE}"],["Indonesian","\\u{1F1EE}\\u{1F1E9}"],["Spanish","\\u{1F1EA}\\u{1F1F8}"],["French","\\u{1F1EB}\\u{1F1F7}"],["American","\\u{1F1FA}\\u{1F1F8}"],["Caribbean","\\u{1F334}"],["African","\\u{1F30D}"],["Pakistani","\\u{1F1F5}\\u{1F1F0}"],["Bangladeshi","\\u{1F1E7}\\u{1F1E9}"],["Sri Lankan","\\u{1F1F1}\\u{1F1F0}"],["Nepali","\\u{1F1F3}\\u{1F1F5}"],["Fusion","\\u{1F310}"]],cmFlag=`);
  // Eating out: the full list first, then any other cuisine the dish data has
  p.one(`cus=[...new Set((rows||[]).map(r=>r[0]))]`,
    `have=[...new Set((rows||[]).map(r=>r[0]))],cus=[...new Set([...(typeof NT_RF_CU!=="undefined"?NT_RF_CU:[]),...have])]`);
  // profile favourites only pre-select cuisines that have dishes here, so the first list is never empty
  p.one('f=f0.cu===null?{...f0,cu:(pr.cuisines||[]).filter(c=>cus.includes(c)).concat((pr.cuisines||[]).length&&cus.includes("Any (shop)")',
    'f=f0.cu===null?{...f0,cu:(pr.cuisines||[]).filter(c=>have.includes(c)).concat((pr.cuisines||[]).length&&have.includes("Any (shop)")');
};
