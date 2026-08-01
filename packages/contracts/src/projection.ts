import { z } from 'zod';
import { confidenceScoreSchema } from './common.js';

export const skaterStatLineDtoSchema = z.object({
  gamesPlayed: z.number().int().min(0),
  goals: z.number().min(0),
  assists: z.number().min(0),
  shots: z.number().min(0),
  hits: z.number().min(0),
  blockedShots: z.number().min(0),
  penaltyMinutes: z.number().min(0),
  powerPlayPoints: z.number().min(0),
  shortHandedPoints: z.number().min(0),
  timeOnIceSeconds: z.number().min(0),
  plusMinus: z.number(),
  faceoffWins: z.number().min(0),
  faceoffLosses: z.number().min(0),
});

export const goalieStatLineDtoSchema = z.object({
  gamesPlayed: z.number().int().min(0),
  gamesStarted: z.number().int().min(0),
  wins: z.number().min(0),
  losses: z.number().min(0),
  overtimeLosses: z.number().min(0),
  shotsAgainst: z.number().min(0),
  saves: z.number().min(0),
  goalsAgainst: z.number().min(0),
  shutouts: z.number().min(0),
  timeOnIceSeconds: z.number().min(0),
});

export const statLineDtoSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('SKATER'), stats: skaterStatLineDtoSchema }),
  z.object({ kind: z.literal('GOALIE'), stats: goalieStatLineDtoSchema }),
]);
export type StatLineDto = z.infer<typeof statLineDtoSchema>;

export const projectionHorizonSchema = z.enum([
  'NEXT_GAME',
  'WEEK',
  'REST_OF_SEASON',
  'DRAFT_YEAR',
]);

export const projectionDtoSchema = z.object({
  id: z.string(),
  playerId: z.string(),
  season: z.string(),
  horizon: projectionHorizonSchema,
  periodStart: z.coerce.date(),
  periodEnd: z.coerce.date().nullable(),
  statLine: statLineDtoSchema,
  confidence: confidenceScoreSchema,
  modelVersion: z.string(),
  createdAt: z.coerce.date(),
});
export type ProjectionDto = z.infer<typeof projectionDtoSchema>;
