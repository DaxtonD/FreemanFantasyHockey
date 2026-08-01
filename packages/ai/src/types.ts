export type ExplanationSubjectType =
  'RECOMMENDATION' | 'PROJECTION' | 'KEEPER_DECISION' | 'DRAFT_PICK' | 'MATCHUP';

export type AiVerbosity = 'CONCISE' | 'STANDARD' | 'DETAILED';

/**
 * `analyticsPayload` must be structured data already produced by packages/analytics — never
 * free text written by the caller. The model is asked to narrate this data, not compute it.
 * See docs/07-ai-architecture.md.
 */
export interface ExplanationRequest {
  readonly subjectType: ExplanationSubjectType;
  readonly subjectId: string;
  readonly analyticsPayload: Readonly<Record<string, unknown>>;
  readonly verbosity: AiVerbosity;
}

export interface ExplanationResult {
  readonly subjectType: ExplanationSubjectType;
  readonly subjectId: string;
  readonly explanation: string;
  readonly provider: string;
  readonly model: string;
  readonly generatedAt: Date;
}

export interface QuestionRequest {
  readonly question: string;
  /** Optional structured context (league settings, roster, standings) to ground the answer. */
  readonly context?: Readonly<Record<string, unknown>>;
}

export interface AnswerResult {
  readonly answer: string;
  readonly provider: string;
  readonly model: string;
  readonly generatedAt: Date;
}
