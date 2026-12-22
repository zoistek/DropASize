// Every food the app shows can be opened and logged: the Makeover result now opens the
// food sheet (macros, Log it, Compare macros & price, Shopping list), like Meals, Shop, Week and Eating out already do.
module.exports = (p) => {
  // Makeover: the improved recipe's name opens the sheet with the per-serving numbers
  p.one(`g&&React.createElement("div",null,React.createElement("div",{style:{fontFamily:"'Plus Jakarta Sans', system-ui, sans-serif",fontSize:22,fontWeight:700,marginBottom:14}},g.title),`,
    `g&&React.createElement("div",null,React.createElement("div",{style:{fontFamily:"'Plus Jakarta Sans', system-ui, sans-serif",fontSize:22,fontWeight:700,marginBottom:8}},g.title),React.createElement("button",{type:"button",className:"rd-btn soft nv-logopen",onClick:()=>{const I=g.improved||{};ntOpenFood({n:g.title,k:I.calories,p:I.protein_g,c:I.carbs_g,f:I.fat_g,fib:I.fiber_g,sug:I.sugar_g,salt:I.salt_g,ing:g.ingredients,steps:g.method||g.steps,serv:"Per serving"+(+g.serves>1?" · ingredients for the whole recipe (serves "+g.serves+")":""),whole:!0,src:"Makeover"})}},"Open to log or compare"),`);
  p.css(`#root .nv-logopen{width:100%;margin:0 0 14px}
`);
};
