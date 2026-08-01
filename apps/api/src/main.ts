import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ProblemDetailsExceptionFilter } from './common/filters/problem-details.filter.js';
import type { Env } from './config/env.schema.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { cors: true });
  app.setGlobalPrefix('api/v1');
  app.useGlobalFilters(new ProblemDetailsExceptionFilter());

  const configService = app.get(ConfigService<Env, true>);
  const port = configService.get('API_PORT', { infer: true });

  await app.listen(port);
  new Logger('Bootstrap').log(`Freeman Fantasy Hockey API listening on port ${port}`);
}

void bootstrap();
