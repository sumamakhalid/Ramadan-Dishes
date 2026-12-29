module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // Inline styles are fine for one-off dynamic values (RTL positions, colors).
    'react-native/no-inline-styles': 'off',
    // React Navigation's tabBarIcon/headerTitle render props are the intended API.
    'react/no-unstable-nested-components': ['warn', { allowAsProps: true }],
  },
  ignorePatterns: ['node_modules/', 'android/', 'ios/', 'coverage/'],
};
