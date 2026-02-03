const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
    resolver: {
        sourceExts: ['jsx', 'js', 'json', 'ts', 'tsx'],
        assetExts: ['tflite', 'png', 'jpg', 'jpeg', 'gif', 'webp'],
    },
    server: {
        port: 8081,
    },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);

