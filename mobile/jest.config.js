module.exports = {
  preset: "jest-expo",
  transformIgnorePatterns:
    require("jest-expo/jest-preset").transformIgnorePatterns.map((pattern) =>
      pattern.replace("(?!(", "(?!(decode-uri-component-esm/|"),
    ),
  testMatch: ["<rootDir>/tests/**/*.test.tsx"],
  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],
  moduleNameMapper: {
    "^@/assets/(.*)$": "<rootDir>/assets/$1",
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};
