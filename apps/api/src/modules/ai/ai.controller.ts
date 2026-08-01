import { Body, Controller, Get, Post, UsePipes } from '@nestjs/common';
import {
  explanationRequestDtoSchema,
  questionRequestDtoSchema,
  type ExplanationRequestDto,
  type QuestionRequestDto,
} from '@freeman/contracts';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
// AiService must stay a value import — see prisma.service.ts for why (Nest DI metadata).
import { AiService } from './ai.service.js';

/**
 * modules/ai — the only surface outside packages/ai that knows an AIProvider exists. Explains
 * recommendations/projections/keeper decisions/draft picks/matchups already computed by
 * packages/analytics, and answers free-form fantasy questions. See docs/07-ai-architecture.md.
 */
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('explanations')
  @UsePipes(new ZodValidationPipe(explanationRequestDtoSchema))
  explain(@Body() body: ExplanationRequestDto) {
    return this.aiService.explain(body);
  }

  @Post('questions')
  @UsePipes(new ZodValidationPipe(questionRequestDtoSchema))
  answer(@Body() body: QuestionRequestDto) {
    return this.aiService.answer(body);
  }

  @Get('availability')
  async availability(): Promise<{ available: boolean }> {
    return { available: await this.aiService.isAvailable() };
  }
}
