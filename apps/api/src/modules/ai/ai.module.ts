import { Module } from '@nestjs/common';
import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';
import { aiProviderFactory } from './ai-provider.provider.js';

@Module({
  controllers: [AiController],
  providers: [AiService, aiProviderFactory],
})
export class AiModule {}
