import {defineConfig} from 'expect-node/config';

export default defineConfig({
  files: ['test/*.js'],
  // The tests share state by the `this` of mocha.
  compatibility: 'mocha',
  timeout: 20_000,
  workers: true,
  // A module of the project imported by a previous test file of the worker is imported again when a test file mocks a
  // module, as esmocha did.
  reimport: true,
  forbidOnly: true,
  coverage: {include: ['lib/**/*.js']},
  reporters: ['spec', 'lcov:coverage/lcov.info'],
});
