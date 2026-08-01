import { z } from 'zod';

export const matchupDtoSchema = z.object({
  id: z.string(),
  leagueId: z.string(),
  teamId: z.string(),
  opponentTeamId: z.string(),
  scoringPeriod: z.number().int(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  status: z.enum(['UPCOMING', 'IN_PROGRESS', 'FINAL']),
});
export type MatchupDto = z.infer<typeof matchupDtoSchema>;

export const categoryWinProbabilityDtoSchema = z.object({
  statKey: z.string(),
  teamProjectedValue: z.number(),
  opponentProjectedValue: z.number(),
  teamWinProbability: z.number().min(0).max(1),
});
export type CategoryWinProbabilityDto = z.infer<typeof categoryWinProbabilityDtoSchema>;

export const matchupAnalysisDtoSchema = z.object({
  matchupId: z.string(),
  categoryProbabilities: z.array(categoryWinProbabilityDtoSchema),
  overallWinProbability: z.number().min(0).max(1),
  scheduleAdvantageGamesDelta: z.number(),
  generatedAt: z.coerce.date(),
});
export type MatchupAnalysisDto = z.infer<typeof matchupAnalysisDtoSchema>;
