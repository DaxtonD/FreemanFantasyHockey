// Shared ESLint flat config for plain-TypeScript workspaces (packages/*, workers/*).
// apps/web and apps/api ship their own framework-specific configs (Angular / Nest CLI)
// and import nothing from here to avoid coupling the frontend/backend toolchains together.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/build/**',
      '**/.angular/**',
      '**/.turbo/**',
      '**/coverage/**',
      '**/generated/**',
      'apps/**',
      'pnpm-lock.yaml',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  {
    // workers/* are long-running server processes, not libraries — console.log is their
    // legitimate operational/startup output, not debugging residue.
    files: ['workers/**'],
    rules: {
      'no-console': 'off',
    },
  },
  prettier,
);
