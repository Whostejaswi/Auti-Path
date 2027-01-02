module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['./jest.setup.js'],
  // These packages ship modern import syntax that Jest must convert
  transformIgnorePatterns: [
    'node_modules/(?!(@react-native|react-native|@react-navigation)[^/]*/)',
  ],
  testPathIgnorePatterns: ['/node_modules/', '/fixtures/'],
};
