import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

/**
 * Vitest's default esbuild-based TS transform does not support emitDecoratorMetadata — the
 * design:paramtypes metadata NestJS's constructor injection relies on. Transforming through SWC
 * instead (with decoratorMetadata enabled below) is the standard fix; without it, every
 * Nest-DI test fails with "Cannot read properties of undefined" on an injected provider,
 * regardless of whether the actual application code (and its DI wiring) is correct.
 */
export default defineConfig({
  plugins: [
    swc.vite({
      jsc: {
        transform: {
          legacyDecorator: true,
          decoratorMetadata: true,
        },
      },
    }),
  ],
});
