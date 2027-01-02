/* eslint-env jest */
// Stand-ins for the parts that need a real phone or the network
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
}));

jest.mock('react-native-vision-camera', () => ({
  Camera: () => null,
  useCameraDevice: () => undefined,
  useCameraPermission: () => ({
    hasPermission: false,
    requestPermission: jest.fn(),
  }),
}));

jest.mock('react-native-vision-camera-barcode-scanner', () => ({
  useBarcodeScannerOutput: () => null,
}));

jest.mock('./src/backend', () => ({
  backend: {
    loadMap: () => Promise.reject(new Error('offline in tests')),
    onUser: () => () => {},
  },
}));
