const { withAndroidManifest } = require('expo/config-plugins');
// The CAMERA permission (morning ritual mirror) would make Google Play hide the app from phones and tablets without a camera.
// Marking the camera feature optional keeps the app installable everywhere; the mirror then shows "No front camera found".
module.exports = config => withAndroidManifest(config, config => {
  const m = config.modResults.manifest;
  m['uses-feature'] = (m['uses-feature'] || []).filter(f => !/^android\.hardware\.camera/.test(f.$['android:name']));
  for (const name of ['android.hardware.camera', 'android.hardware.camera.front', 'android.hardware.camera.autofocus'])
    m['uses-feature'].push({ $: { 'android:name': name, 'android:required': 'false' } });
  return config;
});
