import type { SkaterStatLine, GoalieStatLine } from '../value-objects/stat-line.js';

export interface NhlTeam {
  readonly id: string;
  readonly externalId: string;
  readonly abbreviation: string;
  readonly name: string;
  readonly conference: string;
  readonly division: string;
}

export type PrimaryPosition = 'C' | 'LW' | 'RW' | 'D' | 'G';
export type ShootsCatches = 'L' | 'R';

/** Provider-agnostic, stable player identity — see docs/02-domain-model.md. */
export interface NhlPlayer {
  readonly id: string;
  readonly externalId: string;
  readonly fullName: string;
  readonly birthDate: Date | null;
  readonly nationality: string | null;
  readonly shootsCatches: ShootsCatches | null;
  readonly primaryPosition: PrimaryPosition;
  readonly currentNhlTeamId: string | null;
}

export type GameStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'FINAL' | 'POSTPONED';

export interface Game {
  readonly id: string;
  readonly externalId: string;
  readonly season: string;
  readonly gameDate: Date;
  readonly homeNhlTeamId: string;
  readonly awayNhlTeamId: string;
  readonly homeScore: number | null;
  readonly awayScore: number | null;
  readonly status: GameStatus;
}

export interface SkaterGameLog {
  readonly id: string;
  readonly nhlPlayerId: string;
  readonly gameId: string;
  readonly season: string;
  readonly stats: SkaterStatLine;
}

export interface GoalieGameLog {
  readonly id: string;
  readonly nhlPlayerId: string;
  readonly gameId: string;
  readonly season: string;
  readonly stats: GoalieStatLine;
}

export interface SkaterSeasonStats {
  readonly id: string;
  readonly nhlPlayerId: string;
  readonly nhlTeamId: string;
  readonly season: string;
  readonly stats: SkaterStatLine;
}

export interface GoalieSeasonStats {
  readonly id: string;
  readonly nhlPlayerId: string;
  readonly nhlTeamId: string;
  readonly season: string;
  readonly stats: GoalieStatLine;
}
