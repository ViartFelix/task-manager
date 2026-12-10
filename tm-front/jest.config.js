/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  testMatch: ['<rootDir>/src/**/*.spec.ts', '!<rootDir>/src/app/consts.test.ts'],
  collectCoverageFrom: [
    'src/app/**/*.ts',
    '!src/app/**/*.spec.ts',
    '!src/app/test/**',
    '!src/app/**/*.mocks.ts',
    '!src/app/consts.test.ts'
  ],
  coverageDirectory: 'coverage',
  restoreMocks: true,
  maxWorkers: '50%'
};
