const { withInfoPlist } = require('expo/config-plugins');
// iPhone permission texts (App Store rule 5.1.1). Listed FIRST in app.json so its change is applied last and wins over the photo picker's Android-minded
// "no permission" settings. iPhone only: Android is untouched.
module.exports = config => withInfoPlist(config, config => {
  Object.assign(config.modResults, {
    NSPhotoLibraryUsageDescription: 'DropASize uses the photos you choose to estimate the calories in a meal or to add your progress photos.',
    NSPhotoLibraryAddUsageDescription: 'DropASize saves the progress cards you choose to your photo library.',
    NSCameraUsageDescription: 'DropASize uses the front camera as a mirror when you choose it for your morning ritual. The picture is shown live only and is never recorded or saved.',
  });
  return config;
});
