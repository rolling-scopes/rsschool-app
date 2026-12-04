import preset from '@nkzw/oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [preset],
  env: preset.env,
  options: preset.options,
  jsPlugins: ['eslint-plugin-turbo'],
  ignorePatterns: ['node_modules', 'dist'],
  rules: {
    'typescript/array-type': 'off',
    'typescript/await-thenable': 'error',
    'typescript/no-namespace': 'error',
    'typescript/no-this-alias': 'error',
    'turbo/no-undeclared-env-vars': 'error',
    'no-else-return': 'error',
    'no-unassigned-vars': 'error',
    'no-unused-vars': [
      'error',
      {
        args: 'all',
        argsIgnorePattern: '^_',
        caughtErrors: 'all',
        caughtErrorsIgnorePattern: '^_',
        destructuredArrayIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        ignoreRestSiblings: true,
      },
    ],
  },
  overrides: [
    {
      files: ['**/*.{ts,tsx,mts,cts}'],
      rules: { 'typescript/no-floating-promises': 'off' },
    },
    {
      files: ['**/__tests__/**/*.{ts,tsx}', '**/*.{spec,test}.{ts,tsx}'],
      rules: {
        'vitest/expect-expect': 'error',
        'vitest/no-commented-out-tests': 'error',
        'vitest/no-conditional-expect': 'error',
        'vitest/no-disabled-tests': 'warn',
        'vitest/no-focused-tests': 'error',
        'vitest/no-identical-title': 'error',
        'vitest/no-import-node-test': 'error',
        'vitest/no-interpolation-in-snapshots': 'error',
        'vitest/no-mocks-import': 'error',
        'vitest/no-standalone-expect': 'error',
        'vitest/no-unneeded-async-expect-function': 'error',
        'vitest/prefer-called-exactly-once-with': 'error',
        'vitest/require-local-test-context-for-concurrent-snapshots': 'error',
        'vitest/valid-describe-callback': 'error',
        'vitest/valid-expect': 'error',
        'vitest/valid-expect-in-promise': 'error',
        'vitest/valid-title': 'error',
      },
      plugins: ['vitest'],
    },
  ],
});
