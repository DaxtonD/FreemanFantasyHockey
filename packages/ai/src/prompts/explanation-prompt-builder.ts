import type { ExplanationRequest, QuestionRequest } from '../types.js';

const SUBJECT_LABELS: Record<ExplanationRequest['subjectType'], string> = {
  RECOMMENDATION: 'fantasy hockey recommendation',
  PROJECTION: 'player projection',
  KEEPER_DECISION: 'keeper decision',
  DRAFT_PICK: 'draft pick recommendation',
  MATCHUP: 'weekly matchup analysis',
};

const VERBOSITY_INSTRUCTIONS: Record<ExplanationRequest['verbosity'], string> = {
  CONCISE: 'Respond in one short sentence.',
  STANDARD: 'Respond in two to three sentences.',
  DETAILED: 'Respond in a short paragraph, covering every material factor in the data.',
};

const SYSTEM_PREAMBLE = [
  'You are the explanation layer of a fantasy hockey analytics platform.',
  'You do not calculate statistics, rankings, projections, or probabilities — those are provided',
  'to you, already computed, as JSON. Your only job is to explain the given data in clear,',
  'natural language for a fantasy manager. Never invent a number that is not in the data below.',
].join(' ');

/**
 * Builds the exact prompt sent to whichever AIProvider is configured. Centralized here so every
 * surface (recommendations, projections, keeper decisions, draft picks, matchups) explains
 * things in one consistent voice — see docs/07-ai-architecture.md.
 */
export function buildExplanationPrompt(request: ExplanationRequest): string {
  const subjectLabel = SUBJECT_LABELS[request.subjectType];
  const verbosityInstruction = VERBOSITY_INSTRUCTIONS[request.verbosity];

  return [
    SYSTEM_PREAMBLE,
    '',
    `Explain the following ${subjectLabel} to the fantasy manager. ${verbosityInstruction}`,
    '',
    'Data:',
    JSON.stringify(request.analyticsPayload, null, 2),
  ].join('\n');
}

export function buildQuestionPrompt(request: QuestionRequest): string {
  const contextBlock = request.context
    ? ['', 'Relevant context:', JSON.stringify(request.context, null, 2)].join('\n')
    : '';

  return [
    SYSTEM_PREAMBLE,
    '',
    "Answer the fantasy manager's question using only the context provided. If the context does",
    'not contain enough information to answer confidently, say so instead of guessing.',
    contextBlock,
    '',
    `Question: ${request.question}`,
  ].join('\n');
}
