import type { Matchup, MatchupAnalysis } from '@freeman/domain';

/**
 * Category win probability, opponent weakness detection, and schedule-advantage analysis for a
 * single matchup — see docs/02-domain-model.md (Matchup Intelligence Engine).
 */
export interface MatchupEngine {
  analyze(matchup: Matchup): Promise<MatchupAnalysis>;
}
