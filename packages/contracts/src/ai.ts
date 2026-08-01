import { z } from 'zod';

/**
 * The subject being explained. AI never computes these payloads — it only narrates data that
 * packages/analytics already produced. See docs/07-ai-architecture.md.
 */
export const explanationSubjectTypeSchema = z.enum([
  'RECOMMENDATION',
  'PROJECTION',
  'KEEPER_DECISION',
  'DRAFT_PICK',
  'MATCHUP',
]);
export type ExplanationSubjectTypeDto = z.infer<typeof explanationSubjectTypeSchema>;

export const explanationRequestDtoSchema = z.object({
  subjectType: explanationSubjectTypeSchema,
  subjectId: z.string(),
  /** Structured analytics output to be narrated — never free text written by the caller. */
  analyticsPayload: z.record(z.string(), z.unknown()),
  verbosity: z.enum(['CONCISE', 'STANDARD', 'DETAILED']).default('STANDARD'),
});
export type ExplanationRequestDto = z.infer<typeof explanationRequestDtoSchema>;

export const explanationResultDtoSchema = z.object({
  subjectType: explanationSubjectTypeSchema,
  subjectId: z.string(),
  explanation: z.string(),
  provider: z.string(),
  model: z.string(),
  generatedAt: z.coerce.date(),
});
export type ExplanationResultDto = z.infer<typeof explanationResultDtoSchema>;

export const questionRequestDtoSchema = z.object({
  leagueId: z.string().optional(),
  question: z.string().min(1).max(2000),
});
export type QuestionRequestDto = z.infer<typeof questionRequestDtoSchema>;

export const answerResultDtoSchema = z.object({
  answer: z.string(),
  provider: z.string(),
  model: z.string(),
  generatedAt: z.coerce.date(),
});
export type AnswerResultDto = z.infer<typeof answerResultDtoSchema>;
