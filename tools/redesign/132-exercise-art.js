// Register the AI-drawn exercise frames (2 per move) so every library exercise shows our character
module.exports = (p) => {
  const m = /var NT_ART=(\{.*?\});\n/.exec(p.html); if (!m) throw new Error('NT_ART missing');
  const art = Object.assign(JSON.parse(m[1]), require('./train4/nt-art-new.json'));
  p.span('var NT_ART={', '};\n', 'var NT_ART=' + JSON.stringify(art) + ';\n');
};
