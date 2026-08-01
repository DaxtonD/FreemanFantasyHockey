import type { FantasyProvider } from './yahoo.js';
import type { LeagueScoringSettings } from '../value-objects/league-scoring-settings.js';
import type { RosterConfiguration, RosterPosition } from '../value-objects/roster-configuration.js';

export interface League {
  readonly id: string;
  readonly provider: FantasyProvider;
  readonly externalLeagueKey: string;
  readonly name: string;
  readonly season: string;
  readonly scoringSettings: LeagueScoringSettings;
  readonly rosterConfiguration: RosterConfiguration;
  readonly isKeeperLeague: boolean;
  readonly currentScoringPeriod: number | null;
}

export interface Manager {
  readonly id: string;
  readonly leagueId: string;
  readonly userId: string | null;
  readonly externalManagerKey: string;
  readonly displayName: string;
}

export interface Team {
  readonly id: string;
  readonly leagueId: string;
  readonly managerId: string;
  readonly externalTeamKey: string;
  readonly name: string;
}

/** Temporal roster membership — see docs/03-database-design.md ("Roster membership is temporal"). */
export interface RosterEntry {
  readonly id: string;
  readonly teamId: string;
  readonly playerId: string;
  readonly slot: RosterPosition;
  readonly start: Date;
  readonly end: Date | null;
}

export type TransactionType = 'ADD' | 'DROP' | 'TRADE' | 'WAIVER_CLAIM';

export interface Transaction {
  readonly id: string;
  readonly leagueId: string;
  readonly type: TransactionType;
  readonly teamId: string;
  readonly playerId: string;
  readonly relatedTeamId: string | null;
  readonly occurredAt: Date;
}
