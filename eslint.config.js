import js from '@eslint/js';
import globals from 'globals';
import prettier from 'eslint-config-prettier';

export default [
  { ignores: ['node_modules/', 'dist/', 'coverage/', 'js/libs/'] },
  js.configs.recommended,
  {
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: globals.browser },
  },
  {
    files: ['*.config.js', 'test/**/*.js'],
    languageOptions: { globals: globals.node },
  },
  prettier, // formatting is Prettier's job
];
