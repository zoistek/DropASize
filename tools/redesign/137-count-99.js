// Price compare: "24 apples" counts as 24, not 1 (counts up to 99 are kept; patch 100 is already in the base file).
module.exports = (p) => {
  p.one('var n=+m[1];return n>=1&&n<=20?n:1}', 'var n=+m[1];return n>=1&&n<=99?n:1}');
};
