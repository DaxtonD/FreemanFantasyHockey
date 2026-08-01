import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
// ConfigService must stay a value import (not `import type`): Nest resolves constructor
// dependencies from `emitDecoratorMetadata`'s design:paramtypes, which needs a real runtime
// reference to the class — a type-only import erases it and silently breaks DI.
import { ConfigService } from '@nestjs/config';
import { createPrismaClient, type PrismaClient } from '@freeman/database';
import type { Env } from '../../config/env.schema.js';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  readonly client: PrismaClient;

  constructor(configService: ConfigService<Env, true>) {
    this.client = createPrismaClient({
      databaseUrl: configService.get('DATABASE_URL', { infer: true }),
      logQueries: configService.get('NODE_ENV', { infer: true }) === 'development',
    });
  }

  async onModuleInit(): Promise<void> {
    await this.client.$connect();
    this.logger.log('Connected to PostgreSQL');
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.$disconnect();
  }
}
