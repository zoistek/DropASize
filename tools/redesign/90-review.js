// 90-review: small fixes from code review that sit outside the tab patches.
module.exports = (p) => {
  // Letter to Future Me: sealing closes the composer, so the sealed card doesn't jump straight to "Yes, open it / Not yet".
  p.one('await Lo(v),n(v),Je()', 'await Lo(v),n(v),h(!1),Je()');
};
