// Keep Node's globals instead of installing Expo's native app runtime.
jest.mock("expo/src/Expo.fx", () => ({}));

// Supply the native side of Expo modules while testing their real JS wrappers.
require("expo-modules-core/src/polyfill/dangerous-internal").installExpoGlobalPolyfill();
globalThis.expo.getViewConfig = () => null;
Object.assign(globalThis.expo.modules, {
  ExponentConstants: { manifest: {} },
  ExpoCrypto: require("expo-crypto/mocks/ExpoCrypto"),
  ExpoCryptoAES: require("expo-crypto/mocks/ExpoCryptoAES"),
  ExpoDevice: {},
  ExpoGlassEffect: { isLiquidGlassAvailable: false },
  ExpoImage: {},
  ExpoLinking: { getLinkingURL: () => null },
  ExpoSecureStore: {},
  ExpoWebBrowser: {},
  SymbolModule: {},
});

jest.mock("react-native-worklets", () =>
  require("react-native-worklets/src/mock"),
);
jest.mock("react-native-reanimated", () =>
  require("react-native-reanimated/mock"),
);
jest.mock(
  "react-native-safe-area-context",
  () => require("react-native-safe-area-context/jest/mock").default,
);
