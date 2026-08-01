// Nest doesn't ship its own ESLint preset, so this mirrors the root shared config
// (eslint.config.mjs) scoped to apps/api. Reuses the root workspace's eslint/typescript-eslint
// installs via Node's normal upward node_modules resolution — no need to redeclare them here.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  { ignores: ['dist/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      // Deliberately off (unlike the root config): Nest resolves constructor dependencies from
      // emitDecoratorMetadata's design:paramtypes, which needs a real class reference at
      // runtime. This rule's autofix converts type-only-looking imports to `import type`,
      // which erases that reference and silently breaks DI — see the comments left in
      // infrastructure/prisma/prisma.service.ts and modules/health/health.controller.ts.
      '@typescript-eslint/consistent-type-imports': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      'no-console': 'off',
    },
  },
  prettier,
);
