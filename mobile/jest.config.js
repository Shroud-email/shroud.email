module.exports = {
  preset: "@react-native/jest-preset",
  transform: {
    "^.+\\.[jt]sx?$": ["babel-jest", { presets: ["babel-preset-expo"] }],
  },
  transformIgnorePatterns: [
    "node_modules/(?!(decode-uri-component-esm/|@?react-native|@?expo|@react-navigation|standard-navigation))",
    "node_modules/@react-native/babel-preset/",
    "node_modules/react-native-reanimated/plugin/",
  ],
  testMatch: ["<rootDir>/tests/**/*.test.tsx"],
  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],
  moduleNameMapper: {
    "^@/assets/(.*)$": "<rootDir>/assets/$1",
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};
