// 99 Header fit (360px): the date never truncates; on narrow phones the level pill shows its leaf + points only (name is in its aria-label).
module.exports = (p) => p.css(`.nt-page header>div:first-child>div:first-child>span{flex:none}
@media (max-width:380px){#root .ntt-actions .rd-today-lvl{max-width:none}#root .rd-today-lvl span{display:none}}`);
