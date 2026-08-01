import type { AIProvider } from '../ai-provider.js';
import { AIProviderUnavailableError } from '../ai-provider.js';
import {
  buildExplanationPrompt,
  buildQuestionPrompt,
} from '../prompts/explanation-prompt-builder.js';
import type {
  AnswerResult,
  ExplanationRequest,
  ExplanationResult,
  QuestionRequest,
} from '../types.js';

export interface OllamaProviderConfig {
  readonly baseUrl: string;
  readonly model: string;
  /** Injectable for testing; defaults to the global fetch. */
  readonly fetchImpl?: typeof fetch;
  readonly requestTimeoutMs?: number;
}

interface OllamaGenerateResponse {
  readonly response: string;
}

const DEFAULT_TIMEOUT_MS = 30_000;

/**
 * Talks to a self-hosted Ollama instance over its HTTP API. This is the primary AI target for
 * the platform — self-hostable, no per-token cost, no external API key. See
 * docs/07-ai-architecture.md and docs/10-self-hosting-deployment.md.
 */
export class OllamaProvider implements AIProvider {
  readonly name = 'ollama';

  private readonly baseUrl: string;
  private readonly model: string;
  private readonly fetchImpl: typeof fetch;
  private readonly requestTimeoutMs: number;

  constructor(config: OllamaProviderConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, '');
    this.model = config.model;
    this.fetchImpl = config.fetchImpl ?? fetch;
    this.requestTimeoutMs = config.requestTimeoutMs ?? DEFAULT_TIMEOUT_MS;
  }

  async generateExplanation(request: ExplanationRequest): Promise<ExplanationResult> {
    const prompt = buildExplanationPrompt(request);
    const response = await this.generate(prompt);
    return {
      subjectType: request.subjectType,
      subjectId: request.subjectId,
      explanation: response.trim(),
      provider: this.name,
      model: this.model,
      generatedAt: new Date(),
    };
  }

  async answerQuestion(request: QuestionRequest): Promise<AnswerResult> {
    const prompt = buildQuestionPrompt(request);
    const response = await this.generate(prompt);
    return {
      answer: response.trim(),
      provider: this.name,
      model: this.model,
      generatedAt: new Date(),
    };
  }

  async isAvailable(): Promise<boolean> {
    try {
      const response = await this.fetchImpl(`${this.baseUrl}/api/tags`, {
        method: 'GET',
        signal: AbortSignal.timeout(this.requestTimeoutMs),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  private async generate(prompt: string): Promise<string> {
    let response: Response;
    try {
      response = await this.fetchImpl(`${this.baseUrl}/api/generate`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ model: this.model, prompt, stream: false }),
        signal: AbortSignal.timeout(this.requestTimeoutMs),
      });
    } catch (cause) {
      throw new AIProviderUnavailableError(this.name, cause);
    }

    if (!response.ok) {
      throw new AIProviderUnavailableError(
        this.name,
        new Error(`Ollama responded with status ${response.status}`),
      );
    }

    const body = (await response.json()) as OllamaGenerateResponse;
    return body.response;
  }
}
