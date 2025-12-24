const path = require('path');

module.exports = (defaultConfig, webpack) => {
  // Enable source maps for production builds
  const isProduction = process.env.NODE_ENV === 'production';

  return {
    ...defaultConfig,
    // Enable source maps
    devtool: isProduction ? 'source-map' : 'inline-source-map',

    // Ensure source maps are generated correctly
    optimization: {
      ...defaultConfig.optimization,
      minimize: isProduction,
    },

    // Configure source map output
    output: {
      ...defaultConfig.output,
      sourceMapFilename: '[file].map',
    },

    // Add source map loader for better debugging
    module: {
      ...defaultConfig.module,
      rules: [
        ...defaultConfig.module.rules,
        {
          test: /\.js$/,
          use: ['source-map-loader'],
          enforce: 'pre',
          exclude: /node_modules/,
        },
      ],
    },
  };
};
