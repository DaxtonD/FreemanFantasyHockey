import { Controller, Get, HttpException, HttpStatus } from '@nestjs/common';
// PrismaService/RedisService must stay value imports — see prisma.service.ts for why (Nest DI
// resolves constructor params from emitDecoratorMetadata, which needs a real class reference).
import { PrismaService } from '../../infrastructure/prisma/prisma.service.js';
import { RedisService } from '../../infrastructure/redis/redis.service.js';

/**
 * Used by container healthchecks in docker-compose (dev and self-host) — see
 * docs/10-self-hosting-deployment.md.
 */
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get()
  async check(): Promise<{
    status: 'ok' | 'degraded';
    dependencies: { postgres: 'up' | 'down'; redis: 'up' | 'down' };
    timestamp: string;
  }> {
    const [postgresUp, redisUp] = await Promise.all([this.checkPostgres(), this.checkRedis()]);
    const healthy = postgresUp && redisUp;

    const body = {
      status: healthy ? ('ok' as const) : ('degraded' as const),
      dependencies: {
        postgres: postgresUp ? ('up' as const) : ('down' as const),
        redis: redisUp ? ('up' as const) : ('down' as const),
      },
      timestamp: new Date().toISOString(),
    };

    if (!healthy) {
      throw new HttpException(body, HttpStatus.SERVICE_UNAVAILABLE);
    }
    return body;
  }

  private async checkPostgres(): Promise<boolean> {
    try {
      await this.prisma.client.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }

  private async checkRedis(): Promise<boolean> {
    try {
      return (await this.redis.client.ping()) === 'PONG';
    } catch {
      return false;
    }
  }
}
