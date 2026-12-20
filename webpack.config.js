/* -*- tab-width: 2 -*- */
'use strict';

const webpack = require('webpack');
const absPath = require('absdir')(module, '.');

const addSourceMaps = false;
const sourceMapOpts = (addSourceMaps && {
  // none needed currently.
});


const audience = (process.env.WEBPACK_AUDIENCE || 'dev');

module.exports = {
  entry: './entry.js',
  mode: (function guessAudience() {
    if (audience === 'prod') { return 'production'; }
    if (audience === 'dev') { return 'development'; }
    return audience;
  }()),
  devtool: false,
  experiments: { css: true },
  plugins: [
    (addSourceMaps && new webpack.SourceMapDevToolPlugin(sourceMapOpts)),
  ].filter(Boolean),
  output: {
    path: absPath('dist'),
    filename: 'anno-frontend.' + audience + '.js',
  },
  optimization: {
    moduleIds: 'deterministic',
  },
  devServer: {
    publicPath: '/dist/',
    compress: true,
  },
  externals: {
    'quill/dist/quill.js': 'Quill',
    'axios': 'axios',
    '@ubhd/authorities-client': 'AuthoritiesClient',
    'semtonotes-utils': 'XrxUtils',
  },
  module: {
    parser: {
      'css/auto': { exportType: 'style' },
    },
    rules: [
      { test: /\.(png|svg)$/i, type: 'asset' },
      { test: /\/src\/components\/\S+\.html$/, type: 'asset/source' },
      { test: /\.js$/,
        exclude: /\/node_modules\//,
        use: { loader: 'babel-loader', options: { cacheDirectory: true } },
      },
      { test: /\.s[ac]ss$/i, use: ['sass-loader'], type: 'css/auto' }, /*
        Sass/SCSS still needs sass-loader as preprocessor; Webpack can
        then handles the resulting plain CSS. Plain .css files (e.g.
        quill/dist/quill.snow.css) are handled by webpack's built-in
        /\.css$/i -> css/auto rule. */
    ],
  },
};
