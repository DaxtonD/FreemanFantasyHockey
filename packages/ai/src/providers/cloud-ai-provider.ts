import type { AIProvider } from '../ai-provider.js';
import { AIProviderNotImplementedError } from '../ai-provider.js';
import type {
  AnswerResult,
  ExplanationRequest,
  ExplanationResult,
  QuestionRequest,
} from '../types.js';

export interface CloudAIProviderConfig {
  readonly baseUrl: string;
  readonly apiKey: string;
  readonly model: string;
}

/**
 * Placeholder for a future OpenAI-compatible or Anthropic-compatible cloud provider. Wired into
 * AIProviderFactory so the extension point is real, but intentionally not implemented at this
 * phase — see docs/07-ai-architecture.md and docs/11-roadmap-mvp.md. It exists so
 * "add a cloud provider" is additive work behind this class, not a redesign of the AIProvider
 * seam.
 */
export class CloudAIProvider implements AIProvider {
  readonly name = 'cloud';

  constructor(private readonly config: CloudAIProviderConfig) {}

  generateExplanation(_request: ExplanationRequest): Promise<ExplanationResult> {
    throw new AIProviderNotImplementedError(`${this.name} (model: ${this.config.model})`);
  }

  answerQuestion(_request: QuestionRequest): Promise<AnswerResult> {
    throw new AIProviderNotImplementedError(`${this.name} (model: ${this.config.model})`);
  }

  async isAvailable(): Promise<boolean> {
    return false;
  }
}
