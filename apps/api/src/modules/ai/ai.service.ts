import { Inject, Injectable } from '@nestjs/common';
import type { AIProvider } from '@freeman/ai';
import type {
  AnswerResultDto,
  ExplanationRequestDto,
  ExplanationResultDto,
  QuestionRequestDto,
} from '@freeman/contracts';
import { AI_PROVIDER } from './ai-provider.provider.js';

@Injectable()
export class AiService {
  constructor(@Inject(AI_PROVIDER) private readonly aiProvider: AIProvider) {}

  async explain(request: ExplanationRequestDto): Promise<ExplanationResultDto> {
    return this.aiProvider.generateExplanation(request);
  }

  async answer(request: QuestionRequestDto): Promise<AnswerResultDto> {
    return this.aiProvider.answerQuestion({
      question: request.question,
      context: request.leagueId ? { leagueId: request.leagueId } : undefined,
    });
  }

  isAvailable(): Promise<boolean> {
    return this.aiProvider.isAvailable();
  }
}
