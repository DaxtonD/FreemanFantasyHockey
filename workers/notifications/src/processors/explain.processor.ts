import type { Job } from 'bullmq';
import type { AIProvider, AiVerbosity, ExplanationSubjectType } from '@freeman/ai';
import type { PrismaClient } from '@freeman/database';

export interface ExplainJobData {
  readonly subjectType: ExplanationSubjectType;
  readonly subjectId: string;
  readonly analyticsPayload: Record<string, unknown>;
  readonly verbosity: AiVerbosity;
  readonly recommendationId?: string;
}

/**
 * Narrates a recommendation/projection/keeper-decision/draft-pick/matchup that
 * packages/analytics already computed — AI never originates the numbers, see
 * docs/07-ai-architecture.md. This is the "AI Explanation Worker" named in the platform spec:
 * a genuinely working slice, not a deferred stub, since packages/ai's OllamaProvider is real.
 */
export function createExplainProcessor(prisma: PrismaClient, aiProvider: AIProvider) {
  return async (job: Job<ExplainJobData>): Promise<void> => {
    const { data } = job;
    const result = await aiProvider.generateExplanation({
      subjectType: data.subjectType,
      subjectId: data.subjectId,
      analyticsPayload: data.analyticsPayload,
      verbosity: data.verbosity,
    });

    await prisma.aiExplanation.create({
      data: {
        subjectType: data.subjectType,
        subjectId: data.subjectId,
        recommendationId: data.recommendationId ?? null,
        prompt: JSON.stringify(data.analyticsPayload),
        response: result.explanation,
        provider: result.provider,
        model: result.model,
      },
    });
  };
}
