export type MatchupStatus = 'UPCOMING' | 'IN_PROGRESS' | 'FINAL';

export interface Matchup {
  readonly id: string;
  readonly leagueId: string;
  readonly teamId: string;
  readonly opponentTeamId: string;
  readonly scoringPeriod: number;
  readonly startDate: Date;
  readonly endDate: Date;
  readonly status: MatchupStatus;
}

export interface CategoryWinProbability {
  readonly statKey: string;
  readonly teamProjectedValue: number;
  readonly opponentProjectedValue: number;
  readonly teamWinProbability: number;
}

export interface MatchupAnalysis {
  readonly id: string;
  readonly matchupId: string;
  readonly categoryProbabilities: readonly CategoryWinProbability[];
  readonly overallWinProbability: number;
  readonly scheduleAdvantageGamesDelta: number;
  readonly modelVersion: string;
  readonly generatedAt: Date;
}
