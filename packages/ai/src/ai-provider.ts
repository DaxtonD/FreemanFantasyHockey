import type {
  AnswerResult,
  ExplanationRequest,
  ExplanationResult,
  QuestionRequest,
} from './types.js';

/**
 * The single seam between the platform and any AI backend. No code outside packages/ai (and the
 * thin controller in apps/api's modules/ai) may depend on a concrete provider — see
 * docs/07-ai-architecture.md and docs/13-coding-standards.md.
 */
export interface AIProvider {
  readonly name: string;

  generateExplanation(request: ExplanationRequest): Promise<ExplanationResult>;

  answerQuestion(request: QuestionRequest): Promise<AnswerResult>;

  /** Must return quickly and never throw — used for graceful degradation when AI is unreachable. */
  isAvailable(): Promise<boolean>;
}

export class AIProviderUnavailableError extends Error {
  constructor(providerName: string, cause?: unknown) {
    super(`AI provider "${providerName}" is unavailable`);
    this.name = 'AIProviderUnavailableError';
    this.cause = cause;
  }
}

export class AIProviderNotImplementedError extends Error {
  constructor(providerName: string) {
    super(`AI provider "${providerName}" is not yet implemented — see docs/11-roadmap-mvp.md`);
    this.name = 'AIProviderNotImplementedError';
  }
}
