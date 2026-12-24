// 129 Squad is hidden for now (client, 2026-12-22): no Squad tab in Progress and no "Meet your Squad"
// step in the getting-started checklist. All Squad code stays; to bring it back, delete this patch.
module.exports = (p) => {
  p.one(`["photos","Photos"],["group","Squad"],["habits","Habits"]]`, `["photos","Photos"],["habits","Habits"]]`);
  p.one(`["squad","Meet your Squad","Get a buddy, join the challenge",()=>t&&t("group")],`, ``);
};
