import { z } from 'zod';
import { confidenceScoreSchema } from './common.js';

export const recommendationTypeSchema = z.enum([
  'DRAFT_PICK',
  'WAIVER_ADD',
  'STREAMER',
  'SIT_START',
  'TRADE',
  'KEEPER',
]);
export type RecommendationTypeDto = z.infer<typeof recommendationTypeSchema>;

export const expectedImpactDtoSchema = z.object({
  metric: z.string(),
  delta: z.number(),
});
export type ExpectedImpactDto = z.infer<typeof expectedImpactDtoSchema>;

/**
 * Every recommendation always carries the recommendation, its supporting data, a confidence
 * score, expected impact, and a timestamp. See docs/02-domain-model.md (Recommendation Engine).
 */
export const recommendationDtoSchema = z.object({
  id: z.string(),
  leagueId: z.string(),
  teamId: z.string().nullable(),
  type: recommendationTypeSchema,
  payload: z.record(z.string(), z.unknown()),
  supportingData: z.record(z.string(), z.unknown()),
  confidence: confidenceScoreSchema,
  expectedImpact: z.array(expectedImpactDtoSchema),
  status: z.enum(['PENDING', 'ACCEPTED', 'DISMISSED', 'EXPIRED']),
  createdAt: z.coerce.date(),
});
export type RecommendationDto = z.infer<typeof recommendationDtoSchema>;

export const tradeProposalDtoSchema = z.object({
  id: z.string(),
  leagueId: z.string(),
  proposingTeamId: z.string(),
  receivingTeamId: z.string(),
  playersOffered: z.array(z.string()),
  playersRequested: z.array(z.string()),
});
export type TradeProposalDto = z.infer<typeof tradeProposalDtoSchema>;

export const tradeEvaluationDtoSchema = z.object({
  tradeProposalId: z.string(),
  teamId: z.string(),
  netValueDelta: z.number(),
  categoryImpact: z.record(z.string(), z.number()),
  recommendation: z.enum(['ACCEPT', 'REJECT', 'COUNTER']),
});
export type TradeEvaluationDto = z.infer<typeof tradeEvaluationDtoSchema>;
