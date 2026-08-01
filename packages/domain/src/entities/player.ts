import type { PrimaryPosition } from './nhl.js';
import type { RosterPosition } from '../value-objects/roster-configuration.js';
import type { ConfidenceScore } from '../value-objects/confidence-score.js';

export type PlayerStatus = 'ACTIVE' | 'INJURED' | 'IR' | 'OUT' | 'MINORS' | 'SUSPENDED';

export interface PlayerDeployment {
  readonly lineNumber: number | null;
  readonly powerPlayUnit: number | null;
  readonly recentAverageToiSeconds: number | null;
}

/**
 * Fantasy-context view of a player — deliberately distinct from NhlPlayer so eligibility,
 * deployment, and status don't leak into the provider-agnostic historical stats platform.
 * See docs/02-domain-model.md ("Why Player and NhlPlayer are separate").
 */
export interface Player {
  readonly id: string;
  readonly nhlPlayerId: string;
  readonly currentNhlTeamId: string | null;
  readonly fantasyEligiblePositions: readonly Exclude<RosterPosition, 'BN' | 'IR' | 'UTIL'>[];
  readonly primaryPosition: PrimaryPosition;
  readonly status: PlayerStatus;
  readonly deployment: PlayerDeployment;
}

/**
 * The output of packages/analytics for a (Player, League) pair. Never computed ad hoc — see
 * docs/03-database-design.md on why this lives in Redis, not Postgres, per league.
 */
export interface PlayerValuation {
  readonly playerId: string;
  readonly leagueId: string;
  readonly overallValue: number;
  readonly categoryValues: ReadonlyMap<string, number>;
  readonly confidence: ConfidenceScore;
  readonly computedAt: Date;
}
