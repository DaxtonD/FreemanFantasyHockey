import { z } from 'zod';
import { rosterPositionSchema } from './league.js';
import { confidenceScoreSchema } from './common.js';

export const playerStatusSchema = z.enum(['ACTIVE', 'INJURED', 'IR', 'OUT', 'MINORS', 'SUSPENDED']);

export const playerDtoSchema = z.object({
  id: z.string(),
  nhlPlayerId: z.string(),
  fullName: z.string(),
  currentNhlTeamAbbreviation: z.string().nullable(),
  fantasyEligiblePositions: z.array(rosterPositionSchema.exclude(['BN', 'IR', 'UTIL'])),
  status: playerStatusSchema,
  lineNumber: z.number().int().nullable(),
  powerPlayUnit: z.number().int().nullable(),
});
export type PlayerDto = z.infer<typeof playerDtoSchema>;

/** categoryValues keyed by ScoringCategory.statKey — a plain object, not a Map, for JSON-safety. */
export const playerValuationDtoSchema = z.object({
  playerId: z.string(),
  leagueId: z.string(),
  overallValue: z.number(),
  categoryValues: z.record(z.string(), z.number()),
  confidence: confidenceScoreSchema,
  computedAt: z.coerce.date(),
});
export type PlayerValuationDto = z.infer<typeof playerValuationDtoSchema>;
