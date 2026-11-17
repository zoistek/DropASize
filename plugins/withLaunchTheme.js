const { withAndroidStyles } = require('@expo/config-plugins');
// Keep the OS launch window light even when the phone requests forced dark mode.
function patch(styles) {
  for (const theme of styles.resources.style || []) {
    if (!['AppTheme', 'Theme.App.SplashScreen'].includes(theme.$.name)) continue;
    const values = { 'android:forceDarkAllowed': 'false', 'android:windowLightStatusBar': 'true', 'android:windowLightNavigationBar': 'true', 'android:statusBarColor': '#FFFFFF', 'android:navigationBarColor': '#FFFFFF' };
    if (theme.$.name === 'Theme.App.SplashScreen') {
      values['windowSplashScreenBackground'] = '#FFFFFF';
      values['android:windowSplashScreenBackground'] = '#FFFFFF';
    } else values['android:windowBackground'] = '#FFFFFF';
    theme.item = (theme.item || []).filter(item => !(item.$.name in values));
    for (const [name, value] of Object.entries(values)) theme.item.push({ $: { name }, _: value });
  }
  return styles;
}
module.exports = config => withAndroidStyles(config, c => { c.modResults = patch(c.modResults); return c; });
module.exports.patch = patch;
