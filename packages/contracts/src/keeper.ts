import { z } from 'zod';
import { confidenceScoreSchema } from './common.js';

export const keeperRuleDtoSchema = z.object({
  leagueId: z.string(),
  maxKeepers: z.number().int().min(0),
  costFormula: z.enum(['ROUND_PENALTY', 'FLAT_AUCTION_VALUE', 'PREVIOUS_ROUND']),
});
export type KeeperRuleDto = z.infer<typeof keeperRuleDtoSchema>;

export const keeperSelectionDtoSchema = z.object({
  id: z.string(),
  leagueId: z.string(),
  season: z.string(),
  teamId: z.string(),
  playerId: z.string(),
  cost: z.number().nullable(),
  previousDraftRound: z.number().int().nullable(),
});
export type KeeperSelectionDto = z.infer<typeof keeperSelectionDtoSchema>;

export const keeperValuationDtoSchema = z.object({
  playerId: z.string(),
  leagueId: z.string(),
  keepValue: z.number(),
  draftFreshValue: z.number(),
  recommendation: z.enum(['KEEP', 'DO_NOT_KEEP', 'MARGINAL']),
  confidence: confidenceScoreSchema,
});
export type KeeperValuationDto = z.infer<typeof keeperValuationDtoSchema>;
