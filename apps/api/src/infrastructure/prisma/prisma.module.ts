import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

/**
 * Global so every bounded-context module can inject PrismaService without each declaring its
 * own import — the database connection is app-wide infrastructure, not a per-feature concern.
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
