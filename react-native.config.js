// iPhone-only native modules: never linked into the Android app, so the Android build stays exactly as before.
module.exports = {
  dependencies: {
    '@kingstinct/react-native-healthkit': { platforms: { android: null } },
    'react-native-nitro-modules': { platforms: { android: null } },
  },
};
