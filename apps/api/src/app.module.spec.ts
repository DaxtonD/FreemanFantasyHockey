import 'reflect-metadata';
import { describe, expect, it } from 'vitest';
import { Test } from '@nestjs/testing';
import { AppModule } from './app.module.js';

describe('AppModule', () => {
  it('resolves the full dependency injection graph without errors', async () => {
    // Compiling (without .init()) instantiates every provider's constructor but never runs
    // lifecycle hooks (onModuleInit), so this never touches a real Postgres/Redis connection —
    // it only proves the DI graph itself is wired correctly. This is exactly the class of bug
    // that a stray `import type` on a constructor-injected class produces: Nest would fail here
    // with "can't resolve dependencies" if any provider's design:paramtypes metadata were erased.
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    expect(moduleRef).toBeDefined();
    await moduleRef.close();
  });
});
