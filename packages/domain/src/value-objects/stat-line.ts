/**
 * Skaters and goalies are modeled as distinct stat shapes rather than one polymorphic blob —
 * see docs/03-database-design.md ("Design rules"). A StatLine is never scored on its own; it is
 * always paired with the LeagueScoringSettings that give its numbers fantasy meaning.
 */

export interface SkaterStatLine {
  readonly gamesPlayed: number;
  readonly goals: number;
  readonly assists: number;
  readonly shots: number;
  readonly hits: number;
  readonly blockedShots: number;
  readonly penaltyMinutes: number;
  readonly powerPlayPoints: number;
  readonly shortHandedPoints: number;
  readonly timeOnIceSeconds: number;
  readonly plusMinus: number;
  readonly faceoffWins: number;
  readonly faceoffLosses: number;
}

export interface GoalieStatLine {
  readonly gamesPlayed: number;
  readonly gamesStarted: number;
  readonly wins: number;
  readonly losses: number;
  readonly overtimeLosses: number;
  readonly shotsAgainst: number;
  readonly saves: number;
  readonly goalsAgainst: number;
  readonly shutouts: number;
  readonly timeOnIceSeconds: number;
}

export type StatLine =
  | { readonly kind: 'SKATER'; readonly stats: SkaterStatLine }
  | { readonly kind: 'GOALIE'; readonly stats: GoalieStatLine };

export function emptySkaterStatLine(): SkaterStatLine {
  return {
    gamesPlayed: 0,
    goals: 0,
    assists: 0,
    shots: 0,
    hits: 0,
    blockedShots: 0,
    penaltyMinutes: 0,
    powerPlayPoints: 0,
    shortHandedPoints: 0,
    timeOnIceSeconds: 0,
    plusMinus: 0,
    faceoffWins: 0,
    faceoffLosses: 0,
  };
}

export function emptyGoalieStatLine(): GoalieStatLine {
  return {
    gamesPlayed: 0,
    gamesStarted: 0,
    wins: 0,
    losses: 0,
    overtimeLosses: 0,
    shotsAgainst: 0,
    saves: 0,
    goalsAgainst: 0,
    shutouts: 0,
    timeOnIceSeconds: 0,
  };
}
