// Lint do portão (passo 1): só erros de verdade (eslint:recommended). O portão compara com a main; erro novo reprova.
import js from '@eslint/js';
import globals from 'globals';
export default [
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2022, sourceType: 'script',
      globals: { ...globals.browser, ...globals.serviceworker, ...globals.webextensions, ...globals.node, chrome: 'readonly', importScripts: 'readonly' },
    },
    // o código usa catch (_) {} de propósito e tem variável solta: isso é estilo, não erro
    rules: { 'no-empty': 'off', 'no-unused-vars': 'off' },
  },
];
