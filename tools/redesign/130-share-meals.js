// 130 Meals tab: a Share button on every meal in Today's plan (same short link as the food sheet's Share,
// patch 117). It stacks under the swap button so the meal name keeps its room.
module.exports = (p) => {
  p.one(`ce("div",Object.assign({key:x.q,className:"rd-dp-row"},ntSwipe(()=>swap(x.q))),ce(we,{r:x.r,share:x.sh,slot:x.q,v:"row"}),cf(x.q).length>1&&ce("button",{type:"button",className:"rd-dp-sw","aria-label":"Swap "+x.q.toLowerCase(),onClick:()=>setCmPick(x.q)},ic(IC.swap,18)))`,
    `ce("div",Object.assign({key:x.q,className:"rd-dp-row"+(cf(x.q).length>1?" rd-dp-two":"")},ntSwipe(()=>swap(x.q))),ce(we,{r:x.r,share:x.sh,slot:x.q,v:"row"}),cf(x.q).length>1&&ce("button",{type:"button",className:"rd-dp-sw","aria-label":"Swap "+x.q.toLowerCase(),onClick:()=>setCmPick(x.q)},ic(IC.swap,18)),
      ce(NtShareBtn,{cls:"rd-dp-sw rd-dp-sh",label:ic("M4 13v6a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-6M16 7l-4-4-4 4M12 3v12",18),data:()=>ntShareData({n:x.r.n,k:x.z?Math.round(x.z.k):null,p:x.z?Math.round(x.z.p):null,steps:ntCoachSteps(x.r)},(x.r.ing||[]).map(([T,Q])=>Math.round(Q*(x.z?x.z.f:1))+"g "+T))}))`);
  p.css(`#root .rd-dp-row.rd-dp-two .rd-dp-sw{top:calc(50% - 25px)}
#root .rd-dp-row.rd-dp-two .rd-dp-sw.rd-dp-sh{top:calc(50% + 25px)}
#root .rd-dp-sw.rd-dp-sh{background:#F1F4EE;color:#0E351D}`);
};
