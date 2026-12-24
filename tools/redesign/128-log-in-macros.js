// Every food sheet: "Log it" sits inside the macros box (always in view); Compare + Shopping list
// stay in the price card, Share + Save stay at the bottom.
module.exports = (p) => {
  p.one(`h("div",{className:"rd-fs-mac"},h("div",{className:"rd-fs-ring"`,
    `h("div",{className:"rd-fs-macbox"},h("div",{className:"rd-fs-mac"},h("div",{className:"rd-fs-ring"`);
  p.one(`h("b",null,dash(x[1],"g")),h("small",null,x[0]))})),`,
    `h("b",null,dash(x[1],"g")),h("small",null,x[0]))})),
    h("button",{type:"button",className:"rd-btn rd-fs-log",onClick:log,disabled:k==null||done.log},done.log?"\u2713 Logged":k==null?"No calories to log":"Log it")),`);
  p.one(`done.save?"\u2713 Saved":"Save"),
    h("button",{type:"button",className:"rd-btn",onClick:log,disabled:k==null||done.log},done.log?"\u2713 Logged":k==null?"No calories to log":"Log it"))),`,
    `done.save?"\u2713 Saved":"Save"))),`);
  p.css(`#root .rd-fs-macbox{background:#F3F6F1;border-radius:18px;padding:14px}
#root .rd-fs-macbox .rd-fs-mac{background:none;padding:0;border-radius:0}
#root .rd-fs-log{width:100%;margin-top:12px}
`);
};
