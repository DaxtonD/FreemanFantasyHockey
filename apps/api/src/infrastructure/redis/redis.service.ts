import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
// ConfigService must stay a value import — see prisma.service.ts for why (Nest DI metadata).
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';
import type { Env } from '../../config/env.schema.js';

/**
 * The single Redis connection backing cache, Yahoo response caching, and per-league valuation
 * cache — see docs/03-database-design.md ("Cache vs. system-of-record boundary"). BullMQ queues
 * (workers/*) connect to the same Redis instance but manage their own connections, since queue
 * clients have different retry/blocking semantics than a general-purpose cache client.
 */
@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  readonly client: Redis;

  constructor(configService: ConfigService<Env, true>) {
    this.client = new Redis(configService.get('REDIS_URL', { infer: true }), {
      lazyConnect: true,
      maxRetriesPerRequest: 3,
    });
  }

  async onModuleInit(): Promise<void> {
    await this.client.connect();
    this.logger.log('Connected to Redis');
  }

  onModuleDestroy(): void {
    this.client.disconnect();
  }
}
