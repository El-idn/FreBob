module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Must be listed last — required for react-native-reanimated / worklets on device builds
    plugins: ['react-native-reanimated/plugin'],
  };
};
