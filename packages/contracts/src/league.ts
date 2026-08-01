import { z } from 'zod';

export const rosterPositionSchema = z.enum(['C', 'LW', 'RW', 'D', 'G', 'UTIL', 'BN', 'IR']);
export type RosterPositionDto = z.infer<typeof rosterPositionSchema>;

export const scoringCategoryDtoSchema = z.object({
  statKey: z.string(),
  displayName: z.string(),
  appliesTo: z.enum(['SKATER', 'GOALIE']),
  pointValue: z.number().nullable(),
  higherIsBetter: z.boolean(),
  sortOrder: z.number().int(),
});
export type ScoringCategoryDto = z.infer<typeof scoringCategoryDtoSchema>;

export const rosterSlotRuleDtoSchema = z.object({
  position: rosterPositionSchema,
  count: z.number().int().min(0),
  isBench: z.boolean(),
  isInjuredReserve: z.boolean(),
});
export type RosterSlotRuleDto = z.infer<typeof rosterSlotRuleDtoSchema>;

export const leagueDtoSchema = z.object({
  id: z.string(),
  provider: z.literal('YAHOO'),
  externalLeagueKey: z.string(),
  name: z.string(),
  season: z.string(),
  scoringFormat: z.enum(['HEAD_TO_HEAD_CATEGORIES', 'HEAD_TO_HEAD_POINTS', 'ROTISSERIE']),
  scoringCategories: z.array(scoringCategoryDtoSchema),
  rosterSlots: z.array(rosterSlotRuleDtoSchema),
  isKeeperLeague: z.boolean(),
  currentScoringPeriod: z.number().int().nullable(),
});
export type LeagueDto = z.infer<typeof leagueDtoSchema>;

export const managerDtoSchema = z.object({
  id: z.string(),
  leagueId: z.string(),
  displayName: z.string(),
  isCurrentUser: z.boolean(),
});
export type ManagerDto = z.infer<typeof managerDtoSchema>;

export const teamDtoSchema = z.object({
  id: z.string(),
  leagueId: z.string(),
  managerId: z.string(),
  name: z.string(),
});
export type TeamDto = z.infer<typeof teamDtoSchema>;

export const rosterEntryDtoSchema = z.object({
  teamId: z.string(),
  playerId: z.string(),
  slot: rosterPositionSchema,
  start: z.coerce.date(),
  end: z.coerce.date().nullable(),
});
export type RosterEntryDto = z.infer<typeof rosterEntryDtoSchema>;
