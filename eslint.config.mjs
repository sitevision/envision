import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import js from '@eslint/js';
import { FlatCompat } from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const compat = new FlatCompat({
   baseDirectory: __dirname,
   recommendedConfig: js.configs.recommended,
   allConfig: js.configs.all,
});

export default defineConfig([
   globalIgnores([
      '**/dist',
      '**/docs',
      '**/envision-docs/static/pagefind',
      '**/envision.js',
      '**/public',
      '**/.cache',
      '**/test-results',
   ]),
   {
      extends: compat.extends('eslint:recommended'),

      languageOptions: {
         globals: {
            ...globals.browser,
            ...globals.jquery,
         },

         ecmaVersion: 13,
         sourceType: 'module',
      },
      rules: {
         curly: 'error',
      },
   },
   {
      files: ['packages/css-vars-to-json/**/*.js'],
      plugins: {
         js,
      },
      languageOptions: {
         ecmaVersion: 13,
         sourceType: 'commonjs',
      },
   },
   {
      files: ['packages/envision-docs/scripts/**/*.mjs'],
      languageOptions: {
         globals: {
            ...globals.node,
         },
      },
   },
   {
      files: ['packages/envision/src/js/**/*.js'],
      rules: {
         'no-restricted-syntax': [
            'error',
            {
               selector:
                  "CallExpression[callee.type='MemberExpression'][callee.property.name='includes']",
               message:
                  'Avoid .includes() in shipped JS because Babel may inject core-js polyfills. Prefer alternatives that do not require polyfills (e.g. for strings: indexOf(...) !== -1). Note: Array#includes and indexOf are not equivalent for NaN.',
            },
         ],
      },
   },
]);
