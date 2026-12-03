import globals from 'globals';

const xoConfig = [
  {
    space: true,
  },
  {
    rules: {
      'promise/prefer-await-to-then': 0,
      'unicorn/no-array-reduce': 'off',
      // The JSDoc of lib gives the types checked by tsc; a description is not required.
      'jsdoc/require-description': 'off',
      'jsdoc/require-param-description': 'off',
      'jsdoc/require-returns-description': 'off',
      'jsdoc/informative-docs': 'off',
    },
  },
  {
    files: ['package.json'],
    rules: {
      // Exports would restrict the deep imports of the package, a breaking change.
      'package-json/prefer-exports': 'off',
      // The postinstall of yodoctor checks the install of yo.
      'package-json/no-install-scripts': 'off',
      'package-json/no-orphan-script-hooks': 'off',
      // TypeScript does not follow semver.
      'package-json/dependency-version-range': ['error', {exceptions: ['typescript']}],
    },
  },
  {
    files: ['test/**'],
    languageOptions: {
      globals: {...globals.node, ...globals.mocha},
    },
    rules: {
      // The tests are run by mocha, and test/helpers.js is not a test file.
      'node-test/no-import-test-files': 'off',
    },
  },
];

export default xoConfig;
