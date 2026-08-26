const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// On web, replace @stripe/stripe-react-native with a mock to avoid native-only module errors
if (process.env.PLATFORM === 'web' || process.env.EXPO_WEB) {
  config.resolver.alias = {
    ...config.resolver.alias,
    '@stripe/stripe-react-native': require.resolve('./src/mocks/stripeMock.js'),
  };
}

module.exports = config;
