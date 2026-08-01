import { z } from 'zod';
import { confidenceScoreSchema } from './common.js';

export const draftDtoSchema = z.object({
  id: z.string(),
  leagueId: z.string(),
  type: z.enum(['SNAKE', 'AUCTION', 'KEEPER_SNAKE']),
  status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETE']),
  scheduledAt: z.coerce.date(),
});
export type DraftDto = z.infer<typeof draftDtoSchema>;

export const draftPickDtoSchema = z.object({
  id: z.string(),
  draftId: z.string(),
  pickNumber: z.number().int().min(1),
  round: z.number().int().min(1),
  teamId: z.string(),
  playerId: z.string().nullable(),
  isKeeperPick: z.boolean(),
  madeAt: z.coerce.date().nullable(),
});
export type DraftPickDto = z.infer<typeof draftPickDtoSchema>;

/** A single ranked suggestion for the manager currently on the clock. */
export const draftRecommendationDtoSchema = z.object({
  draftId: z.string(),
  teamId: z.string(),
  playerId: z.string(),
  rank: z.number().int().min(1),
  reasonCodes: z.array(z.string()),
  confidence: confidenceScoreSchema,
});
export type DraftRecommendationDto = z.infer<typeof draftRecommendationDtoSchema>;
