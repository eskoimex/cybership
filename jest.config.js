module.exports = {
  moduleFileExtensions: ["js", "json", "ts"],
  transform: {
    "^.+\\.(t|j)s$": "ts-jest",
  },
  testRegex: ".*\\.spec\\.ts$",
  testEnvironment: "node",

  // 👇 THIS IS THE IMPORTANT PART
  rootDir: ".",
  roots: ["<rootDir>/src", "<rootDir>/test"],

  moduleNameMapper: {
    "^@config/(.*)$": "<rootDir>/src/config/$1",
    "^@carriers/(.*)$": "<rootDir>/src/carriers/$1",
    "^@rates/(.*)$": "<rootDir>/src/rates/$1",
    "^@common/(.*)$": "<rootDir>/src/common/$1",
  },
};
