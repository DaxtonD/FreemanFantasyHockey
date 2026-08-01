import { PrismaClient } from '../generated/client/index.js';

export type { PrismaClient } from '../generated/client/index.js';
export * from '../generated/client/index.js';

export interface CreatePrismaClientOptions {
  readonly databaseUrl?: string;
  readonly logQueries?: boolean;
}

/**
 * Thin factory around the generated PrismaClient. apps/api registers this behind a
 * PrismaService (Nest DI); workers/* call it directly since they have no DI container — see
 * docs/04-backend-architecture.md and docs/09-background-workers.md.
 */
export function createPrismaClient(options: CreatePrismaClientOptions = {}): PrismaClient {
  return new PrismaClient({
    datasources: options.databaseUrl ? { db: { url: options.databaseUrl } } : undefined,
    log: options.logQueries ? ['query', 'warn', 'error'] : ['warn', 'error'],
  });
}
