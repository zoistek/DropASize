/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = (config) => ({
  type: 'widget',
  name: 'DropASizeWidget',
  icon: '../../assets/icon.png',
  colors: { $accent: { color: '#3A7D00', darkColor: '#8FD14F' } },
  entitlements: {
    'com.apple.security.application-groups': config.ios.entitlements['com.apple.security.application-groups'],
  },
});
