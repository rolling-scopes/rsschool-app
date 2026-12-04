import { fileURLToPath } from 'node:url';
import testingLibrary from 'eslint-plugin-testing-library';
import { defineConfig } from 'oxlint';
import base from '../oxlint.config.mts';

export default defineConfig({
  extends: [base],
  env: base.env,
  options: base.options,
  ignorePatterns: ['src/api/**'],
  settings: {
    'import/resolver': {
      typescript: {
        project: fileURLToPath(new URL('./tsconfig.json', import.meta.url)),
      },
    },
    'boundaries/root-path': fileURLToPath(new URL('.', import.meta.url)),
    'boundaries/include': ['src/**/*.{ts,tsx}'],
    'boundaries/ignore': ['src/**/*.css'],
    'boundaries/elements': [
      {
        type: 'pages',
        pattern: 'src/pages/**/*.{ts,tsx}',
        mode: 'file',
      },
      {
        type: 'modules',
        pattern: 'src/modules/*',
        capture: ['moduleName'],
      },
      {
        type: 'shared',
        pattern: 'src/shared/**/*.{ts,tsx}',
        mode: 'file',
      },
    ],
  },
  overrides: [
    {
      files: ['**/__tests__/**/*.{ts,tsx}', '**/*.{spec,test}.{ts,tsx}'],
      jsPlugins: ['eslint-plugin-testing-library'],
      rules: testingLibrary.configs['flat/react'].rules,
    },
    {
      files: ['src/**/*.{ts,tsx}'],
      rules: {
        'boundaries/element-types': [
          'warn',
          {
            default: 'allow',
            rules: [
              {
                from: 'modules',
                disallow: 'modules',
                message: 'Modules must not import other modules directly.',
              },
              {
                from: 'shared',
                disallow: 'modules',
                message: 'Shared code must not import from modules.',
              },
            ],
          },
        ],
        'no-restricted-imports': [
          'error',
          {
            paths: [
              {
                name: 'styled-jsx/css',
                message: "The 'jsx' attribute from styled-jsx is deprecated. Use CSS modules instead.",
              },
              {
                name: 'styled-jsx',
                message: "The 'jsx' attribute from styled-jsx is deprecated. Use CSS modules instead.",
              },
            ],
          },
        ],
        'react/forbid-dom-props': ['error', { forbid: ['jsx'] }],
        'react/forbid-component-props': ['error', { forbid: ['jsx'] }],
      },
      plugins: ['react'],
      jsPlugins: ['eslint-plugin-boundaries'],
    },
  ],
});
