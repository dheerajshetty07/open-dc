// Finds mistakes (undefined names, duplicate keys, unreachable code), not style: the code is written dense on purpose.
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'public/', 'raw/', 'refs/', 'shots/', '.venv/'] },
  js.configs.recommended,
  { rules: { 'no-unused-vars': 'off', 'no-empty': 'off', 'no-useless-assignment': 'off', 'preserve-caught-error': 'off' } },
  { files: ['src/**/*.{js,mjs}'], languageOptions: { globals: { ...globals.browser, ...globals.worker, ...globals.audioWorklet } } },
  { files: ['landmarks/**/*.mjs'], languageOptions: { globals: { console: 'readonly', URL: 'readonly' } } }, // built in node and in the browser
  { files: ['tools/**/*.{js,mjs}', 'pipeline/**/*.mjs'], languageOptions: { globals: { ...globals.node, ...globals.browser } } }, // node, with functions that puppeteer runs in the page
  { files: ['test/**/*.mjs'], languageOptions: { globals: globals.node } },
  // names put in front of the code at run time
  { files: ['src/modules/bldworker.js'], languageOptions: { globals: { SIGN: 'readonly' } } },
  { files: ['tools/test-player.js'], languageOptions: { globals: { app: 'readonly' } } },
  { files: ['pipeline/signs_sheet.mjs'], languageOptions: { globals: { F: 'readonly' } } },
  // single places where the pattern is meant
  { files: ['landmarks/dupont.mjs'], rules: { 'no-constant-condition': 'off' } },
  { files: ['src/ui/map.js'], rules: { 'no-cond-assign': 'off' } },
];
