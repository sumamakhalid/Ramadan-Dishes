module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // zod v4 (and modern libraries) use `export * as ns from '…'`, which the RN preset doesn't handle.
    '@babel/plugin-transform-export-namespace-from',
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
        alias: {
          '@': './src',
        },
      },
    ],
  ],
};
